import { describe, expect, it } from 'vitest';
import { foldBlogSearch, blogTitleAliases } from './blogSearchTerms.js';

describe('Turkish blog search', () => {
  it('keeps Turkish spellings and ASCII variants equivalent', () => {
    expect(foldBlogSearch(' ŞEFFAF HÜCRELİ tümör / IŞIK ')).toBe('seffaf hucreli tumor isik');
    expect(foldBlogSearch('Düşük dereceli fibromiksoid sarkom')).toBe('dusuk dereceli fibromiksoid sarkom');
  });

  it('adds search aliases at title boundaries only', () => {
    expect(blogTitleAliases('121. Low-grade fibromyxoid sarcoma')).toContain('dusuk dereceli fibromiksoid sarkom');
    expect(blogTitleAliases('Düşük dereceli fibromiksoid sarkom')).toContain('lgfms');
    expect(blogTitleAliases('SEFALİK')).not.toMatch(/\bsef\b/);
  });
});
