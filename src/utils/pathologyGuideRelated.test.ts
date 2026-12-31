import { describe, expect, it } from 'vitest';
import { GUIDE_SECTIONS, guideUrl } from '../data/pathologyGuide';
import { GUIDE_RELATED_TOPICS, relatedGuideTopics } from './pathologyGuideRelated.js';

describe('related pathology guide topics', () => {
  it('covers current topics with short, valid, non-duplicate reading paths', () => {
    const ids = new Set(GUIDE_SECTIONS.flatMap(s => s.topics.map(t => s.id + '/' + t.id)));
    const configured = GUIDE_RELATED_TOPICS as Record<string, string[]>;
    expect(new Set(Object.keys(configured))).toEqual(ids);
    for (const [source, targets] of Object.entries(configured)) {
      expect(targets.length).toBeGreaterThan(0);
      expect(targets.length).toBeLessThanOrEqual(3);
      expect(new Set(targets).size).toBe(targets.length);
      expect(targets).not.toContain(source);
      for (const target of targets) expect(ids.has(target)).toBe(true);
      const [sectionId, topicId] = source.split('/');
      const resolved = relatedGuideTopics(GUIDE_SECTIONS, sectionId, topicId, guideUrl);
      expect(resolved.map(link => link.href)).toEqual(targets.map(key => {
        const [s, t] = key.split('/');
        return guideUrl(s) + '#' + t;
      }));
      for (const link of resolved) {
        expect(link.topicTitle).toBeTruthy();
        expect(link.sectionTitle).toBeTruthy();
      }
    }
  });

  it('links thyroid to biopsy cytology and molecular tests, and Bethesda back to thyroid', () => {
    const thyroid = relatedGuideTopics(GUIDE_SECTIONS, 'endokrin', 'tiroid', guideUrl);
    expect(thyroid.map(link => link.href)).toEqual([
      '/baktigim-biyopsiler/sitopatoloji/#tiroid-iiab',
      '/baktigim-biyopsiler/molekuler/#ihk',
      '/baktigim-biyopsiler/molekuler/#molekuler-yontemler',
    ]);
    const bethesda = relatedGuideTopics(GUIDE_SECTIONS, 'sitopatoloji', 'tiroid-iiab', guideUrl);
    expect(bethesda[0].href).toBe('/baktigim-biyopsiler/endokrin/#tiroid');
  });

  it('omits missing destinations but keeps the stable keys through title changes', () => {
    const changed = GUIDE_SECTIONS.filter(s => s.id !== 'molekuler').map(s => ({
      ...s,
      topics: s.topics.map(t => t.id === 'tiroid-iiab' ? { ...t, title: 'Yeni başlık' } : t),
    }));
    expect(relatedGuideTopics(changed, 'endokrin', 'tiroid', guideUrl)).toEqual([
      { href: '/baktigim-biyopsiler/sitopatoloji/#tiroid-iiab', sectionTitle: 'Sitopatoloji', topicTitle: 'Yeni başlık' },
    ]);
    expect(relatedGuideTopics(changed, 'endokrin', 'unknown', guideUrl)).toEqual([]);
  });
});
