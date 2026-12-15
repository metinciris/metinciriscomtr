import { describe, expect, it } from 'vitest';
import { selectBlogRecommendations } from './blogRecommendations';

const base = Array.from({ length: 27 }, (_, i) => ({
  number: i + 1, title: `Yazı ${i + 1}`, excerpt: '', path: `/blog/yazi-${i + 1}/`,
  labels: ['Blog', 'Tanısal Yaklaşım'],
}));
const start = Date.parse('2026-12-14T00:00:00+03:00');

describe('Önerilen Yazılar', () => {
  it('rotates weekly without repeating the visible front page', () => {
    expect(selectBlogRecommendations(base, start).map(post => post.number)).toEqual([10, 11, 12]);
    expect(selectBlogRecommendations(base, start + 7 * 86400000).map(post => post.number)).toEqual([13, 14, 15]);
  });
  it('prioritizes editorial labels without adding duplicates', () => {
    const posts = base.map(post => post.number === 10 ? { ...post, labels: [...post.labels, 'Önerilen'] } : post);
    const pick = selectBlogRecommendations(posts, start);
    expect(pick.map(post => post.number)).toEqual([10, 11, 12]);
    expect(selectBlogRecommendations(base.slice(0, 2), start)).toHaveLength(2);
  });
});
