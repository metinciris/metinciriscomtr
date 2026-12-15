interface Recommendable {
  number: number;
  title: string;
  excerpt: string;
  path: string;
  labels: string[];
}

const normalize = (label: string) => label.toLocaleLowerCase('tr-TR').trim();
const hasLabel = (item: Recommendable, label: string) => item.labels.some(value => normalize(value) === label);
const ISTANBUL_MONDAY = Date.parse('2026-12-14T00:00:00+03:00');
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export function selectBlogRecommendations<T extends Recommendable>(posts: readonly T[], now = Date.now()): T[] {
  // Editors (including an authorized AI workflow) can prioritize a post with the GitHub label "Önerilen".
  // The selection remains useful even when no issue carries that optional label.
  const featured = posts.filter(post => hasLabel(post, 'önerilen')).slice(0, 3);
  if (featured.length === 3) return featured;
  const pool = posts.slice(9).filter(post =>
    !hasLabel(post, 'önerilen') && !hasLabel(post, 'patoloji radarı'));
  const evergreen = pool.filter(post => hasLabel(post, 'tanısal yaklaşım') || hasLabel(post, 'tanı tuzakları') || hasLabel(post, 'vaka notları'));
  const candidates = evergreen.length >= 3 ? evergreen : pool;
  const week = Math.floor((now - ISTANBUL_MONDAY) / WEEK_MS);
  const start = candidates.length ? ((week * 3) % candidates.length + candidates.length) % candidates.length : 0;
  const rotation = [...candidates.slice(start), ...candidates.slice(0, start)];
  const seen = new Set(featured.map(post => post.number));
  const chosen = [...featured];
  for (const post of [...rotation, ...posts.slice(9), ...posts]) {
    if (chosen.length >= 3) break;
    if (seen.has(post.number)) continue;
    seen.add(post.number);
    chosen.push(post);
  }
  return chosen;
}
