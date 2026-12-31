/**
 * Post-build verification script.
 * Checks critical files and patterns to catch common build errors early.
 */
import { blogAliasSlugs, blogPermalinkSlug } from '../src/utils/blogPermalinks.js';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PITFALL_BLOG_TOPICS, pitfallUrl } from '../src/utils/pitfallBlogLinks.js';
import { GUIDE_PRIMARY_READINGS } from '../src/data/pathologyGuidePins.js';
import { GUIDE_RELATED_TOPICS } from '../src/utils/pathologyGuideRelated.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const dist = join(root, 'dist');
const src = join(root, 'src');

let failures = 0;
let passes = 0;

function check(label, condition) {
  if (condition) {
    console.log(`  ✓ ${label}`);
    passes++;
  } else {
    console.error(`  ✗ ${label}`);
    failures++;
  }
}

function readSafe(filePath) {
  try {
    return readFileSync(filePath, 'utf-8');
  } catch {
    return null;
  }
}

console.log('\n🔍 Build Verification\n');

// --- Source checks ---
console.log('Source checks:');

const blogTsx = readSafe(join(src, 'pages', 'Blog.tsx'));
if (blogTsx !== null) {
  check('Blog.tsx exists', true);
  check('Blog.tsx does not start with CSS', !blogTsx.trimStart().startsWith('.') && !blogTsx.trimStart().startsWith('/*'));
  check('Blog.tsx contains valid TSX (has export)', /export\s/.test(blogTsx));
} else {
  check('Blog.tsx exists', false);
}

const appTsx = readSafe(join(src, 'App.tsx'));
if (appTsx !== null) {
  const getPageMatches = appTsx.match(/const getPageFromPath|function getPageFromPath/g);
  check('getPageFromPath defined exactly once in App.tsx', getPageMatches !== null && getPageMatches.length === 1);

  // Check for duplicate const path declarations inside getPageFromPath
  const fnMatch = appTsx.match(/getPageFromPath[\s\S]*?^\s*\}/m);
  if (fnMatch) {
    const constPathMatches = fnMatch[0].match(/const path\b/g);
    check('No duplicate const path in getPageFromPath', constPathMatches === null || constPathMatches.length <= 1);
  }
} else {
  check('App.tsx exists', false);
}

// --- Dist checks ---
console.log('\nBuild output checks:');

check('dist/index.html exists', existsSync(join(dist, 'index.html')));
check('dist/blog/index.html exists', existsSync(join(dist, 'blog', 'index.html')));

const postsJson = join(dist, 'blog', 'posts.json');
check('dist/blog/posts.json exists', existsSync(postsJson));

const siteUrl = (process.env.SITE_URL || 'https://metinciris.com.tr').replace(/\/+$/, '');
const publishedPosts = existsSync(postsJson) ? JSON.parse(readFileSync(postsJson, 'utf8')).posts : [];
const badBlogPaths = publishedPosts.filter((post) =>
  post.slug !== blogPermalinkSlug(post.number) ||
  post.path !== `/blog/${post.slug}/` ||
  !existsSync(join(dist, post.path, 'index.html')) ||
  blogAliasSlugs(post).some((slug) => {
    const alias = readSafe(join(dist, 'blog', slug, 'index.html'));
    return !alias?.includes(`<link rel="canonical" href="${siteUrl}${post.path}">`);
  }),
);
check('Blog kalıcı adresleri ve eski adres yönlendirmeleri üretildi', badBlogPaths.length === 0);
if (badBlogPaths.length > 0) console.error('  Hatalı blog issue numaraları:', badBlogPaths.map((post) => post.number));

const sitemapPath = join(dist, 'sitemap.xml');
const sitemap = readSafe(sitemapPath);
check('dist/sitemap.xml exists', sitemap !== null);
const summaryJson = readSafe(join(dist, 'blog', 'summaries.json'));
const summaryPosts = summaryJson ? JSON.parse(summaryJson).posts : null;
check('Blog arşivi tam metin yerine özetleri kullanabiliyor',
  Array.isArray(summaryPosts) && summaryPosts.length === publishedPosts.length &&
  summaryPosts.every((post, i) => post.path === publishedPosts[i].path &&
    !('body' in post) && !('bodyText' in post) && !('bodyHtml' in post)));
check('Blog arama dizini yayıma hazır', !publishedPosts.length ||
  (!!readSafe(join(dist, 'blog-search', 'pagefind.js')) &&
   !!readSafe(join(dist, 'blog-search', 'pagefind-entry.json'))));

const homepage = readSafe(join(dist, 'index.html'));
const latestBlogJson = readSafe(join(dist, 'blog', 'latest.json'));
const latestBlog = latestBlogJson === null ? undefined : JSON.parse(latestBlogJson);
const firstBlogPost = publishedPosts[0];
check('Ana sayfa yalnızca yayımlanan son blog yazısına bağlanıyor', firstBlogPost
  ? latestBlog?.title === firstBlogPost.title &&
    latestBlog?.path === firstBlogPost.path &&
    latestBlog?.date === firstBlogPost.createdAt &&
    typeof latestBlog?.opening === 'string' && latestBlog.opening.length <= 321 &&
    !!homepage?.includes('id="latest-blog-static-heading"') &&
    homepage.includes(`href="${firstBlogPost.path}"`)
  : latestBlog === null && !homepage?.includes('id="latest-blog-static-heading"'));

const pitfallHtml = readSafe(join(dist, 'tani-tuzaklari', 'thyroid-capsular-invasion', 'index.html'));
check('Tanı tuzağı detay sayfası statik HTML üretildi', pitfallHtml !== null && pitfallHtml.includes('Kapsül İnvazyonu'));
check('Tanı tuzağı sayfasında blog yazıları bölümü var',
  pitfallHtml !== null && pitfallHtml.includes('Konuyla İlgili Blog Yazıları'));
const legacyHtml = readSafe(join(dist, 'tani-tuzaklari', 'index.html'));
check('Tanı tuzakları liste sayfası duruyor', legacyHtml !== null);

const missingPitfallPages = PITFALL_BLOG_TOPICS
  .map((topic) => ({ id: topic.id, url: pitfallUrl(topic.id) }))
  .filter((topic) => !existsSync(join(dist, 'tani-tuzaklari', topic.id, 'index.html')));
check('En az 42 tanı tuzağı için eşleştirme kuralı mevcut', PITFALL_BLOG_TOPICS.length >= 42);
check('Bütün tanı tuzakları ayrı statik HTML olarak üretildi', missingPitfallPages.length === 0);
if (missingPitfallPages.length > 0) {
  console.error('  Eksik tanı tuzakları:', missingPitfallPages.map((p) => p.id).join(', '));
}

check('sitemap.xml is not empty', sitemap !== null && sitemap.trim().length > 100);

if (sitemap) {
  check('sitemap.xml contains homepage', sitemap.includes('https://metinciris.com.tr/'));
  check('sitemap.xml contains blog', sitemap.includes('/blog/'));
  check('sitemap.xml contains individual diagnostic pitfalls', sitemap.includes('/tani-tuzaklari/thyroid-capsular-invasion/'));
  check('Bütün tanı tuzakları sitemap içinde', PITFALL_BLOG_TOPICS.every((topic) => sitemap.includes(pitfallUrl(topic.id))));
}

// Keep articles independently discoverable even when pagination is noindex.
const archiveIndex = readSafe(join(dist, 'blog', 'index.html'));
const indexable = (html) => html?.includes('<meta name="robots" content="index, follow,');
const notIndexable = (html) => html?.includes('<meta name="robots" content="noindex, follow">');
check('Blog ana sayfası indekslenebilir', indexable(archiveIndex));
const paginationDir = join(dist, 'blog', 'sayfa');
const numberedArchives = existsSync(paginationDir)
  ? readdirSync(paginationDir, { withFileTypes: true }).filter(entry => entry.isDirectory() && /^\d+$/.test(entry.name))
  : [];
const postsPerPage = Number(process.env.BLOG_POSTS_PER_PAGE || 9);
check('Tüm numaralı arşiv sayfaları oluşturuldu', numberedArchives.length === Math.max(0, Math.ceil(publishedPosts.length / postsPerPage) - 1));
check('Numaralı arşivlerde noindex ve kendi canonical adresi var',
  numberedArchives.every(entry => {
    const html = readSafe(join(paginationDir, entry.name, 'index.html'));
    return notIndexable(html) && html.includes(`<link rel="canonical" href="${siteUrl}/blog/sayfa/${entry.name}/">`)
      && html.includes('aria-label="Blog sayfaları"');
  }));
check('Numaralı arşivler sitemap dışında kaldı', sitemap !== null && !sitemap.includes('/blog/sayfa/'));
check('Bütün blog yazıları ayrı indekslenebilir adresleriyle sitemap içinde',
  sitemap !== null && publishedPosts.every(post =>
    sitemap.includes(`<loc>${siteUrl}${post.path}</loc>`) &&
    indexable(readSafe(join(dist, post.path, 'index.html')))));

const glossaryHtml = readSafe(join(dist, 'patoloji-sozlugu', 'index.html'));
check('Patoloji sözlüğünde statik terimler, SSS ve rapor bağlamı var',
  indexable(glossaryHtml) && glossaryHtml.includes('id="patient-glossary-static"') &&
  glossaryHtml.includes('malignite izlenmedi') && glossaryHtml.includes('Rapor bir bütündür') &&
  glossaryHtml.includes('id="sozluk-terimleri"') && glossaryHtml.includes('FAQPage') &&
  glossaryHtml.includes('<dt><strong>Ki-67</strong></dt>') &&
  !glossaryHtml.includes('aria-label="Temel site bağlantıları"'));
const biopsyHtml = readSafe(join(dist, 'biyopsi-sonucu', 'index.html'));
check('Biyopsi sonucu sayfasının statik HTML içeriği ve resmi erişim bağlantıları var',
  indexable(biopsyHtml) && biopsyHtml.includes('id="patient-biopsy-static"') &&
  biopsyHtml.includes('Rapor Alma Süreci') && biopsyHtml.includes('href="https://enabiz.gov.tr"') &&
  biopsyHtml.includes('href="/patoloji-sozlugu/"') && biopsyHtml.includes('href="tel:+902462119424"') &&
  !biopsyHtml.includes('aria-label="Temel site bağlantıları"'));

const guideDir = join(dist, 'baktigim-biyopsiler');
const guideHome = readSafe(join(guideDir, 'index.html'));
const guideFolders = existsSync(guideDir) ? readdirSync(guideDir, { withFileTypes: true }).filter(entry => entry.isDirectory()) : [];
const publishedByNumber = new Map(publishedPosts.map(post => [post.number, post]));
check('Patoloji okuma rehberi 20 ayrı bölümü bağlantılarla gösteriyor', guideFolders.length === 20 &&
  guideHome?.includes('id="pathology-guide-index"') && guideHome.includes('id="diger-patoloji-alanlari"') &&
  guideFolders.every(entry => guideHome.includes(`href="/baktigim-biyopsiler/${entry.name}/"`)));
check('Her rehber bölümü statik, indekslenebilir, canonical ve sitemap içinde', guideFolders.every(entry => {
  const path = `/baktigim-biyopsiler/${entry.name}/`;
  const html = readSafe(join(guideDir, entry.name, 'index.html'));
  return indexable(html) && html.includes('id="pathology-guide-section"') &&
    html.includes(`<link rel="canonical" href="${siteUrl}${path}">`) &&
    sitemap?.includes(`<loc>${siteUrl}${path}</loc>`);
}));
check('Rehber yazı bağlantıları yalnız yayımlanan yazılara gidiyor ve tekrar etmiyor', guideFolders.every(entry => {
  const html = readSafe(join(guideDir, entry.name, 'index.html'));
  const manifest = readSafe(join(guideDir, entry.name, 'articles.json'));
  if (!manifest || !html) return false;
  const groups = JSON.parse(manifest).groups;
  const articles = groups.flatMap(group => group.articles);
  return new Set(articles.map(article => article.number)).size === articles.length &&
    articles.every(article => publishedByNumber.get(article.number)?.path === article.path &&
      publishedByNumber.get(article.number)?.title === article.title && !/patoloji radar[ıi]/i.test(article.title) && html.includes(`href="${article.path}"`) &&
      existsSync(join(dist, article.path, 'index.html')));
}));

// Check actual displayed order in the pre-rendered HTML and JSON manifest.
check('Rehber temel okumaları sabit sırada, diğer yazılar altta ve tekrar yok', guideFolders.every(entry => {
  const html = readSafe(join(guideDir, entry.name, 'index.html'));
  const manifest = readSafe(join(guideDir, entry.name, 'articles.json'));
  if (!html || !manifest) return false;
  return JSON.parse(manifest).groups.every(group => {
    const configured = GUIDE_PRIMARY_READINGS[`${entry.name}/${group.id}`] || [];
    const primary = group.articles.filter(a => a.primaryRank != null);
    const other = group.articles.filter(a => a.primaryRank == null);
    const expected = configured.filter(n => group.articles.some(a => a.number === n));
    if (JSON.stringify(primary.map(a => a.number)) !== JSON.stringify(expected)) return false;
    if (!primary.every(a => a.primaryRank === configured.indexOf(a.number) + 1)) return false;
    if (!primary.every((a, i) => group.articles[i].number === a.number)) return false;
    const topicHtml = html.split(`<section id="${group.id}">`)[1]?.split('</section>')[0] || '';
    const ordered = topicHtml.match(/<ol data-guide-reading="primary">([\s\S]*?)<\/ol>/);
    const additional = topicHtml.match(/<ul data-guide-reading="other">([\s\S]*?)<\/ul>/);
    const paths = match => Array.from((match?.[1] || '').matchAll(/href="([^"]+)"/g), m => m[1]);
    return !!ordered === !!primary.length && !!additional === !!other.length &&
      JSON.stringify(paths(ordered)) === JSON.stringify(primary.map(a => a.path)) &&
      JSON.stringify(paths(additional)) === JSON.stringify(other.map(a => a.path)) &&
      (!ordered || !additional || ordered.index < additional.index);
  });
}));

// A cross-topic link must point directly to an existing, pre-rendered topic
// anchor. Verify the complete authored order and absence of duplicate targets.
check('İlgili rehber konuları doğru ve mevcut konu başlıklarına bağlanıyor', guideFolders.every(entry => {
  const html = readSafe(join(guideDir, entry.name, 'index.html'));
  const manifest = readSafe(join(guideDir, entry.name, 'articles.json'));
  if (!html || !manifest) return false;
  return JSON.parse(manifest).groups.every(group => {
    const source = `${entry.name}/${group.id}`;
    const expected = GUIDE_RELATED_TOPICS[source] || [];
    const topicHtml = html.split(`<section id="${group.id}">`)[1]?.split('</section>')[0] || '';
    const nav = topicHtml.match(/<nav data-guide-related="true"[^>]*>([\s\S]*?)<\/nav>/);
    const actual = Array.from((nav?.[1] || '').matchAll(/href="([^"]+)"/g), m => m[1]);
    return !!nav === !!expected.length && new Set(expected).size === expected.length &&
      !expected.includes(source) && expected.every(key => {
        const [s, t] = key.split('/');
        const target = readSafe(join(guideDir, s, 'index.html'));
        return target?.includes(`<section id="${t}">`);
      }) && JSON.stringify(actual) === JSON.stringify(expected.map(key => {
        const [s, t] = key.split('/');
        return `/baktigim-biyopsiler/${s}/#${t}`;
      }));
  });
}));

// Read the actual forward manifests and compare their exact inverse with the
// article HTML panel. A missing, stale or incorrectly matched link fails CI.
const expectedGuideBacklinks = new Map();
for (const entry of guideFolders) {
  const manifest = readSafe(join(guideDir, entry.name, 'articles.json'));
  if (!manifest) continue;
  for (const group of JSON.parse(manifest).groups) {
    for (const article of group.articles) {
      const href = `/baktigim-biyopsiler/${entry.name}/#${group.id}`;
      if (!expectedGuideBacklinks.has(article.number)) expectedGuideBacklinks.set(article.number, new Set());
      expectedGuideBacklinks.get(article.number).add(href);
    }
  }
}
check('Blog yazıları yalnız kendilerini içeren rehber konularına karşılıklı bağlanıyor', publishedPosts.every(post => {
  const html = readSafe(join(dist, post.path, 'index.html')) || '';
  const area = html.match(/<aside id="pathology-guide-backlinks"[^>]*>([\s\S]*?)<\/aside>/);
  const expected = expectedGuideBacklinks.get(post.number) || new Set();
  if (!expected.size) return !area;
  if (!area) return false;
  const actual = Array.from(area[1].matchAll(/href="([^"]+)"/g), match => match[1]);
  return actual.length === expected.size && new Set(actual).size === expected.size &&
    actual.every(href => expected.has(href));
}));

// Check for BlogPosting JSON-LD in at least one blog post page
const blogIndexHtml = readSafe(join(dist, 'blog', 'index.html'));
if (blogIndexHtml) {
  // Blog list page or individual post pages may have BlogPosting
  // Check if any blog subdirectory has BlogPosting
  check('Blog index.html exists and has content', blogIndexHtml.length > 200);
}

// Check canonical tag and static content in dist/index.html
const distIndex = readSafe(join(dist, 'index.html'));
if (distIndex) {
  check('Canonical tag in index.html', distIndex.includes('rel="canonical"'));
  check('Static content contains Name', distIndex.includes('Prof. Dr. İbrahim Metin Çiriş'));
  check('Static content contains Title', distIndex.includes('Tıbbi Patoloji Uzmanı'));
  check('Static content contains /patoloji-sozlugu/', distIndex.includes('/patoloji-sozlugu/'));
  check('Static content contains /ngs/', distIndex.includes('/ngs/'));
  check('Static content contains /blog/', distIndex.includes('/blog/'));
  check('Static content contains /universite/', distIndex.includes('/universite/'));
  check('Static content contains lecture notes link (/donem-3/)', distIndex.includes('/donem-3/'));
}

// --- Summary ---
console.log(`\n📊 Results: ${passes} passed, ${failures} failed\n`);

if (failures > 0) {
  process.exit(1);
}
