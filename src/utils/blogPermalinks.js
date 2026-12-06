import { historicalBlogSlugs, publishedBlogSlugs } from '../data/blogPermalinks.js';

const issueSlugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*-([1-9][0-9]*)$/;

export function blogIssueNumber(slug) {
  const match = typeof slug === 'string' ? issueSlugPattern.exec(slug) : null;
  const number = match ? Number(match[1]) : NaN;
  return Number.isSafeInteger(number) ? number : null;
}

export function blogPermalinkSlug(issueNumber) {
  return publishedBlogSlugs[issueNumber] || `yazi-${issueNumber}`;
}

export function resolveBlogPost(posts, slug) {
  const issueNumber = blogIssueNumber(slug);
  if (issueNumber === null) return undefined;
  return posts.find((post) => post.number === issueNumber);
}

export function slugifyTitle(title, issueNumber) {
  const base = String(title || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/[ç]/g, 'c')
    .replace(/[ğ]/g, 'g')
    .replace(/[ı]/g, 'i')
    .replace(/[ö]/g, 'o')
    .replace(/[ş]/g, 's')
    .replace(/[ü]/g, 'u')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' ve ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
    .slice(0, 90)
    .replace(/-+$/g, '');

  return `${base || 'blog-yazisi'}-${issueNumber}`;
}

export function blogAliasSlugs(post) {
  return [...new Set([
    `yazi-${post.number}`,
    slugifyTitle(post.title, post.number),
    ...(historicalBlogSlugs[post.number] || []),
  ])].filter((alias) => alias !== post.slug && blogIssueNumber(alias) === post.number);
}
