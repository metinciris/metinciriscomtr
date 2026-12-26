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
        expect(searchGlossary(TERMS, 'lenf nodu')[0]?.word).toBe('Lenf nodu (Lenf düğümü)');
        expect(searchGlossary(TERMS, '', 'Ek test').every(t => t.category === 'Ek test')).toBe(true);
        expect(searchGlossary(TERMS, 'ki67', 'Tümör')).toEqual([]);
    });
    it('shows negations verbatim, does not infer the presence of disease or a normal result', () => {
        const report = 'Malignite izlenmedi. Cerrahi sınırlar negatif. Lenf nodlarında metastaz saptanmadı. Ki‑67 %12; HER-2 negatif; ER pozitif; PR negatif.';
        const result = matched(report);
        for (const word of ['Malign', 'Cerrahi sınır', 'Negatif', 'Metastaz', 'Ki-67', 'HER2', 'Östrojen reseptörü (ER)', 'Progesteron reseptörü (PR)', 'Lenf nodu (Lenf düğümü)']) expect(result.map(m => m.term.word)).toContain(word);
        const malignant = result.find(x => x.term.word === 'Malign')!;
        expect(malignant.excerpts[0].matched).toBe('Malignite');
        expect(malignant.excerpts[0].after).toContain('izlenmedi');
        expect(result.find(x => x.term.word === 'Metastaz')!.excerpts[0].after).toContain('saptanmadı');
        expect(Object.keys(malignant).sort()).toEqual(['excerpts','term']);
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
