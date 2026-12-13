import { describe, expect, it } from 'vitest';
import { blogAliasSlugs, blogIssueNumber, blogPermalinkSlug, resolveBlogPost } from './blogPermalinks.js';
import { publishedBlogSlugs, historicalBlogSlugs } from '../data/blogPermalinks.js';

describe('blog permalinks', () => {
  it('keeps published paths independently of the current issue title', () => {
    const slug = blogPermalinkSlug(643);
    expect(slug).toBe('115-solitary-fibrous-tumour-nukleer-stat6-taniyi-destekler-metastaz-riski-ise-morfoloji-ve-643');
    expect(blogAliasSlugs({ slug, number: 643, title: 'Yeni başlık' })).toEqual(expect.arrayContaining([
      'yeni-baslik-643',
      'sft-her-yerde-cikabilir-prostat-ve-sira-disi-yerlesimli-solitary-fibrous-tumor-643',
    ]));
  });

  it('uses the immutable issue number for new publications', () => {
    const slug = blogPermalinkSlug(20_000);
    expect(slug).toBe('yazi-20000');
    expect(blogAliasSlugs({ slug, number: 20_000, title: 'İlk yazı' })).toEqual(['ilk-yazi-20000']);
    expect(blogAliasSlugs({ slug, number: 20_000, title: 'Düzeltilmiş yazı' })).toEqual(['duzeltilmis-yazi-20000']);
  });

  it('recovers a historical spelling for an existing post but rejects unrelated addresses', () => {
    const post = { number: 643, slug: blogPermalinkSlug(643) };
    expect(resolveBlogPost([post], 'eski-baslik-643')).toBe(post);
    for (const path of ['sayfa/643', '../eski-643', 'eski-0643', 'eski-644', 'eski-9007199254740993']) {
      expect(resolveBlogPost([post], path)).toBeUndefined();
    }
  });

  it('publishes the formerly broken long #676 URL as an alias without changing its canonical path', () => {
    const canonical = 'radyoterapi-gormus-meme-derisinde-vaskuler-proliferasyon-atypical-vascular-lesion-mi-postr-676';
    const old = 'radyoterapi-gormus-meme-derisinde-vaskuler-proliferasyon-atypical-vascular-lesion-mi-postradyasyon-angiosarcoma-mi-676';
    expect(blogPermalinkSlug(676)).toBe(canonical);
    expect(blogAliasSlugs({ number: 676, slug: canonical, title: 'Güncel başlık' })).toContain(old);
  });

  it('keeps every migration entry bound to the correct issue', () => {
    for (const [id, slug] of Object.entries(publishedBlogSlugs)) {
      expect(blogIssueNumber(slug)).toBe(Number(id));
    }
    for (const [id, aliases] of Object.entries(historicalBlogSlugs as Record<string, string[]>)) {
      for (const slug of aliases) expect(blogIssueNumber(slug)).toBe(Number(id));
    }
  });
});
