import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import data from '../data/kurulQuizBank.json';
import practice from '../data/visualPracticeBank.json';
import { getKurulQuizReading } from './kurulQuizReadings';
import { buildVisualPractice, isAnswerCorrect } from './kurulQuizLogic';
import type { QuizQuestion } from './kurulQuizLogic';
const bank = [...Object.values(data).flat(), ...practice] as unknown as QuizQuestion[];
const optionalReadings: Record<string,string> = { 'pratik-d01':'1357','pratik-d02':'1359','pratik-d07':'1355','pratik-d09':'1363','pratik-d11':'1364','pratik-d12':'1114' };
describe('Sanal pratik sınavı', () => {
  it('has 26 unique microscopy questions; 12 are reviewed SDÜ practice-image fields', () => {
    const visual = bank.filter(q => q.type==='mcq' && q.image);
    expect(visual).toHaveLength(26);
    expect(new Set(visual.map(q=>q.id)).size).toBe(26);
    expect(practice).toHaveLength(12);
    for (const q of practice) {
      expect(q.id).toMatch(/^pratik-d\d{2}$/);
      expect(q.image.src).toMatch(/^\/pratik-gorsel\/pratik-\d{2}\.webp$/);
      expect(existsSync('public'+q.image.src)).toBe(true);
      expect(q.image.sourceLabel).toBe('SDÜ Tıbbi Patoloji pratik ders arşivi');
      expect(q.options).toHaveLength(5); expect(new Set(q.options.map(o=>o.text)).size).toBe(5);
      expect(isAnswerCorrect(q as QuizQuestion,{kind:'choice',id:q.correct})).toBe(true);
      expect(getKurulQuizReading(q.id)?.path).toBe(optionalReadings[q.id]?`/blog/yazi-${optionalReadings[q.id]}/`:undefined);
    }
  });
  it('draws 10 distinct images, changes the first case even with the same RNG, preserves choice correctness', () => {
    for (const rng of [()=>0,()=>0.999,Math.random]) {
      const initial=buildVisualPractice(bank,undefined,rng);
      const second=buildVisualPractice(bank,initial[0].question.id,rng);
      for(const round of [initial,second]){
        expect(round).toHaveLength(10);
        expect(new Set(round.map(q=>q.question.id)).size).toBe(10);
        for(const q of round){expect(q.question.type==='mcq' && q.question.image).toBeTruthy();expect(q.choices).toHaveLength(5);}
      }
      expect(second[0].question.id).not.toBe(initial[0].question.id);
    }
    expect(buildVisualPractice(bank.filter(q=>q.type!=='mcq'))).toEqual([]);
  });
});
