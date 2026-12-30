import { describe, expect, it } from 'vitest';
import { TERMS, FAQS } from './patolojiSozluguData';
import { searchGlossary, matchGlossaryReport, normalizeGlossaryText } from './patolojiSozluguLogic';

const matched = (text: string) => matchGlossaryReport(TERMS, text);
const names = (text: string) => matched(text).map(x => x.term.word);
describe('Patoloji Sözlüğü', () => {
    it('retains original names, adds 31 entries, and has 7 patient FAQs', () => {
        expect(TERMS).toHaveLength(60);
        expect(new Set(TERMS.map(t => t.word)).size).toBe(60);
        expect(TERMS.map(t => t.word)).toContain('Nükleer Derece (Grade)');
        expect(TERMS.map(t => t.word)).toContain('Diferansiasyon');
        expect(FAQS).toHaveLength(7);
        for (const t of TERMS) {
            expect(t.definition.length).toBeGreaterThan(20);
            expect(searchGlossary(TERMS, t.word)[0]?.word).toBe(t.word);
        }
    });
    it('normalizes Turkish letters, hyphens, acronym variations and aliases', () => {
        expect(normalizeGlossaryText('İMMÜNOHİSTOKİMYA')).toBe('immunohistokimya');
        expect(searchGlossary(TERMS, 'cerrahi sinir')[0]?.word).toBe('Cerrahi sınır');
        expect(searchGlossary(TERMS, 'ki67')[0]?.word).toBe('Ki-67');
        expect(searchGlossary(TERMS, 'HER‑2')[0]?.word).toBe('HER2');
        expect(searchGlossary(TERMS, 'IHK')[0]?.word).toBe('İmmünohistokimya (İHK)');
        expect(searchGlossary(TERMS, 'diferansiyasyon')[0]?.word).toBe('Diferansiasyon');
        expect(searchGlossary(TERMS, 'lenf nodu')[0]?.word).toBe('Lenf nodu');
        expect(searchGlossary(TERMS, 'lenf düğümü')[0]?.word).toBe('Lenf nodu');
        expect(searchGlossary(TERMS, '', 'Ek test').every(t => t.category === 'Ek test')).toBe(true);
        expect(searchGlossary(TERMS, 'ki67', 'Tümör')).toEqual([]);
    });
    it('shows negations verbatim, does not infer the presence of disease or a normal result', () => {
        const report = 'Malignite izlenmedi. Cerrahi sınırlar negatif. Lenf nodlarında metastaz saptanmadı. Ki‑67 %12; HER-2 negatif; ER pozitif; PR negatif.';
        const result = matched(report);
        for (const word of ['Malign', 'Cerrahi sınır', 'Negatif', 'Metastaz', 'Ki-67', 'HER2', 'Östrojen reseptörü (ER)', 'Progesteron reseptörü (PR)', 'Lenf nodu']) expect(result.map(m => m.term.word)).toContain(word);
        const malignant = result.find(x => x.term.word === 'Malign')!;
        expect(malignant.excerpts[0].matched).toBe('Malignite');
        expect(malignant.excerpts[0].after).toContain('izlenmedi');
        expect(result.find(x => x.term.word === 'Metastaz')!.excerpts[0].after).toContain('saptanmadı');
        expect(Object.keys(malignant).sort()).toEqual(['excerpts','term']);
    });
    it('never clips a long negated finding at the old character limit', () => {
        const text = 'Malignite lehine yorumlanabilecek tanısal özellikte atipik hücre topluluğu saptanmadı.';
        const { before, matched: middle, after } = matched(text).find(x => x.term.word === 'Malign')!.excerpts[0];
        expect(before + middle + after).toBe(text);
        expect(middle).toBe('Malignite');
        expect(after).toContain('saptanmadı.');
    });
    it('preserves full report paragraphs, abbreviations, decimals and wrapped lines', () => {
        const paragraph = 'Dr. ile görüşüldü. 1.5 mm çaplı alanda malignite lehine bulgu\r\nizlenmedi; inflamasyon mevcuttur.';
        const report = 'MAKROSKOPİ\r\n\r\n' + paragraph + '\r\n \r\nTANI: Ek inceleme.';
        const excerpts = matched(report).find(x => x.term.word === 'Malign')!.excerpts;
        expect(excerpts[0].before + excerpts[0].matched + excerpts[0].after).toBe(paragraph);
        expect(excerpts[0].after).toContain('izlenmedi; inflamasyon mevcuttur.');
        expect(excerpts[0].before).toContain('1.5 mm');
    });
    it('retains both positive and negative clauses without guessing their meaning', () => {
        const text = '- Cerrahi sınır: negatif\n- Diğer örnekte tümör pozitif; incelenen lenf nodlarında metastaz saptanmadı.';
        for (const word of ['Negatif', 'Pozitif', 'Metastaz']) {
            const excerpt = matched(text).find(x => x.term.word === word)!.excerpts[0];
            expect(excerpt.before + excerpt.matched + excerpt.after).toBe(text);
        }
    });
    it('keeps very long paragraphs available without ellipses or omitted findings', () => {
        const text = 'Malignite ' + 'sentetik bağlam '.repeat(1500) + 'saptanmadı.';
        const ex = matched(text).find(x => x.term.word === 'Malign')!.excerpts[0];
        expect(ex.before + ex.matched + ex.after).toBe(text);
        expect(ex.after.endsWith('saptanmadı.')).toBe(true);
    });
    it('does not match inside unrelated words or terms for in situ testing', () => {
        expect(names('Primer yerleşim; periferik örnek. Kistik olmayan histoloji.')).not.toContain('Östrojen reseptörü (ER)');
        expect(names('Primer yerleşim; periferik örnek.')).not.toContain('Progesteron reseptörü (PR)');
        expect(names('Adenokarsinom tanısı.')).not.toContain('Karsinom');
        expect(names('İn situ hibridizasyon yöntemi ile FISH yapıldı.')).toContain('İn situ hibridizasyon (FISH / ISH)');
        expect(names('İn situ hibridizasyon yöntemi ile FISH yapıldı.')).not.toContain('İn situ');
        expect(names('Duktal karsinom in situ.')).toContain('İn situ');
        expect(names('displaziform hiperplazimsi')).not.toContain('Displazi');
    });
    it('finds inflections, placeholders and multiple contexts only once per term', () => {
        expect(names('Tümörün mitozları ve invazyonu değerlendirildi.')).toEqual(expect.arrayContaining(['Tümör','Mitoz','İnvazyon']));
        const r = matched('Malignite şüphesi. Malignite saptanmadı. Malignite açısından ek inceleme. Malignite sözcüğü.');
        expect(r.filter(x => x.term.word === 'Malign')).toHaveLength(1);
        expect(r.find(x => x.term.word === 'Malign')!.excerpts).toHaveLength(3);
        expect(matched('')).toEqual([]);
        expect(matched('örnekxyz')).toEqual([]);
    });
});
