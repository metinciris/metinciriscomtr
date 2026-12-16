import { describe, expect, it } from 'vitest';
import tour from './cases.json';
import readings from './readings.json';

describe('Galeri ileri okuma bağlantıları', () => {
  it('provides one deliberately mapped blog article for all 25 cases', () => {
    expect(Object.keys(readings).sort()).toEqual(tour.cases.map(c => c.id).sort());
    expect(new Set(Object.values(readings).map(x => x.path)).size).toBe(25);
    for (const article of Object.values(readings)) {
      expect(article.title.trim()).not.toBe('');
      expect(article.path).toMatch(/^\/blog\/[a-z0-9-]+\/$/);
    }
  });
  it('links the gallbladder teaching point to the article on stromal invasion', () => {
    expect(readings['018'].path).toBe('/blog/yazi-1291/');
  });
});
