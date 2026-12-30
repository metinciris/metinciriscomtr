import { describe, expect, it } from 'vitest';
import { GUIDE_SECTIONS, guideUrl, findGuideSection } from '../data/pathologyGuide';
import { buildGuideGroups } from './pathologyGuideLinks.js';

const post = (number: number, title: string, labels = ['Blog']) => ({ number, title, labels, path: '/blog/yazi-' + number + '/' });
const guide = (id: string) => GUIDE_SECTIONS.find(item => item.id === id)!;

describe('pathology guide linking', () => {
  it('preserves twelve cards and also routes the existing CNS interest', () => {
    expect(GUIDE_SECTIONS).toHaveLength(13);
    expect(GUIDE_SECTIONS.filter(item => item.card)).toHaveLength(12);
    expect(new Set(GUIDE_SECTIONS.map(item => item.id)).size).toBe(13);
    expect(findGuideSection(guideUrl('endokrin'))?.id).toBe('endokrin');
    expect(findGuideSection('/baktigim-biyopsiler/endokrin')?.id).toBe('endokrin');
    expect(findGuideSection('/baktigim-biyopsiler/unknown/')).toBeUndefined();
    expect(findGuideSection('/baktigim-biyopsiler/')).toBeUndefined();
  });
  it('uses current titles and canonical paths for curated issues, skips unpublished ones', () => {
    const posts = [{ ...post(1196, 'Yeni başlık'), path: '/blog/kalici-papiller-tiroid-1196/' }];
    const groups = buildGuideGroups(guide('endokrin'), posts);
    expect(groups[0].articles).toEqual([{ number: 1196, title: 'Yeni başlık', path: posts[0].path }]);
    expect(groups.flatMap(g => g.articles)).toHaveLength(1);
  });
  it('automatically links relevant new titles without selecting misleading organ names', () => {
    const posts = [post(900901, 'Papiller Tiroid Karsinomu'), post(900902, 'Paratiroid Adenomu: Tiroid Nodülü Ayırıcı Tanısı'), post(900903, 'Tiroid Benzeri Folliküler Renal Hücreli Karsinom')];
    const endo = buildGuideGroups(guide('endokrin'), posts);
    const urinary = buildGuideGroups(guide('uriner'), posts);
    expect(endo[0].articles.map(p => p.number)).toEqual([900901]);
    expect(endo[1].articles.map(p => p.number)).toEqual([900902]);
    expect(urinary.find(g => g.id === 'bobrek-tumorleri')!.articles.map(p => p.number)).toEqual([900903]);
  });
  it('does not automatically publish a WHO numbered series index or multi-topic radar', () => {
    const result = buildGuideGroups(guide('kemik-yumusak-doku'), [
      post(900904, '124. Osteosarkom'), post(900909, '08 — Osteosarkom'), post(900905, 'Patoloji Radarı – Osteosarkom', ['Blog', 'Patoloji Radarı']),
      post(1342, '120. Myxofibrosarcoma'), post(900906, 'Osteosarkom'),
    ]);
    const ids = result.flatMap(group => group.articles.map(p => p.number));
    expect(ids).toEqual([900906, 1342]);
  });
  it('excludes radar digests even when curated, explicitly labeled or unlabeled', () => {
    const groups = buildGuideGroups(guide('endokrin'), [
      post(1196, '30 Aralık 2026 Patoloji Radarı – Papiller Tiroid Karsinomu'),
      post(900910, 'Tiroid Nodülü', ['Blog', 'Patoloji Radarı', 'Rehber: endokrin/tiroid']),
      post(900911, 'Patoloji Radarı: Tiroid Karsinomu'),
      post(900912, 'Tiroid Adenomu'),
      post(900913, 'Patoloji Radarları – Tiroid', ['Blog', 'Rehber: endokrin/tiroid']),
    ]);
    expect(groups.flatMap(group => group.articles.map(p => p.number))).toEqual([900912]);
    expect(guide('sitopatoloji').topics.find(t => t.id === 'tukuruk')?.title).toContain('lenf nodu');
  });
  it('respects explicit future editorial labels and only assigns a post once within a section', () => {
    const groups = buildGuideGroups(guide('bas-boyun'), [
      post(900907, 'Yeni nadir tümör', ['Blog', 'Rehber: bas-boyun/tukuruk-bezleri']),
      post(900908, 'Sinonazal ve tükürük bezi karsinomu'),
    ]);
    expect(groups.flatMap(group => group.articles).map(p => p.number).sort()).toEqual([900907,900908]);
  });
});
