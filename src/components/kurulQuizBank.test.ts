import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import data from '../data/kurulQuizBank.json';
import { buildQuiz, isAnswerCorrect } from './kurulQuizLogic';
import type { QuizQuestion } from './kurulQuizLogic';

const bank = data as unknown as Record<string, QuizQuestion[]>;
describe('Dönem 3 quiz bank integrity', () => {
  it('has all five sections, unique IDs, explanations and valid choices/pairs', () => {
    expect(Object.keys(bank)).toEqual(['2','3','4','5','6']);
    const ids = new Set<string>();
    for (const [key, questions] of Object.entries(bank)) {
      expect(questions.length).toBeGreaterThanOrEqual(10);
      for (const q of questions) {
        expect(q.id.startsWith('k'+key+'-')).toBe(true);
        expect(ids.has(q.id)).toBe(false);
        ids.add(q.id);
        expect(q.prompt.trim().length).toBeGreaterThan(0);
        expect(q.explanation.trim().length).toBeGreaterThan(0);
        if (q.type === 'mcq' && q.image) {
          expect(q.image.src).toMatch(/^\/kurul-gorsel\/\d{3}-[a-z0-9-]+\.webp$/);
          expect(q.image.alt.trim().length).toBeGreaterThan(0);
          const galleryId = q.image.src.match(/\/kurul-gorsel\/(\d{3})-/)?.[1];
          expect(q.image.slideUrl).toBe('https://patolojipratik.github.io/gallery-'+galleryId+'/');
          expect(existsSync('public'+q.image.src)).toBe(true);
        }
        if (q.type === 'matching') {
          expect(q.pairs.length).toBeGreaterThanOrEqual(3);
          expect(new Set(q.pairs.map(p => p.left)).size).toBe(q.pairs.length);
          expect(new Set(q.pairs.map(p => p.right)).size).toBe(q.pairs.length);
          expect(isAnswerCorrect(q,{kind:'matching',byLeft:Object.fromEntries(q.pairs.map((p,i)=>[i,p.right]))})).toBe(true);
        } else {
          expect(q.options.length).toBe(q.type === 'mcq' ? 5 : 2);
          expect(new Set(q.options.map(p => p.id)).size).toBe(q.options.length);
          expect(new Set(q.options.map(p => p.text)).size).toBe(q.options.length);
          expect(q.options.some(p => p.id === q.correct)).toBe(true);
          expect(isAnswerCorrect(q,{kind:'choice',id:q.correct})).toBe(true);
        }
      }
    }
  });
  it('each full 10-question round guarantees all three kinds and no duplication', () => {
    for (const questions of Object.values(bank)) {
      for (const rng of [() => 0,() => 0.999,Math.random]) {
        const round = buildQuiz(questions,10,rng);
        expect(round).toHaveLength(10);
        expect(new Set(round.map(x=>x.question.id)).size).toBe(10);
        expect(new Set(round.map(x=>x.question.type))).toEqual(new Set(['mcq','tf','matching']));
        if (questions.some(q=>q.type==='mcq' && !!q.image)) expect(round.some(q=>q.question.type==='mcq' && !!q.question.image)).toBe(true);
      }
    }
  });
});
