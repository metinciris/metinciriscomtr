import { describe, expect, it } from 'vitest';
import { GUIDE_SECTIONS, guideUrl, findGuideSection } from '../data/pathologyGuide';
import { buildGuideGroups, buildGuideIndex } from './pathologyGuideLinks.js';
import { GUIDE_PRIMARY_READINGS } from '../data/pathologyGuidePins.js';

const post = (number: number, title: string, labels = ['Blog']) => ({ number, title, labels, path: '/blog/yazi-' + number + '/' });
const guide = (id: string) => GUIDE_SECTIONS.find(item => item.id === id)!;

describe('pathology guide linking', () => {
  it('preserves illustrated areas, adds CNS card and separates seven general reading areas', () => {
    expect(GUIDE_SECTIONS).toHaveLength(20);
    expect(GUIDE_SECTIONS.filter(item => item.card)).toHaveLength(13);
    expect(new Set(GUIDE_SECTIONS.map(item => item.id)).size).toBe(20);
    expect(findGuideSection(guideUrl('endokrin'))?.id).toBe('endokrin');
    expect(findGuideSection('/baktigim-biyopsiler/endokrin')?.id).toBe('endokrin');
    expect(findGuideSection('/baktigim-biyopsiler/unknown/')).toBeUndefined();
    expect(findGuideSection('/baktigim-biyopsiler/')).toBeUndefined();
    expect(guide('santral-sinir-sistemi').card?.image).toBe('/img/santral-sinir-sistemi.avif');
    expect(GUIDE_SECTIONS.filter(item => item.other)).toHaveLength(7);
    expect(GUIDE_SECTIONS.filter(item => item.other).every(item => !item.card)).toBe(true);
    expect(findGuideSection(guideUrl('meme'))?.other).toBe(true);
  });
  it('uses current titles and canonical paths for curated issues, skips unpublished ones', () => {
    const posts = [{ ...post(1196, 'Yeni başlık'), path: '/blog/kalici-papiller-tiroid-1196/' }];
    const groups = buildGuideGroups(guide('endokrin'), posts);
    expect(groups[0].articles).toEqual([{ number: 1196, title: 'Yeni başlık', path: posts[0].path, primaryRank: 1 }]);
    expect(groups.flatMap(g => g.articles)).toHaveLength(1);
  });
  it('keeps published primary readings in fixed issue-ID order despite title edits and new articles', () => {
    const posts = [
      post(439, 'A – yeni başlık'), post(17, 'Z – yeni başlık'),
      post(900920, 'AAAA Tiroid İİAB'), post(900921, 'BBBB Tiroid İİAB'),
    ];
    const group = () => buildGuideGroups(guide('sitopatoloji'), posts).find(g => g.id === 'tiroid-iiab')!;
    expect(group().articles.map(a => a.number)).toEqual([17, 439, 900920, 900921]);
    expect(group().articles.map(a => a.primaryRank)).toEqual([1, 2, undefined, undefined]);
    posts.unshift(post(900919, '000 Tiroid İİAB'));
    expect(group().articles.slice(0, 2).map(a => a.number)).toEqual([17, 439]);
    expect(buildGuideIndex(GUIDE_SECTIONS, [posts[1]], guideUrl).backlinksByNumber.get(439))
      .toContainEqual(expect.objectContaining({ href: '/baktigim-biyopsiler/sitopatoloji/#tiroid-iiab' }));
  });
  it('skips unavailable, radar and invalid paths even if pinned, without duplicating a link', () => {
    const group = buildGuideGroups(guide('sitopatoloji'), [
      post(17, 'Patoloji Radarı – Tiroid İİAB'),
      { ...post(439, 'Tiroid İİAB'), path: '/not-published/' },
      post(900922, 'Tiroid İİAB'), post(900922, 'Tiroid İİAB'),
    ]).find(g => g.id === 'tiroid-iiab')!;
    expect(group.articles.map(a => a.number)).toEqual([900922]);
    expect(group.articles[0]).not.toHaveProperty('primaryRank');
  });
  it('uses only existing topic keys and unique positive IDs in the editorial order', () => {
    const keys = new Set(GUIDE_SECTIONS.flatMap(s => s.topics.map(t => s.id + '/' + t.id)));
    for (const [key, ids] of Object.entries(GUIDE_PRIMARY_READINGS as Record<string, number[]>)) {
      expect(keys.has(key)).toBe(true);
      expect(ids.length).toBeGreaterThan(0);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids.every(id => Number.isInteger(id) && id > 0)).toBe(true);
    }
    for (const s of GUIDE_SECTIONS) {
      const all = s.topics.flatMap(t => GUIDE_PRIMARY_READINGS[`${s.id}/${t.id}` as keyof typeof GUIDE_PRIMARY_READINGS] ?? []);
      expect(new Set(all).size).toBe(all.length);
    }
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
  it('automatically organizes new general topic posts and excludes misleading organ matches', () => {
    const posts = [
      post(910001, 'Meme invaziv lobüler karsinomu'),
      post(910002, 'Endometrium karsinomu'),
      post(910003, 'Tunika Vajinalis Mezotelyoması'),
      post(910004, 'Kolorektal adenokarsinom'),
      post(910005, 'Akciğer adenokarsinomu'),
      post(910006, 'Spitz tümörü'),
      post(910007, 'Foliküler lenfoma'),
      post(910008, 'Dev hücreli arterit'),
      post(910009, 'Meme dışı solid tümörlerde HER2'),
      post(910010, 'Nadir neoplazi', ['Blog', 'Rehber: jinekopatoloji/over-tuba']),
      post(910011, 'Patoloji Radarı – Meme karsinomu', ['Blog', 'Patoloji Radarı']),
    ];
    const ids = (section: string) => buildGuideGroups(guide(section), posts).flatMap(g => g.articles.map(p => p.number)).sort();
    expect(ids('meme')).toEqual([910001]);
    expect(ids('jinekopatoloji')).toEqual([910002,910010]);
    expect(ids('gastrointestinal')).toEqual([910004]);
    expect(ids('torasik')).toEqual([910005]);
    expect(ids('dermatopatoloji')).toEqual([910006]);
    expect(ids('hematopatoloji')).toEqual([910007]);
    expect(ids('kardiyovaskuler')).toEqual([910008]);
  });
  it('automatically links stand-alone immunohistochemistry marker articles', () => {
    const titles = ['PAX8', 'PanCK (pansitokeratin)', 'AMACR (P504S)', 'CD30', 'SOX10', 'CDX2', 'SATB2', 'Sinaptofizin', 'GFAP', 'S100'];
    const posts = titles.map((title, i) => post(920001 + i, title + ' pozitifliği ve negatifliği'));
    const index = buildGuideIndex(GUIDE_SECTIONS, posts, guideUrl);
    for (const item of posts) {
      expect(index.backlinksByNumber.get(item.number)).toContainEqual(expect.objectContaining({
        href: '/baktigim-biyopsiler/molekuler/#ihk',
      }));
    }
  });
  it('creates exact reverse links from the same published topic groups', () => {
    const posts = [
      post(1264, 'Tubo-ovaryan yüksek dereceli seröz karsinom'),
      post(1196, 'Papiller tiroid karsinomu'),
      post(910014, 'Organ adı olmayan tümör', ['Blog', 'Rehber: jinekopatoloji/over-tuba']),
      post(910015, 'Patoloji Radarı – Over tümörleri', ['Blog', 'Patoloji Radarı']),
      post(910016, 'Konusuz yazı'),
      { ...post(910017, 'Over karsinomu'), path: '/not-published/' },
    ];
    const { groupsBySection, backlinksByNumber } = buildGuideIndex(GUIDE_SECTIONS, posts, guideUrl);
    const expected = new Map<number, string[]>();
    for (const section of GUIDE_SECTIONS) {
      const groups = groupsBySection.get(section.id);
      expect(groups).toEqual(buildGuideGroups(section, posts));
      for (const group of groups) {
        for (const article of group.articles) {
          const href = guideUrl(section.id) + '#' + group.id;
          expected.set(article.number, [...(expected.get(article.number) || []), href]);
        }
      }
    }
    for (const item of posts) {
      const links = backlinksByNumber.get(item.number) || [];
      expect(links.map(link => link.href)).toEqual(expected.get(item.number) || []);
      // React evaluates only the open article, not every other blog entry.
      expect(buildGuideIndex(GUIDE_SECTIONS, [item], guideUrl).backlinksByNumber.get(item.number) || []).toEqual(links);
    }
    expect(backlinksByNumber.get(1264)).toContainEqual(expect.objectContaining({
      href: '/baktigim-biyopsiler/jinekopatoloji/#over-tuba',
      sectionTitle: 'Jinekopatoloji',
      topicTitle: 'Over ve tuba uterina',
    }));
    expect(backlinksByNumber.get(910014)).toHaveLength(1);
    expect(backlinksByNumber.has(910015)).toBe(false);
    expect(backlinksByNumber.has(910016)).toBe(false);
    expect(backlinksByNumber.has(910017)).toBe(false);
  });
  it('respects explicit future editorial labels and only assigns a post once within a section', () => {
    const groups = buildGuideGroups(guide('bas-boyun'), [
      post(900907, 'Yeni nadir tümör', ['Blog', 'Rehber: bas-boyun/tukuruk-bezleri']),
      post(900908, 'Sinonazal ve tükürük bezi karsinomu'),
    ]);
    expect(groups.flatMap(group => group.articles).map(p => p.number).sort()).toEqual([900907,900908]);
  });
});
