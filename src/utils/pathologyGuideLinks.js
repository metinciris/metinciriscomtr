import { foldBlogSearch } from './blogSearchTerms.js';

// Only published posts are accepted by the builder. Explicit issue IDs remain valid
// when titles change. Automatic matches are conservative, title-only and never
// bulk-import a numbered series or the daily multi-topic radar.
function isPathologyRadar(post) {
  return /\bpatoloji radar(?:i|lari)\b/.test(foldBlogSearch(post.title))
    || (post.labels || []).some(label => /^(?:patoloji radar(?:i|lari))$/.test(foldBlogSearch(label)));
}

export function buildGuideGroups(section, posts) {
  // The reading guide contains topic articles only, never daily radar digests.
  // Filter before curated IDs, editorial labels and automatic matching alike.
  posts = posts.filter(post => !isPathologyRadar(post));
  const assigned = new Set();
  const byNumber = new Map(posts.map(post => [post.number, post]));
  const groups = section.topics.map(topic => ({ id: topic.id, articles: [] }));
  const add = (group, post) => {
    if (!post?.path?.startsWith('/blog/') || assigned.has(post.number)) return;
    assigned.add(post.number);
    group.articles.push({ number: post.number, title: post.title, path: post.path });
  };

  section.topics.forEach((topic, i) => {
    for (const number of topic.issueNumbers || []) add(groups[i], byNumber.get(number));
  });

  // Optional editorial label for a tumor whose title contains no organ name.
  // Example: Rehber: bas-boyun/tukuruk-bezleri
  for (const post of posts) {
    if (assigned.has(post.number)) continue;
    const labels = post.labels || [];
    const index = section.topics.findIndex(topic =>
      labels.some(label => label.toLowerCase().trim() === `rehber: ${section.id}/${topic.id}`));
    if (index >= 0) add(groups[index], post);
  }

  const rules = section.topics.map(topic => ({
    include: topic.match ? new RegExp(topic.match, 'i') : null,
    exclude: topic.exclude ? new RegExp(topic.exclude, 'i') : null,
  }));
  for (const post of posts) {
    if (assigned.has(post.number) || /^\s*\d{1,3}(?:\.\s|\s*[-–—]\s)/.test(post.title)) continue;
    const title = foldBlogSearch(post.title);
    const index = rules.findIndex(rule => rule.include?.test(title) && !rule.exclude?.test(title));
    if (index >= 0) add(groups[index], post);
  }

  // Alphabetical reading within a topic rather than WHO order or issue order.
  for (const group of groups) group.articles.sort((a, b) => a.title.localeCompare(b.title, 'tr'));
  return groups;
}
