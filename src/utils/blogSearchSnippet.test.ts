import { describe, expect, it } from 'vitest';
import { blogSearchSnippet } from './blogSearchSnippet';

describe('blog search sentence', () => {
  it('uses the matching sentence instead of the opening and preserves the original writing', () => {
    const parts = blogSearchSnippet('Giriş burada. Şeffaf hücreli alanlar izlendi. Son cümle.', 'seffaf hucreli');
    expect(parts?.map(x => x.text).join('')).toBe('Şeffaf hücreli alanlar izlendi.');
    expect(blogSearchSnippet('İmmünohistokimya: MUC4 ve sınırları\nGüçlü MUC4 boyanması sıktır.', 'muc4')?.map(p => p.text).join('')).toBe('Güçlü MUC4 boyanması sıktır.');
    expect(blogSearchSnippet('İHK ve moleküler yaklaşım\nMUC4 çoğu olguda pozitiftir.', 'muc4')?.[0].text).toBe('MUC4');
    expect(parts?.filter(x => x.match).map(x => x.text)).toEqual(['Şeffaf', 'hücreli']);
  });
  it('does not confuse numbered biomarkers and keeps all display content plain text', () => {
    expect(blogSearchSnippet('MUC40 pozitif. MUC4 pozitif.', 'muc4')?.map(p => p.text).join('')).toBe('MUC4 pozitif.');
    expect(blogSearchSnippet('<script>MUC4</script> ile boyanma.', 'muc4')?.map(p => p.text).join('')).toBe('<script>MUC4</script> ile boyanma.');
    expect(blogSearchSnippet('Eşleşme yok.', 'MUC4')).toBeNull();
  });
  it('centers very long context around the actual match', () => {
    const parts = blogSearchSnippet('Morfolojik değerlendirme '.repeat(22) + 'MUC4 pozitifliği mevcut.', 'MUC4');
    expect(parts?.[0].text).toBe('…');
    expect(parts?.some(p => p.match && p.text === 'MUC4')).toBe(true);
    expect(parts?.map(p => p.text).join('').length).toBeLessThan(265);
  });
});
