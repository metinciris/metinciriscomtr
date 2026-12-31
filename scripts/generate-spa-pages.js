/**
 * Build-time static page generator.
 *
 * In addition to the existing SPA route copies, this script:
 * - downloads every open GitHub Issue carrying the Blog label;
 * - writes /blog/posts.json for the React page;
 * - writes crawlable /blog/, /blog/sayfa/N/ and /blog/<title-slug>/ HTML;
 * - gives every article its own metadata and BlogPosting JSON-LD;
 * - adds the blog landing page and article URLs to sitemap.xml.
 */
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  readdirSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { pairs as languagePairs, generateAz } from './generate-az.mjs';
import { buildGuideIndex } from '../src/utils/pathologyGuideLinks.js';
import { relatedGuideTopics } from '../src/utils/pathologyGuideRelated.js';
import { buildBlogSearch } from './build-blog-search.js';
import { blogAliasSlugs, blogPermalinkSlug } from '../src/utils/blogPermalinks.js';
import { PITFALL_BLOG_TOPICS, pitfallUrl, relatedPitfallIdsForPost, relatedPostsForPitfall } from '../src/utils/pitfallBlogLinks.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');
const distDir = join(rootDir, 'dist');
const indexPath = join(distDir, 'index.html');
const registryPath = join(rootDir, 'src', 'core', 'data', 'registry.ts');

const SITE_URL = (process.env.SITE_URL || 'https://metinciris.com.tr').replace(/\/+$/, '');
const POSTS_PER_PAGE = positiveInteger(process.env.BLOG_POSTS_PER_PAGE, 9);
const BLOG_LABEL = process.env.BLOG_LABEL || 'Blog';
const [workflowOwner, workflowRepo] = (process.env.GITHUB_REPOSITORY || '/').split('/');
const REPO_OWNER =
  process.env.BLOG_REPO_OWNER ||
  process.env.VITE_GITHUB_REPO_OWNER ||
  workflowOwner ||
  'metinciris';
const REPO_NAME =
  process.env.BLOG_REPO_NAME ||
  process.env.VITE_GITHUB_REPO_NAME ||
  workflowRepo ||
  'metinciriscomtr';
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';

function positiveInteger(value, fallback) {
  const parsed = Number.parseInt(value || '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function ensureBuildExists() {
  if (!existsSync(indexPath)) {
    throw new Error('dist/index.html bulunamadı. Önce Vite build çalıştırılmalıdır.');
  }
  if (!existsSync(registryPath)) {
    throw new Error('src/core/data/registry.ts bulunamadı.');
  }
}

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(value = '') {
  return escapeHtml(value);
}

function escapeRegExp(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function safeJsonForHtml(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

function stripMarkdown(value = '') {
  return String(value)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*>\s?/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+[.)]\s+/gm, '')
    .replace(/[*_~]+/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function truncateAtWord(value, maxLength) {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  if (text.length <= maxLength) return text;

  const candidate = text.slice(0, maxLength + 1);
  const lastSpace = candidate.lastIndexOf(' ');
  return `${candidate.slice(0, lastSpace > maxLength * 0.55 ? lastSpace : maxLength).trim()}…`;
}

function makeExcerpt(value, maxLength = 500) {
  return truncateAtWord(stripMarkdown(value), maxLength);
}

function blogOpening(post) {
  const firstParagraph = Array.from(post.bodyHtml.matchAll(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/gi))
    .map((match) => stripMarkdown(match[1]))
    .find((paragraph) => paragraph.length >= 30);
  if (!firstParagraph) return '';
  const sentences = [...new Intl.Segmenter('tr', { granularity: 'sentence' })
    .segment(firstParagraph)].slice(0, 2).map(({ segment }) => segment);
  return truncateAtWord(sentences.join('').trim(), 320);
}

function sanitizeRenderedHtml(value = '') {
  return String(value)
    .replace(
      /<(script|style|iframe|object|embed|form|textarea|select)\b[^>]*>[\s\S]*?<\/\1\s*>/gi,
      '',
    )
    .replace(/<(input|button|meta|link|base)\b[^>]*\/?\s*>/gi, '')
    .replace(/\s(?:on\w+|srcdoc|style)\s*=\s*(["'])[\s\S]*?\1/gi, '')
    .replace(/\s(?:on\w+|srcdoc|style)\s*=\s*[^\s>]+/gi, '')
    .replace(/\s(href|src)\s*=\s*(["'])\s*javascript:[\s\S]*?\2/gi, ' $1="#"')
    .replace(/\s(href|src)\s*=\s*(["'])\s*data:text\/html[\s\S]*?\2/gi, ' $1="#"');
}

function renderPlainBody(value = '') {
  return String(value)
    .split(/\n{2,}/)
    .map((paragraph) => `<p>${escapeHtml(paragraph.trim()).replace(/\n/g, '<br>')}</p>`)
    .join('\n');
}

function labelsFromIssue(issue) {
  return (issue.labels || [])
    .map((label) => (typeof label === 'string' ? label : label?.name || ''))
    .filter(Boolean);
}

function normalizeIssue(issue) {
  const body = issue.body || '';
  const bodyText = issue.body_text || stripMarkdown(body);
  const bodyHtml = sanitizeRenderedHtml(
    issue.body_html || renderPlainBody(bodyText || body),
  );
  const slug = blogPermalinkSlug(issue.number);

  return {
    id: issue.id,
    number: issue.number,
    title: issue.title,
    body,
    bodyText,
    bodyHtml,
    excerpt: makeExcerpt(bodyText || body),
    createdAt: issue.created_at,
    updatedAt: issue.updated_at,
    htmlUrl: issue.html_url,
    labels: labelsFromIssue(issue),
    author: issue.user?.login || 'metinciris',
    slug,
    path: `/blog/${slug}/`,
  };
}

async function fetchJson(url, options, attempts = 3) {
  let lastError;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const response = await fetch(url, options);
      if (!response.ok) {
        const remaining = response.headers.get('x-ratelimit-remaining');
        const detail = remaining === '0' ? ' GitHub API kotası doldu.' : '';
        throw new Error(`GitHub API ${response.status}: ${response.statusText}.${detail}`);
      }
      return await response.json();
    } catch (error) {
      lastError = error;
      if (attempt < attempts) {
        await new Promise((resolvePromise) => setTimeout(resolvePromise, attempt * 750));
      }
    }
  }

  throw lastError;
}

async function loadGitHubIssues() {
  const fixturePath = process.env.BLOG_ISSUES_FIXTURE;
  if (fixturePath) {
    const fixture = JSON.parse(readFileSync(resolve(fixturePath), 'utf8'));
    if (!Array.isArray(fixture)) {
      throw new Error('BLOG_ISSUES_FIXTURE bir JSON dizisi olmalıdır.');
    }
    return fixture;
  }

  const allIssues = [];
  const headers = {
    Accept: 'application/vnd.github.full+json',
    'X-GitHub-Api-Version': '2026-03-10',
    'User-Agent': `${REPO_OWNER}-${REPO_NAME}-blog-builder`,
  };

  if (GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${GITHUB_TOKEN}`;
  }

  for (let page = 1; page <= 50; page += 1) {
    const url = new URL(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/issues`);
    url.searchParams.set('labels', BLOG_LABEL);
    url.searchParams.set('state', 'open');
    url.searchParams.set('sort', 'created');
    url.searchParams.set('direction', 'desc');
    url.searchParams.set('per_page', '100');
    url.searchParams.set('page', String(page));

    const pageIssues = await fetchJson(url, { headers });
    if (!Array.isArray(pageIssues)) {
      throw new Error('GitHub Issues API beklenmeyen bir yanıt verdi.');
    }

    allIssues.push(...pageIssues.filter((issue) => !issue.pull_request));
    if (pageIssues.length < 100) break;
  }

  return allIssues;
}

function parseRegistry(content) {
  const pages = {};
  const entryRegex = /(\w+|'[\w-]+'|"[\w-]+"):\s*\{([\s\S]*?)\},/g;
  let match;

  // Keep compatibility with the repository's existing, flat PAGE_REGISTRY format.
  while ((match = entryRegex.exec(content)) !== null) {
    const id = match[1].replace(/['"]/g, '');
    const body = match[2];
    const readString = (key) => {
      const field = body.match(new RegExp(`${key}:\\s*(['"])([\\s\\S]*?)\\1`));
      return field ? field[2].replace(/\\(['"\\])/g, '$1') : '';
    };

    const slug = readString('slug');
    const title = readString('title');
    if (!title) continue;

    const priorityMatch = body.match(/priority:\s*([\d.]+)/);
    const noindexMatch = body.match(/noindex:\s*(true|false)/);

    pages[id] = {
      slug,
      title,
      description: readString('description'),
      navGroup: readString('navGroup'),
      lastmod: readString('lastmod') || new Date().toISOString().slice(0, 10),
      priority: priorityMatch ? Number.parseFloat(priorityMatch[1]) : 0.5,
      changefreq: readString('changefreq') || 'monthly',
      noindex: noindexMatch ? noindexMatch[1] === 'true' : false,
    };
  }

  return pages;
}

// These data modules are pure and shared with the interactive React pages.
async function loadDataModule(fileName) {
  const source = readFileSync(join(rootDir, 'src', 'data', fileName), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  return import('data:text/javascript;base64,' + Buffer.from(compiled).toString('base64'));
}

function renderStaticGlossary({ TERMS, FAQS, GLOSSARY_NOTICE }) {
  return `<main class="initial-static-content" id="patient-glossary-static">
    <h1>Patoloji Sözlüğü</h1>
    <p>Patoloji raporlarında karşılaşılan ${TERMS.length} terimin sade açıklamaları ve merak edilen sorular.</p>
    <h2>${escapeHtml(GLOSSARY_NOTICE.title)}</h2>
    <p>${escapeHtml(GLOSSARY_NOTICE.text)}</p>
    <p><strong>${escapeHtml(GLOSSARY_NOTICE.guidance)}</strong></p>
    <h2 id="rapor-terimleri">Rapordaki Terimleri Bul ve Açıkla</h2>
    <p>JavaScript etkinleştirildiğinde raporda geçen sözcükler ve geçtikleri yerler görüntülenebilir. Bu araç tanı koymaz; rapor metni saklanmaz ve sunucuya gönderilmez.</p>
    <h2 id="sozluk-terimleri">Sözlük terimleri</h2>
    <dl>${TERMS.map(term => `<dt><strong>${escapeHtml(term.word)}</strong></dt><dd>${escapeHtml(term.definition)}</dd>`).join('')}</dl>
    <h2>Sık sorulan sorular</h2>
    ${FAQS.map(faq => `<h3>${escapeHtml(faq.question)}</h3><p>${escapeHtml(faq.answer)}</p>`).join('')}
    <nav aria-label="İlgili sayfalar"><a href="/">Ana Sayfa</a><a href="/biyopsi-sonucu/">Biyopsi Sonucu</a><a href="/iletisim/">İletişim</a></nav>
  </main>`;
}

function renderStaticBiopsy({ BIOPSY_RESULT: data }) {
  return `<main class="initial-static-content" id="patient-biopsy-static">
    <h1>${escapeHtml(data.title)}</h1>
    <p>${escapeHtml(data.introduction)}</p>
    <h2>E-İmza ile Rapor</h2>
    <p>Raporunuzu e-imza ile imzalanmış alabilirsiniz.</p>
    <h2>Otomatik SMS</h2>
    <p>${escapeHtml(data.smsDescription)}</p>
    <h2>Rapor Alma Süreci</h2>
    ${data.steps.map(step => `<h3>${escapeHtml(step.title)}</h3><p>${escapeHtml(step.text)}</p>`).join('')}
    <h2>Patoloji Sekreterliği</h2>
    <p>Bilgi ve destek için <a href="${escapeHtml(data.phoneHref)}">${escapeHtml(data.phone)}</a></p>
    <h2>E-Nabız</h2>
    <p><a href="${escapeHtml(data.enabizUrl)}">E-Nabız üzerinden rapor görüntüleme</a></p>
    <h2>Patoloji Sözlüğü</h2>
    <p>Raporunuzda geçen tıbbi terimlerin açıklamalarına <a href="/patoloji-sozlugu/">Patoloji Sözlüğü</a> sayfasından ulaşabilirsiniz.</p>
    <nav aria-label="İlgili sayfalar"><a href="/">Ana Sayfa</a><a href="/iletisim/">İletişim</a></nav>
  </main>`;
}

function renderStaticGuideIndex(guideData) {
  return `<main class="initial-static-content" id="pathology-guide-index">
    <h1>Baktığım Biyopsiler — Uzmanlık Alanları</h1>
    <p>Prof. Dr. Metin Çiriş · Süleyman Demirel Üniversitesi Tıp Fakültesi · Tıbbi Patoloji Anabilim Dalı</p>
    <p>Her bölüm genel bilgi ve ilgili blog yazılarıyla zamanla genişleyen bir patoloji okuma rehberidir.</p>
    <p>${escapeHtml(guideData.GUIDE_NOTICE)}</p>
    <h2>Uzmanlık alanları ve inceleme yöntemleri</h2>
    <ul>${guideData.GUIDE_SECTIONS.filter(section => !section.other).map(section => `<li><a href="${escapeHtml(guideData.guideUrl(section.id))}">${escapeHtml(section.title)}</a> — ${escapeHtml(section.subtitle)}</li>`).join('')}</ul>
    <section id="diger-patoloji-alanlari">
      <h2>Diğer Patoloji Alanları</h2>
      <p>Uzmanlık ve ilgi alanlarından ayrı, blogda yer alan diğer patoloji konularına yönelik okuma bölümleri.</p>
      <ul>${guideData.GUIDE_SECTIONS.filter(section => section.other).map(section => `<li><a href="${escapeHtml(guideData.guideUrl(section.id))}">${escapeHtml(section.title)}</a> — ${escapeHtml(section.subtitle)}</li>`).join('')}</ul>
    </section>
    <nav aria-label="İlgili sayfalar"><a href="/">Ana Sayfa</a><a href="/biyopsi-sonucu/">Biyopsi Sonucu</a><a href="/blog/">Blog</a></nav>
  </main>`;
}

function renderStaticGuide(section, groups, guideData) {
  const count = groups.reduce((sum, group) => sum + group.articles.length, 0);
  const links = items => `<ul>${items.map(item => `<li><a href="${escapeHtml(item.href)}">${escapeHtml(item.title)}</a></li>`).join('')}</ul>`;
  return `<main class="initial-static-content" id="pathology-guide-section">
    <nav aria-label="İçerik yolu"><a href="${guideData.GUIDE_ROOT}">Baktığım Biyopsiler</a></nav>
    <h1>${escapeHtml(section.title)}</h1>
    ${section.other ? '<p>Diğer Patoloji Alanları · Okuma rehberi</p>' : ''}
    <p>${escapeHtml(section.subtitle)} · ${section.topics.length} konu · ${count} bağlantılı blog yazısı</p>
    <h2>Genel bilgi</h2><p>${escapeHtml(section.introduction)}</p>
    <p>${escapeHtml(guideData.GUIDE_NOTICE)}</p>
    <h2>Konular ve ilgili yazılar</h2>
    ${links(section.topics.map(topic => ({ title: topic.title, href: '#' + topic.id })))}
    ${section.topics.map(topic => {
      const articles = groups.find(group => group.id === topic.id)?.articles || [];
      const primary = articles.filter(article => article.primaryRank != null);
      const other = articles.filter(article => article.primaryRank == null);
      const related = relatedGuideTopics(guideData.GUIDE_SECTIONS, section.id, topic.id, guideData.guideUrl);
      const articleLinks = items => items.map(article => `<li><a href="${escapeHtml(article.path)}">${escapeHtml(article.title)}</a></li>`).join('');
      return `<section id="${escapeHtml(topic.id)}"><h3>${escapeHtml(topic.title)}</h3><p>${escapeHtml(topic.description)}</p>
      ${primary.length ? `<h4>Temel okuma</h4><ol data-guide-reading="primary">${articleLinks(primary)}</ol>` : ''}
      ${other.length ? `<h4>${primary.length ? 'Diğer ilgili yazılar' : 'İlgili blog yazıları'}</h4><ul data-guide-reading="other">${articleLinks(other)}</ul>` : ''}
      ${articles.length ? '' : '<p>Bu konuda bağlantılı blog yazısı henüz yok. Yeni yazılarla bölüm genişleyecek.</p>'}
      ${related.length ? `<nav data-guide-related="true" aria-label="İlgili konular"><h4>İlgili konular</h4><ul>${related.map(link => `<li><a href="${escapeHtml(link.href)}">${escapeHtml(link.topicTitle)}</a> — ${escapeHtml(link.sectionTitle)}</li>`).join('')}</ul></nav>` : ''}</section>`;
    }).join('')}
    ${section.resources ? '<h2>İlgili site kaynakları</h2>' + links(section.resources) : ''}
    <h2>Genel başvuru kaynakları</h2>${links(guideData.GUIDE_REFERENCES)}
    <h2>Diğer bölümler</h2>${links(guideData.GUIDE_SECTIONS.filter(item => item.id !== section.id).map(item => ({ title: item.title, href: guideData.guideUrl(item.id) })))}
  </main>`;
}

function removeTagByAttribute(html, tag, attribute, value) {
  const pattern = new RegExp(
    `<${tag}\\b(?=[^>]*\\b${escapeRegExp(attribute)}\\s*=\\s*["']${escapeRegExp(value)}["'])[^>]*>\\s*`,
    'gi',
  );
  return html.replace(pattern, '');
}

function stripManagedMetadata(html, { removeJsonLd = false } = {}) {
  let result = html.replace(/<title\b[^>]*>[\s\S]*?<\/title>\s*/i, '');

  const metaPairs = [
    ['name', 'description'],
    ['name', 'robots'],
    ['name', 'twitter:card'],
    ['name', 'twitter:title'],
    ['name', 'twitter:description'],
    ['name', 'twitter:url'],
    ['name', 'twitter:image'],
    ['name', 'twitter:image:alt'],
    ['property', 'og:title'],
    ['property', 'og:description'],
    ['property', 'og:url'],
    ['property', 'og:type'],
    ['property', 'og:image'],
    ['property', 'og:image:secure_url'],
    ['property', 'og:image:type'],
    ['property', 'og:image:width'],
    ['property', 'og:image:height'],
    ['property', 'og:image:alt'],
    ['property', 'article:published_time'],
    ['property', 'article:modified_time'],
    ['property', 'article:author'],
    ['property', 'article:tag'],
  ];

  metaPairs.forEach(([attribute, value]) => {
    result = removeTagByAttribute(result, 'meta', attribute, value);
  });

  ['canonical', 'prev', 'next'].forEach((rel) => {
    result = removeTagByAttribute(result, 'link', 'rel', rel);
  });
  result = removeTagByAttribute(result, 'link', 'hreflang', 'tr');
  result = removeTagByAttribute(result, 'link', 'hreflang', 'x-default');

  if (removeJsonLd) {
    result = result.replace(
      /<script\b(?=[^>]*\btype\s*=\s*["']application\/ld\+json["'])[^>]*>[\s\S]*?<\/script>\s*/gi,
      '',
    );
  }

  return result;
}

function injectMetadata(
  sourceHtml,
  {
    title,
    description,
    canonicalPath,
    type = 'website',
    noindex = false,
    publishedAt,
    updatedAt,
    tags = [],
    previousPath,
    nextPath,
    structuredData,
    image,
    imageAlt,
  },
) {
  let html = stripManagedMetadata(sourceHtml, {
    removeJsonLd: Boolean(structuredData),
  });
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;
  const cleanDescription = truncateAtWord(description || '', 158);
  const imageUrl = image || 'https://metinciris.com.tr/img/og-card.jpg';
  const cleanImageAlt = imageAlt || title || 'Prof. Dr. İbrahim Metin Çiriş | Tıbbi Patoloji Uzmanı';

  const lines = [
    '<!-- generated-page-meta:start -->',
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(cleanDescription)}">`,
    `<meta name="robots" content="${
      noindex
        ? 'noindex, follow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    }">`,
    `<link rel="canonical" href="${escapeHtml(canonicalUrl)}">`,
    `<link rel="alternate" hreflang="tr" href="${escapeHtml(canonicalUrl)}">`,
    `<link rel="alternate" hreflang="x-default" href="${escapeHtml(canonicalUrl)}">`,
    `<meta property="og:type" content="${escapeHtml(type)}">`,
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    `<meta property="og:description" content="${escapeHtml(cleanDescription)}">`,
    `<meta property="og:url" content="${escapeHtml(canonicalUrl)}">`,
    `<meta property="og:image" content="${escapeHtml(imageUrl)}">`,
    `<meta property="og:image:secure_url" content="${escapeHtml(imageUrl)}">`,
    '<meta property="og:image:type" content="image/jpeg">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta property="og:image:alt" content="${escapeHtml(cleanImageAlt)}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${escapeHtml(title)}">`,
    `<meta name="twitter:description" content="${escapeHtml(cleanDescription)}">`,
    `<meta name="twitter:url" content="${escapeHtml(canonicalUrl)}">`,
    `<meta name="twitter:image" content="${escapeHtml(imageUrl)}">`,
    `<meta name="twitter:image:alt" content="${escapeHtml(cleanImageAlt)}">`,
  ];

  if (previousPath) {
    lines.push(`<link rel="prev" href="${escapeHtml(`${SITE_URL}${previousPath}`)}">`);
  }
  if (nextPath) {
    lines.push(`<link rel="next" href="${escapeHtml(`${SITE_URL}${nextPath}`)}">`);
  }

  if (type === 'article') {
    if (publishedAt) {
      lines.push(
        `<meta property="article:published_time" content="${escapeHtml(publishedAt)}">`,
      );
    }
    if (updatedAt) {
      lines.push(
        `<meta property="article:modified_time" content="${escapeHtml(updatedAt)}">`,
      );
    }
    lines.push('<meta property="article:author" content="Prof. Dr. Metin Çiriş">');
    tags.forEach((tag) => {
      lines.push(`<meta property="article:tag" content="${escapeHtml(tag)}">`);
    });
  }

  if (structuredData) {
    lines.push(
      `<script id="blog-structured-data" type="application/ld+json">${safeJsonForHtml(
        structuredData,
      )}</script>`,
    );
  }

  lines.push('<!-- generated-page-meta:end -->');
  const block = `${lines.join('\n')}\n`;

  if (!/<\/head>/i.test(html)) {
    throw new Error('dist/index.html içinde </head> bulunamadı.');
  }
  return html.replace(/<\/head>/i, `${block}</head>`);
}

function injectRoot(sourceHtml, staticContent) {
  const emptyRoot = /<div\s+id=["']root["'][^>]*>([\s\S]*?)<\/div>/i;
  if (!emptyRoot.test(sourceHtml)) {
    throw new Error('dist/index.html içinde #root öğesi bulunamadı.');
  }
  return sourceHtml.replace(emptyRoot, `<div id="root">${staticContent}</div>`);
}

function writeRoute(routePath, html) {
  const clean = String(routePath || '').replace(/^\/+|\/+$/g, '');
  const outputDir = clean ? join(distDir, clean) : distDir;
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, 'index.html'), html, 'utf8');
}

// GitHub Pages serves static files, so known aliases need their own HTML.
function writeBlogAlias(alias, post) {
  const canonicalUrl = escapeHtml(`${SITE_URL}${post.path}`);
  const target = safeJsonForHtml(post.path);
  writeRoute(`/blog/${alias}/`, `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<title>${escapeHtml(post.title)}</title>
<link rel="canonical" href="${canonicalUrl}">
<script>location.replace(${target} + location.search + location.hash);</script>
<meta http-equiv="refresh" content="0; url=${canonicalUrl}">
</head>
<body><a href="${escapeHtml(post.path)}">Yazının güncel adresi</a></body>
</html>
`);
}

function pagePath(page) {
  return page <= 1 ? '/blog/' : `/blog/sayfa/${page}/`;
}

function formatDate(value) {
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(value));
}

function visiblePageNumbers(currentPage, totalPages) {
  const values = new Set([
    1,
    totalPages,
    currentPage - 2,
    currentPage - 1,
    currentPage,
    currentPage + 1,
    currentPage + 2,
  ]);
  return [...values]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);
}

function renderStaticPagination(currentPage, totalPages) {
  if (totalPages <= 1) return '';

  const numbers = visiblePageNumbers(currentPage, totalPages);
  const items = [];

  if (currentPage > 1) {
    items.push(
      `<a href="${pagePath(currentPage - 1)}" class="inline-flex min-w-10 h-10 items-center justify-center rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700">Önceki</a>`,
    );
  }

  numbers.forEach((page, index) => {
    const previous = numbers[index - 1];
    if (index > 0 && page - previous > 1) {
      items.push('<span class="px-1 text-gray-400" aria-hidden="true">…</span>');
    }
    const active = page === currentPage;
    items.push(
      `<a href="${pagePath(page)}"${
        active ? ' aria-current="page"' : ''
      } class="inline-flex min-w-10 h-10 items-center justify-center rounded-lg border px-3 text-sm font-medium ${
        active
          ? 'border-[#27AE60] bg-[#27AE60] text-white'
          : 'border-gray-200 bg-white text-gray-700'
      }">${page}</a>`,
    );
  });

  if (currentPage < totalPages) {
    items.push(
      `<a href="${pagePath(currentPage + 1)}" class="inline-flex min-w-10 h-10 items-center justify-center rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700">Sonraki</a>`,
    );
  }

  return `<nav class="mt-10 flex flex-wrap items-center justify-center gap-2" aria-label="Blog sayfaları">${items.join(
    '\n',
  )}</nav>`;
}

function renderStaticList(posts, currentPage, totalPages) {
  const cards = posts
    .map((post) => {
      const visibleLabels = post.labels.filter(
        (label) => label.toLocaleLowerCase('tr-TR') !== 'blog',
      );
      const labels = visibleLabels.length
        ? `<div class="flex flex-wrap gap-2 mb-4">${visibleLabels
            .map(
              (label) =>
                `<span class="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full font-medium">${escapeHtml(
                  label,
                )}</span>`,
            )
            .join('')}</div>`
        : '';

      return `<article class="bg-white rounded-xl overflow-hidden hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col h-full">
  <div class="p-6 flex-1 flex flex-col">
    ${labels}
    <h2 class="text-xl font-bold mb-3 text-gray-900 line-clamp-2"><a href="${escapeHtml(
      post.path,
    )}" class="hover:text-[#27AE60] transition-colors">${escapeHtml(post.title)}</a></h2>
    <p class="text-gray-600 mb-4 line-clamp-8 text-sm leading-relaxed">${escapeHtml(
      post.excerpt || 'Yazının tamamını okumak için devam edin.',
    )}</p>
    <div class="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between gap-3 text-sm text-gray-500">
      <time datetime="${escapeHtml(post.createdAt)}">${escapeHtml(formatDate(post.createdAt))}</time>
      <a href="${escapeHtml(post.path)}" class="flex shrink-0 items-center gap-1 text-[#27AE60] font-medium" aria-label="${escapeHtml(
        `${post.title} yazısını oku`,
      )}">Devamını Oku →</a>
    </div>
  </div>
</article>`;
    })
    .join('\n');

  return `<main class="container mx-auto px-4 py-8 max-w-none">
  <div class="bg-gradient-to-r from-[#27AE60] to-[#2ECC71] text-white p-8 md:p-12 mb-8 rounded-xl shadow-lg">
    <h1 class="text-white mb-4 text-4xl font-bold">Blog</h1>
    <p class="text-white/90 max-w-3xl text-lg">Blog yazıları bireysel yorum içermektedir. Tanı veya raporlama için kullanılmaz.</p>
  </div>
  <div class="mb-8">
    <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <label class="sr-only" for="static-blog-search">Blog yazılarında ara</label>
      <input id="static-blog-search" type="search" placeholder="Blog yazılarında ara..." class="w-full rounded-md border border-gray-200 px-4 py-2" disabled>
    </div>
  </div>
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">${cards}</div>
  <div class="mt-6 text-center text-sm text-gray-500">Sayfa ${currentPage} / ${totalPages}</div>
  ${renderStaticPagination(currentPage, totalPages)}
</main>`;
}

function renderStaticArticle(post, olderPost, newerPost, pitfallsById, guideLinks) {
  const visibleLabels = post.labels.filter(
    (label) => label.toLocaleLowerCase('tr-TR') !== 'blog',
  );
  const labels = visibleLabels.length
    ? `<div class="flex flex-wrap gap-2 mb-5">${visibleLabels
        .map(
          (label) =>
            `<span class="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white ring-1 ring-inset ring-white/25">${escapeHtml(
              label,
            )}</span>`,
        )
        .join('')}</div>`
    : '';
  const wordCount = post.bodyText.split(/\s+/).filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.ceil(wordCount / 200));

  const older = olderPost
    ? `<a href="${escapeHtml(
        olderPost.path,
      )}" class="group flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-5 transition-all hover:border-[#27AE60] hover:shadow-md">
        <span aria-hidden="true">←</span><span><span class="block text-xs font-medium uppercase tracking-wide text-gray-500">Önceki yazı</span><span class="mt-1 block font-semibold text-gray-900">${escapeHtml(
          olderPost.title,
        )}</span></span></a>`
    : '<span></span>';
  const newer = newerPost
    ? `<a href="${escapeHtml(
        newerPost.path,
      )}" class="group flex items-center justify-end gap-3 rounded-xl border border-gray-200 bg-white p-5 text-right transition-all hover:border-[#27AE60] hover:shadow-md">
        <span><span class="block text-xs font-medium uppercase tracking-wide text-gray-500">Sonraki yazı</span><span class="mt-1 block font-semibold text-gray-900">${escapeHtml(
          newerPost.title,
        )}</span></span><span aria-hidden="true">→</span></a>`
    : '';

  return `<main class="container mx-auto px-4 py-8 max-w-none">
  <nav class="mb-5" aria-label="İçerik yolu"><ol class="flex flex-wrap items-center gap-2 text-sm text-gray-500">
    <li><a href="/">Ana Sayfa</a></li><li aria-hidden="true">/</li><li><a href="/blog/">Blog</a></li><li aria-hidden="true">/</li><li aria-current="page">${escapeHtml(
      post.title,
    )}</li>
  </ol></nav>
  <header class="bg-gradient-to-r from-[#27AE60] to-[#2ECC71] text-white p-8 md:p-12 mb-8 rounded-xl shadow-lg">
    ${labels}
    <h1 class="text-white text-3xl md:text-4xl font-bold leading-tight mb-5">${escapeHtml(
      post.title,
    )}</h1>
    <div class="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/90">
      <time datetime="${escapeHtml(post.createdAt)}">${escapeHtml(formatDate(post.createdAt))}</time>
      <span>Yaklaşık ${readingMinutes} dakika</span>
    </div>
  </header>
  <article class="bg-white rounded-xl border border-gray-100 shadow-sm p-6 md:p-10">
    <div class="blog-content-markdown max-w-none">${post.bodyHtml}</div>
  </article>
  ${renderGuideBacklinks(guideLinks)}
  ${renderPitfallBlogLinks(post, pitfallsById)}
  <p class="mt-5 text-sm text-gray-500">Bu yazı bireysel yorum ve eğitim amaçlıdır; tanı veya raporlama amacıyla kullanılamaz.</p>
  <nav class="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4" aria-label="Blog yazıları arasında gezinme">${older}${newer}</nav>
  <div class="mt-8 flex justify-center"><a href="/blog/" class="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-medium text-gray-700 shadow-sm">← Tüm blog yazıları</a></div>
</main>`;
}


function renderGuideBacklinks(links) {
  if (!links?.length) return '';
  return `<aside id="pathology-guide-backlinks" class="scroll-mt-24 mt-6 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 sm:p-5" aria-labelledby="guide-backlinks-heading">
    <h2 id="guide-backlinks-heading" class="text-lg font-bold text-[#11528f] mb-2">Patoloji Okuma Rehberi</h2>
    <p class="text-sm text-slate-600 mb-3">Bu yazının yer aldığı konular ve bağlantılı diğer yazılar.</p>
    <ul class="grid grid-cols-1 sm:grid-cols-2 gap-2 list-none m-0 p-0">
      ${links.map(link => `<li><a href="${escapeHtml(link.href)}" class="flex items-center gap-3 h-full rounded-xl border border-blue-100 bg-white p-3 text-[#11528f]">
        <span class="min-w-0 flex-1"><span class="block font-semibold">${escapeHtml(link.sectionTitle)}</span><span class="block text-sm text-slate-600 mt-0.5">${escapeHtml(link.topicTitle)}</span></span><span aria-hidden="true">→</span></a></li>`).join('')}
    </ul>
  </aside>`;
}

function renderPitfallBlogLinks(post, pitfallsById) {
  const related = relatedPitfallIdsForPost(post, 4)
    .map((id) => pitfallsById.get(id)).filter(Boolean);
  const cards = related.map((pitfall) => `<li class="rounded-xl border border-indigo-100 bg-white">
    <a href="${escapeHtml(pitfallUrl(pitfall.id))}" class="block p-4 font-semibold text-indigo-800">
      ${escapeHtml(pitfall.titleTR)}
      <span class="block mt-1 text-xs text-slate-600">${escapeHtml(pitfall.organSystem)} · ${escapeHtml(pitfall.category)}</span>
    </a></li>`).join('\n');
  return `<aside class="mt-6 rounded-2xl border border-indigo-200 bg-indigo-50 p-5 md:p-7">
    <h2 class="text-xl font-bold text-slate-900 mb-2">Tanı Tuzakları ile Bağlantılı Pratik Rehberler</h2>
    <p class="text-slate-700 mb-4">Bu yazıyı tanısal kararlar için kısa kontrol listeleriyle birlikte değerlendirebilirsiniz.</p>
    ${cards ? `<ul class="grid gap-3 md:grid-cols-2 mb-4">${cards}</ul>` : ''}
    <a href="/tani-tuzaklari/" class="font-semibold text-indigo-800 underline">Tüm tanı tuzaklarını ve ayırıcı tanı rehberlerini incele →</a>
  </aside>`;
}

async function loadPitfallDataForStaticPages() {
  // Var olan TS kaynağını bir kez derler: yeni veri kopyası ve bağımsız JSON tutmayız.
  const filePath = join(rootDir, 'src', 'data', 'tani-tuzaklari.ts');
  const source = readFileSync(filePath, 'utf8');
  const output = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const url = 'data:text/javascript;base64,' + Buffer.from(output).toString('base64');
  const module = await import(url);
  if (!Array.isArray(module.PITFALLS) || module.PITFALLS.length === 0) {
    throw new Error('Tanı tuzakları verisi derlemede boş geldi.');
  }
  const ids = module.PITFALLS.map((item) => item.id);
  if (ids.length !== new Set(ids).size) throw new Error('Tekrarlayan tanı tuzağı ID.');
  const topicIds = new Set(PITFALL_BLOG_TOPICS.map((item) => item.id));
  if (ids.some((id) => !topicIds.has(id))) throw new Error('Blog bağlantı kuralı eksik tanı tuzağı.');
  return module.PITFALLS;
}

function pitfallStaticSection(title, items) {
  if (!items?.length) return '';
  return `<section class="rounded-2xl border border-slate-200 bg-white p-5 md:p-6 shadow-sm">
    <h2 class="mb-4 text-xl font-bold text-slate-900">${escapeHtml(title)}</h2>
    <ul class="space-y-3 pl-5 list-disc text-slate-700 leading-relaxed">
      ${items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
    </ul>
  </section>`;
}

function renderStaticPitfall(p, posts, allPitfalls) {
  const linked = relatedPostsForPitfall(p.id, posts, 8);
  const postCards = linked.map((post) => `<li>
    <a class="block rounded-xl border border-indigo-100 bg-white p-4 text-indigo-800 font-semibold"
       href="${escapeHtml(post.path)}">${escapeHtml(post.title)} →</a>
  </li>`).join('');
  const related = allPitfalls.filter((item) => item.id !== p.id && item.organSystem === p.organSystem).slice(0, 5);
  const otherCards = related.map((item) =>
    `<li><a class="block rounded-xl p-3 text-indigo-800" href="${escapeHtml(pitfallUrl(item.id))}">${escapeHtml(item.titleTR)} →</a></li>`).join('');
  return `<main class="container mx-auto max-w-5xl px-4 py-8">
    <nav class="text-sm text-slate-600 mb-5" aria-label="İçerik yolu"><a href="/">Ana Sayfa</a> /
      <a href="/tani-tuzaklari/">Tanı Tuzakları</a> / ${escapeHtml(p.titleTR)}</nav>
    <header class="rounded-3xl bg-slate-900 p-7 md:p-10 text-white mb-6">
      <p class="text-white/70 mb-3">${escapeHtml(p.organSystem)} · ${escapeHtml(p.category)} · ${escapeHtml(p.modality)}</p>
      <h1 class="text-white text-3xl md:text-4xl font-bold mb-3">${escapeHtml(p.titleTR)}</h1>
      ${p.titleEN ? `<p class="text-white/80 italic">${escapeHtml(p.titleEN)}</p>` : ''}
      <p class="text-white/90 text-lg leading-relaxed">${escapeHtml(p.teaser)}</p>
      <p class="text-sm text-white/70">Bilimsel içerik sorumlusu: Prof. Dr. İbrahim Metin Çiriş ·
        Son güncelleme: <time datetime="${escapeHtml(p.updatedAt)}">${escapeHtml(p.updatedAt)}</time></p>
    </header>
    <div class="grid gap-5 md:grid-cols-2">
      ${pitfallStaticSection('Neden Yanıltır?', p.whyItTricks)}
      ${pitfallStaticSection('Ayırıcı Tanı İpuçları', p.keyClues)}
      ${pitfallStaticSection('Minimal Çalışma', p.minimalWorkup)}
      ${pitfallStaticSection('Raporlama Yaklaşımı', p.reportingTips)}
    </div>
    <div class="mt-5">${pitfallStaticSection('Olgu Başı Hızlı Kontrol Listesi', p.checklist)}</div>
    <section class="mt-6 rounded-2xl border border-indigo-200 bg-indigo-50 p-5 md:p-7">
      <h2 class="text-xl font-bold mb-4">Konuyla İlgili Blog Yazıları</h2>
      ${postCards ? `<ul class="grid gap-3 md:grid-cols-2">${postCards}</ul>` :
        '<p>Bu başlıkla doğrudan eşleşen blog yazısı henüz bulunamadı.</p>'}
      <a href="/blog/" class="inline-block mt-4 font-semibold text-indigo-800 underline">Tüm patoloji blog yazıları →</a>
    </section>
    ${otherCards ? `<section class="mt-6 bg-white rounded-2xl p-5">
      <h2 class="text-xl font-bold mb-4">Aynı Alanın Diğer Tanı Tuzakları</h2>
      <ul class="grid md:grid-cols-2">${otherCards}</ul></section>` : ''}
    <div class="mt-7"><a href="/tani-tuzaklari/" class="text-indigo-800 underline font-semibold">← Tüm Tanı Tuzakları</a></div>
    <p class="mt-7 text-sm text-slate-500">Eğitim amaçlıdır. Güncel sınıflama ve olguya özgü değerlendirme gerekir.</p>
  </main>`;
}

function blogListStructuredData(posts, canonicalPath) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Patoloji Blog',
    description:
      'Tıbbi patoloji, moleküler patoloji, güncel kılavuzlar ve bilimsel gelişmeler üzerine yazılar.',
    url: `${SITE_URL}${canonicalPath}`,
    inLanguage: 'tr-TR',
    publisher: {
      '@type': 'Person',
      name: 'Prof. Dr. Metin Çiriş',
      url: SITE_URL,
    },
    blogPost: posts.map((post) => ({
      '@type': 'BlogPosting',
      headline: post.title,
      url: `${SITE_URL}${post.path}`,
      datePublished: post.createdAt,
      dateModified: post.updatedAt,
    })),
  };
}

function blogPostStructuredData(post) {
  const visibleLabels = post.labels.filter(
    (label) => label.toLocaleLowerCase('tr-TR') !== 'blog',
  );
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: truncateAtWord(post.excerpt || post.bodyText, 158),
    url: `${SITE_URL}${post.path}`,
    mainEntityOfPage: `${SITE_URL}${post.path}`,
    datePublished: post.createdAt,
    dateModified: post.updatedAt,
    inLanguage: 'tr-TR',
    author: {
      '@type': 'Person',
      name: 'Prof. Dr. Metin Çiriş',
      url: SITE_URL,
    },
    publisher: {
      '@type': 'Person',
      name: 'Prof. Dr. Metin Çiriş',
      url: SITE_URL,
    },
    keywords: visibleLabels.join(', '),
    isPartOf: {
      '@type': 'Blog',
      name: 'Patoloji Blog',
      url: `${SITE_URL}/blog/`,
    },
  };
}

function addSitemapEntry(entries, path, lastmod, changefreq, priority) {
  const url = `${SITE_URL}${path}`;
  entries.set(url, {
    url,
    lastmod: String(lastmod || new Date().toISOString()).slice(0, 10),
    changefreq,
    priority,
  });
}

function writeSitemap(entries) {
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ];

  [...entries.values()].forEach((entry) => {
    lines.push('  <url>');
    lines.push(`    <loc>${escapeXml(entry.url)}</loc>`);
    lines.push(`    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`);
    lines.push(`    <changefreq>${escapeXml(entry.changefreq)}</changefreq>`);
    lines.push(`    <priority>${Number(entry.priority).toFixed(1)}</priority>`);
    const pair = languagePairs.find(paths => paths.some(path => SITE_URL + path === entry.url));
    if (pair) {
      for (const [lang, path] of [['tr-TR',pair[0]],['az-AZ',pair[1]],['x-default',pair[0]]]) {
        lines.push(`    <xhtml:link rel="alternate" hreflang="${lang}" href="${escapeXml(SITE_URL + path)}"/>`);
      }
    }
    lines.push('  </url>');
  });
  lines.push('</urlset>');

  writeFileSync(join(distDir, 'sitemap.xml'), `${lines.join('\n')}\n`, 'utf8');
}

// Browser-safe Supabase URL/anon key: the existing deployment secrets are injected
// only at build time into /mutluluklar/config.json (never service_role).
function writeMutluluklarConfig() {
  const url = (process.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const anonKey = (process.env.VITE_SUPABASE_ANON_KEY || '').trim();
  const directory = join(distDir, 'mutluluklar');
  if (!existsSync(directory)) return;
  const dest = join(directory, 'config.json');
  if (!/^https:\/\/[a-z0-9.-]+\.supabase\.co$/.test(url) || !anonKey) {
    console.warn('Mutluluklar: Supabase URL/anon key eksik; dilek sayacı etkin olmayacak.');
    writeFileSync(dest, JSON.stringify({ url: '', anonKey: '' }), 'utf8');
    return;
  }
  writeFileSync(dest, JSON.stringify({ url, anonKey }), 'utf8');
}

function updateServiceWorkerVersion() {
  const swPath = join(distDir, 'sw.js');
  if (!existsSync(swPath)) return;

  let swContent = readFileSync(swPath, 'utf8');
  const buildId = Date.now();
  swContent = swContent.replace(/metinciris-shell-v[^'"`]+/g, `metinciris-shell-v${buildId}`);
  writeFileSync(swPath, swContent, 'utf8');
}

async function main() {
  ensureBuildExists();
  const pitfalls = await loadPitfallDataForStaticPages();
  const pitfallsById = new Map(pitfalls.map((p) => [p.id, p]));
  const rawIndexContent = readFileSync(indexPath, 'utf8');
  const registry = parseRegistry(readFileSync(registryPath, 'utf8'));
  const sitemapEntries = new Map();
  // Use the same panel data as the React NGS page; no hand-maintained second list.
  const [ngs, glossary, biopsy, guideData] = await Promise.all([
    loadDataModule('ngsPanelData.ts'),
    loadDataModule('patolojiSozluguData.ts'),
    loadDataModule('biyopsiSonucuData.ts'),
    loadDataModule('pathologyGuide.ts'),
  ]);

  console.log('SPA sayfaları ve statik SEO içerikleri üretiliyor...');

  // --- Inline Render-Blocking CSS ---
  let indexContent = rawIndexContent;
  try {
    const assetsDir = join(distDir, 'assets');
    if (existsSync(assetsDir)) {
      const cssFileName = readdirSync(assetsDir).find(f => f.startsWith('index-') && f.endsWith('.css'));
      if (cssFileName) {
        const cssContent = readFileSync(join(assetsDir, cssFileName), 'utf8');
        indexContent = indexContent.replace(
          /<link rel="stylesheet"[^>]*href=["'][^"']*assets\/index-[^"']+\.css["'][^>]*>/i,
          `<style>${cssContent}</style>`
        );
        console.log(`Critical CSS (${cssFileName}) inline olarak eklendi.`);
      }
    }
  } catch (err) {
    console.warn('CSS inline ekleme atlandı:', err.message);
  }

  // --- Inject Site-wide JSON-LD (Person + Organization + WebSite) ---
  const globalSiteGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': 'https://metinciris.com.tr/#kisi',
        name: 'İbrahim Metin Çiriş',
        alternateName: 'Metin Çiriş',
        honorificPrefix: 'Prof. Dr.',
        jobTitle: 'Tıbbi Patoloji Uzmanı',
        url: 'https://metinciris.com.tr/',
        image: 'https://metinciris.com.tr/img/metinciris-portre-2026-v3-kare.avif',
        worksFor: { '@id': 'https://metinciris.com.tr/#kurum' },
        affiliation: { '@id': 'https://metinciris.com.tr/#kurum' },
        sameAs: [
          'https://orcid.org/0000-0002-5619-4989',
          'https://scholar.google.com/citations?user=zEF_KLsAAAAJ&hl=tr',
        ],
      },
      {
        '@type': 'CollegeOrUniversity',
        '@id': 'https://metinciris.com.tr/#kurum',
        name: 'Süleyman Demirel Üniversitesi Tıp Fakültesi Tıbbi Patoloji Anabilim Dalı',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Isparta',
          addressCountry: 'TR',
        },
      },
      {
        '@type': 'WebSite',
        '@id': 'https://metinciris.com.tr/#site',
        url: 'https://metinciris.com.tr/',
        name: 'Prof. Dr. İbrahim Metin Çiriş — Tıbbi Patoloji',
        inLanguage: 'tr',
        publisher: { '@id': 'https://metinciris.com.tr/#kisi' },
      },
    ],
  };

  const globalJsonLdTag = `<script type="application/ld+json">\n${safeJsonForHtml(globalSiteGraph)}\n</script>`;
  indexContent = indexContent.replace(/<\/head>/i, `${globalJsonLdTag}\n</head>`);

  // Eski halka acik konsensus URL'si indekslenmeyen kapali sayfaya donusur.
  // Yönetim sayfasi mevcut /konsensus-yonetim/ yolunda kalir.
  writeRoute('konsensus', injectMetadata(indexContent, {
    title: 'Sayfa bulunamadı | Prof. Dr. İbrahim Metin Çiriş',
    description: 'Bu sayfa erişime kapatılmıştır.',
    canonicalPath: '/konsensus/',
    noindex: true,
  }));

  for (const [id, meta] of Object.entries(registry)) {
    if (!meta.slug && id !== 'home') continue;
    const canonicalPath = meta.slug ? `/${meta.slug}/` : '/';
    const routePath = meta.slug || '';
    let html = injectMetadata(indexContent, {
      title: meta.title,
      description: meta.description,
      canonicalPath,
      noindex: meta.noindex,
    });

    if (id === 'patoloji-sozlugu' || meta.slug === 'patoloji-sozlugu') {
      html = injectRoot(html, renderStaticGlossary(glossary));
      const faqs = glossary.FAQS;
      if (faqs.length > 0) {
        const faqStructuredData = {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        };
        const faqTag = `<script type="application/ld+json">\n${safeJsonForHtml(faqStructuredData)}\n</script>`;
        html = html.replace(/<\/head>/i, `${faqTag}\n</head>`);
      }
    }

    if (meta.slug === 'baktigim-biyopsiler') {
      html = injectRoot(html, renderStaticGuideIndex(guideData));
    }

    if (meta.slug === 'biyopsi-sonucu') {
      html = injectRoot(html, renderStaticBiopsy(biopsy));
    }

    if (meta.slug === 'ngs') {
      // The actual gene lists are visible even to readers without JavaScript.
      const staticNgs = `<main class="initial-static-content">
        <h1>SDÜ Patoloji — DNA ve RNA NGS panel kapsamı</h1>
        <p>Onkoloğunuzun istediği genleri ve biyobelirteçleri bu listeyle karşılaştırabilirsiniz. JavaScript etkinleştirildiğinde gen araması ve YZ istem oluşturucu kullanılabilir.</p>
        <p><a href="/ngs/panel-kapsami.txt">Yapay zekâ için düz metin panel kapsamı</a> · <a href="/ngs_afis.pdf">NGS rehberi ve afişi (PDF)</a></p>
        <h2>Pan-Kanser DNA Paneli (${ngs.NGS_DNA_GENES.length} benzersiz gen adı)</h2>
        <p>${escapeHtml(ngs.NGS_DNA_GENES.join(', '))}</p>
        <h2>RNA Füzyon Paneli (${ngs.NGS_RNA_GENES.length} benzersiz gen adı)</h2>
        <p>${escapeHtml(ngs.NGS_RNA_GENES.join(', '))}</p>
        <h2>Kapsam ve sınırlar</h2>
        <ul>${ngs.NGS_SCOPE_NOTES.map(note => `<li>${escapeHtml(note)}</li>`).join('')}</ul>
      </main>`;
      html = injectRoot(html, staticNgs);
    }

    writeRoute(routePath, html);
    if (meta.slug === 'ngs') {
      writeFileSync(join(distDir, 'ngs', 'panel-kapsami.txt'), ngs.NGS_PANEL_TEXT + '\n', 'utf8');
    }

    if (!meta.noindex) {
      addSitemapEntry(
        sitemapEntries,
        canonicalPath,
        meta.lastmod,
        meta.changefreq,
        meta.priority,
      );
    }
  }

  const rawIssues = await loadGitHubIssues();
  const posts = rawIssues
    .filter((issue) => !issue.pull_request)
    .map(normalizeIssue)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime() ||
        b.number - a.number,
    );

  if (posts.length === 0 && process.env.BLOG_ALLOW_EMPTY !== 'true') {
    throw new Error(
      `"${BLOG_LABEL}" etiketli açık blog issue'su bulunamadı. Boş blog dağıtımı engellendi.`,
    );
  }

  const feed = {
    version: 1,
    generatedAt: new Date().toISOString(),
    postsPerPage: POSTS_PER_PAGE,
    posts,
  };
  const blogDir = join(distDir, 'blog');
  mkdirSync(blogDir, { recursive: true });
  writeFileSync(join(blogDir, 'posts.json'), `${JSON.stringify(feed)}\n`, 'utf8');
  const summaries = posts.map(({ body: _body, bodyText: _plain, bodyHtml: _html, ...summary }) => summary);
  writeFileSync(join(blogDir, 'summaries.json'), JSON.stringify({ ...feed, posts: summaries }), 'utf8');
  await buildBlogSearch(posts, join(distDir, 'blog-search'), (post) => {
    const labels = post.labels.slice();
    if (relatedPitfallIdsForPost(post, 1).length) labels.push('Tanı Tuzakları');
    else return labels.filter((tag) => tag !== 'Tanı Tuzakları');
    return [...new Set(labels)];
  });


  // The homepage uses the already-published feed, not live GitHub requests.
  const latest = posts[0] ? {
    title: posts[0].title,
    path: posts[0].path,
    date: posts[0].createdAt,
    dateLabel: formatDate(posts[0].createdAt),
    opening: blogOpening(posts[0]),
  } : null;
  writeFileSync(join(blogDir, 'latest.json'), `${JSON.stringify(latest)}\n`, 'utf8');
  if (latest) {
    const homeHtml = readFileSync(indexPath, 'utf8')
      .replace(/<\/head>/i, () =>
        `<script id="home-latest-blog-data" type="application/json">${safeJsonForHtml(latest)}</script>\n<style>@media (width < 768px) {.home-latest-blog-static-intro {display:none}}</style>\n</head>`)
      .replace(/<\/main>/i, () => `<section aria-labelledby="latest-blog-static-heading">
        <h2 id="latest-blog-static-heading">Blogda Son Yazı</h2>
        <time datetime="${escapeHtml(latest.date)}">${escapeHtml(latest.dateLabel)}</time>
        <p><a href="${escapeHtml(latest.path)}">${escapeHtml(latest.title)}</a></p>
        ${latest.opening ? `<p class="home-latest-blog-static-intro">${escapeHtml(latest.opening)}</p>` : ''}
        <a href="/blog/">Tüm yazılar</a>
      </section></main>`);
    writeFileSync(indexPath, homeHtml, 'utf8');
  }

  const totalPages = Math.max(1, Math.ceil(posts.length / POSTS_PER_PAGE));
  const newestUpdate = posts[0]?.updatedAt || new Date().toISOString();

  for (let page = 1; page <= totalPages; page += 1) {
    const start = (page - 1) * POSTS_PER_PAGE;
    const pagePosts = posts.slice(start, start + POSTS_PER_PAGE);
    const canonicalPath = pagePath(page);
    const title =
      page === 1
        ? 'Patoloji Blog | Prof Dr Metin Çiriş'
        : `Patoloji Blog - Sayfa ${page} | Prof Dr Metin Çiriş`;
    const metadataHtml = injectMetadata(indexContent, {
      title,
      description:
        'Tıbbi patoloji, moleküler patoloji, güncel kılavuzlar ve bilimsel gelişmeler üzerine yazılar.',
      canonicalPath,
      noindex: page > 1,
      previousPath: page > 1 ? pagePath(page - 1) : null,
      nextPath: page < totalPages ? pagePath(page + 1) : null,
      structuredData: blogListStructuredData(pagePosts, canonicalPath),
    });
    const pageHtml = injectRoot(
      metadataHtml,
      renderStaticList(pagePosts, page, totalPages),
    );
    writeRoute(page === 1 ? 'blog' : `blog/sayfa/${page}`, pageHtml);

    if (page === 1) {
      const pageLastmod = pagePosts.reduce(
        (latest, post) =>
          new Date(post.updatedAt).getTime() > new Date(latest).getTime()
            ? post.updatedAt
            : latest,
        pagePosts[0]?.updatedAt || newestUpdate,
      );
      addSitemapEntry(sitemapEntries, canonicalPath, pageLastmod, 'daily', 0.8);
    }
  }

  const guideIndex = buildGuideIndex(guideData.GUIDE_SECTIONS, posts, guideData.guideUrl);
  posts.forEach((post, index) => {
    const newerPost = index > 0 ? posts[index - 1] : null;
    const olderPost = index < posts.length - 1 ? posts[index + 1] : null;
    const visibleLabels = post.labels.filter(
      (label) => label.toLocaleLowerCase('tr-TR') !== 'blog',
    );
    const description =
      truncateAtWord(post.excerpt || post.bodyText, 158) ||
      'Prof. Dr. Metin Çiriş patoloji blog yazısı.';
    const metadataHtml = injectMetadata(indexContent, {
      title: `${post.title} | Prof Dr Metin Çiriş`,
      description,
      canonicalPath: post.path,
      type: 'article',
      publishedAt: post.createdAt,
      updatedAt: post.updatedAt,
      tags: visibleLabels,
      previousPath: olderPost?.path || null,
      nextPath: newerPost?.path || null,
      structuredData: blogPostStructuredData(post),
    });
    const articleHtml = injectRoot(
      metadataHtml,
      renderStaticArticle(post, olderPost, newerPost, pitfallsById, guideIndex.backlinksByNumber.get(post.number)),
    );
    writeRoute(post.path, articleHtml);
    for (const alias of blogAliasSlugs(post)) writeBlogAlias(alias, post);
    addSitemapEntry(sitemapEntries, post.path, post.updatedAt, 'monthly', 0.7);
  });

  // Her tanı tuzağı kendi indekslenebilir ve içerik dolu statik HTML sayfasını alır.
  for (const p of pitfalls) {
    const path = pitfallUrl(p.id);
    const data = {
      '@context': 'https://schema.org', '@type': 'Article',
      headline: p.titleTR, description: p.teaser,
      url: `${SITE_URL}${path}`, dateModified: p.updatedAt,
      author: { '@type': 'Person', name: 'Prof. Dr. İbrahim Metin Çiriş' },
      publisher: { '@type': 'Person', name: 'Prof. Dr. İbrahim Metin Çiriş' },
    };
    const html = injectRoot(injectMetadata(indexContent, {
      title: `${p.titleTR} | Tanı Tuzakları | Prof Dr Metin Çiriş`,
      description: p.teaser, canonicalPath: path,
      type: 'article', updatedAt: p.updatedAt,
      structuredData: data,
    }), renderStaticPitfall(p, posts, pitfalls));
    writeRoute(path, html);
    addSitemapEntry(sitemapEntries, path, p.updatedAt, 'monthly', 0.6);
  }

  // Build the guide from currently published issues; no new API request per visitor.
  for (const section of guideData.GUIDE_SECTIONS) {
    const path = guideData.guideUrl(section.id);
    const groups = guideIndex.groupsBySection.get(section.id);
    const data = {
      '@context': 'https://schema.org', '@type': 'CollectionPage',
      name: section.title, description: section.introduction, url: `${SITE_URL}${path}`,
      inLanguage: 'tr-TR',
      isPartOf: { '@type': 'CollectionPage', name: 'Patoloji Okuma Rehberi', url: `${SITE_URL}${guideData.GUIDE_ROOT}` },
    };
    const html = injectRoot(injectMetadata(indexContent, {
      title: `${section.title} | Patoloji Okuma Rehberi | Prof Dr Metin Çiriş`,
      description: section.introduction, canonicalPath: path,
      structuredData: data,
    }), renderStaticGuide(section, groups, guideData));
    writeRoute(path, html);
    writeFileSync(join(distDir, path, 'articles.json'), JSON.stringify({ groups }) + '\n', 'utf8');
    const articleIds = new Set(groups.flatMap(group => group.articles.map(article => article.number)));
    const lastmod = posts.filter(post => articleIds.has(post.number)).reduce((latest, post) =>
      new Date(post.updatedAt).getTime() > new Date(latest).getTime() ? post.updatedAt : latest,
    '2026-12-30T00:00:00Z');
    addSitemapEntry(sitemapEntries, path, lastmod, 'weekly', 0.6);
  }

  generateAz(distDir, SITE_URL);
  for (const path of languagePairs.flat()) {
    if (!sitemapEntries.has(SITE_URL + path)) {
      addSitemapEntry(sitemapEntries, path, '2026-12-30', 'monthly', 0.7);
    }
  }
  writeSitemap(sitemapEntries);
  writeFileSync(
    join(distDir, 'robots.txt'),
    `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
    'utf8',
  );
  // GitHub Pages eski toplanti detay adreslerini 404.html'e dondurur.
  // Arama botlarinin bu URL'leri indekslememesi icin robots meta eklenir.
  writeFileSync(
    join(distDir, '404.html'),
    indexContent.replace(/<\/head>/i, '<meta name="robots" content="noindex, nofollow">\n</head>'),
    'utf8',
  );
  writeMutluluklarConfig();
  updateServiceWorkerVersion();

  // --- Smart Search Index (statik, ücretsiz, klinik karar üretmez) ---
  // Sözlükteki her terimi doğrudan kendi filtrelenmiş görünümüne bağla.
  const glossarySource = readFileSync(join(rootDir, 'src', 'data', 'patolojiSozluguData.ts'), 'utf8');
  const glossaryCompiled = ts.transpileModule(glossarySource, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const glossaryModule = await import(
    'data:text/javascript;base64,' + Buffer.from(glossaryCompiled).toString('base64')
  );
  const glossaryTerms = Array.isArray(glossaryModule.TERMS) ? glossaryModule.TERMS : [];

  const searchIndex = [];
  for (const term of glossaryTerms) {
    if (typeof term.word !== 'string' || typeof term.definition !== 'string') continue;
    searchIndex.push({
      title: term.word,
      description: term.definition,
      path: `/patoloji-sozlugu/?q=${encodeURIComponent(term.word)}`,
      type: 'Sözlük',
      keywords: term.category || '',
    });
  }
  for (const p of pitfalls) {
    searchIndex.push({
      title: p.titleTR,
      description: p.teaser,
      path: pitfallUrl(p.id),
      type: 'Tanı Tuzağı',
      keywords: [p.titleEN || '', p.organSystem, p.category, p.modality, p.specimenType, ...p.tags].join(' '),
      content: [
        ...p.whyItTricks,
        ...p.keyClues,
        ...p.minimalWorkup,
        ...p.reportingTips,
        ...p.checklist,
      ].join(' '),
    });
  }

  for (const [, meta] of Object.entries(registry)) {
    if (meta.noindex) continue;
    let type = 'Sayfa';
    if (meta.slug && (meta.slug.includes('raporlama') || meta.slug.includes('hesaplama') || meta.slug.includes('sayaci'))) type = 'Araç';
    else if (meta.slug === 'patoloji-sozlugu') type = 'Sözlük';
    else if (meta.slug === 'ngs') type = 'Moleküler';
    else if (meta.slug === 'makale' || meta.slug === 'makale-takip') type = 'Radar';

    searchIndex.push({
      title: meta.title.replace(' | Prof Dr Metin Çiriş', '').replace(' | Prof. Dr. Metin Çiriş', '').trim(),
      description: meta.description,
      path: meta.slug ? `/${meta.slug}/` : '/',
      type,
      keywords: meta.keywords || '',
    });
  }

  posts.forEach((post) => {
    searchIndex.push({
      title: post.title,
      description: post.excerpt,
      path: post.path,
      type: 'Blog',
      keywords: (post.labels || []).filter((label) => label.toLocaleLowerCase('tr-TR') !== 'blog').join(' '),
      // Sadece özetle sınırlamamak için yazının tam metni taranabilir;
      // Markdown/HTML temizliği blog beslemesini üreten normalizeIssue'da yapılır.
      content: post.bodyText || '',
    });
  });

  writeFileSync(join(distDir, 'search-index.json'), JSON.stringify(searchIndex), 'utf8');

  // --- RSS Generation (Patoloji Radarı) ---
  const rssLines = [
    '<?xml version="1.0" encoding="UTF-8" ?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>Patoloji Radarı | Prof. Dr. Metin Çiriş</title>`,
    `    <link>${SITE_URL}/makale-takip/</link>`,
    `    <description>Güncel patoloji literatürü, makale özetleri ve bilimsel haberler.</description>`,
    `    <language>tr-tr</language>`,
    `    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>`,
    `    <atom:link href="${SITE_URL}/patoloji-radari/rss.xml" rel="self" type="application/rss+xml" />`
  ];
  
  posts.forEach(post => {
    rssLines.push('    <item>');
    rssLines.push(`      <title>${escapeXml(post.title)}</title>`);
    rssLines.push(`      <link>${SITE_URL}${post.path}</link>`);
    rssLines.push(`      <guid isPermaLink="true">${SITE_URL}${post.path}</guid>`);
    rssLines.push(`      <pubDate>${new Date(post.createdAt).toUTCString()}</pubDate>`);
    rssLines.push(`      <description>${escapeXml(post.excerpt)}</description>`);
    rssLines.push('    </item>');
  });
  
  rssLines.push('  </channel>');
  rssLines.push('</rss>');

  const radarDir = join(distDir, 'patoloji-radari');
  mkdirSync(radarDir, { recursive: true });
  writeFileSync(join(radarDir, 'rss.xml'), `${rssLines.join('\n')}\n`, 'utf8');

  // --- LLMs.txt Generation for AI Agents (Grouped by Hubs) ---
  const llmsLines = [
    '# Prof. Dr. İbrahim Metin Çiriş — Tıbbi Patoloji & Dijital Patoloji',
    '',
    '> SDÜ Tıp Fakültesi Tıbbi Patoloji AD. Tanısal ve moleküler patoloji',
    '> araçları, sinoptik raporlama modülleri ve eğitim materyalleri.',
    '',
  ];

  const GROUPS = [
    { key: 'raporlama', title: '## Tanısal & Raporlama Araçları' },
    { key: 'akademik', title: '## Akademik & Araştırma Kaynakları' },
    { key: 'egitim', title: '## Eğitim Materyalleri' },
    { key: 'hastalar', title: '## Hasta Bilgilendirme' },
    { key: 'araclar', title: '## Yardımcı Araçlar' },
  ];

  const handledIds = new Set();

  GROUPS.forEach(group => {
    const groupItems = Object.entries(registry).filter(([id, meta]) => !meta.noindex && meta.slug && meta.navGroup === group.key);
    if (groupItems.length > 0) {
      llmsLines.push(group.title);
      groupItems.forEach(([id, meta]) => {
        handledIds.add(id);
        const titleClean = meta.title.split('|')[0].trim();
        llmsLines.push(`- [${titleClean}](${SITE_URL}/${meta.slug}/): ${meta.description}`);
      });
      llmsLines.push('');
    }
  });

  // Optional section for ungrouped pages (food menus, countdowns, etc.)
  const optionalItems = Object.entries(registry).filter(([id, meta]) => !meta.noindex && meta.slug && !handledIds.has(id));
  if (optionalItems.length > 0) {
    llmsLines.push('## Optional');
    optionalItems.forEach(([id, meta]) => {
      const titleClean = meta.title.split('|')[0].trim();
      llmsLines.push(`- [${titleClean}](${SITE_URL}/${meta.slug}/): ${meta.description}`);
    });
    llmsLines.push('');
  }

  llmsLines.push('## NGS panel kapsamı', '- [DNA ve RNA gen listeleri (düz metin)](' + SITE_URL + '/ngs/panel-kapsami.txt): Gen listeleri ve analitik kapsam sınırları.', '');

  writeFileSync(join(distDir, 'llms.txt'), `${llmsLines.join('\n')}\n`, 'utf8');

  console.log(
    `Tamamlandı: ${posts.length} blog yazısı, search-index.json, llms.txt, RSS ve sitemap üretildi.`,
  );
}

main().catch((error) => {
  console.error('\nBlog/SEO sayfa üretimi başarısız oldu:');
  console.error(error);
  process.exitCode = 1;
});
