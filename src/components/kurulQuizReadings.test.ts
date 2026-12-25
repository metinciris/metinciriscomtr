import { describe, expect, it } from 'vitest';
import data from '../data/kurulQuizBank.json';
import { getKurulQuizReading } from './kurulQuizReadings';

const expected: Record<string, [string, string]> = {
  'k3-g03': ['028', '1356'],
  'k4-g05': ['035', '1353'],
  'k4-g06': ['017', '1190'],
  'k4-g08': ['018', '1291'],
  'k5-g10': ['044', '1196'],
  'k6-g14': ['050', '850'],
};

describe('curated Dönem 3 readings', () => {
  it('links only the six reviewed case/answer topics via stable article URLs', () => {
    const questions = Object.values(data).flat();
    expect(questions.filter(q => getKurulQuizReading(q.id))).toHaveLength(6);
    for (const q of questions) {
      const reading = getKurulQuizReading(q.id);
      const target = expected[q.id];
      if (!target) { expect(reading).toBeUndefined(); continue; }
      expect('image' in q && q.image?.slideUrl).toBe(`https://patolojipratik.github.io/gallery-${target[0]}/`);
      expect(reading?.path).toBe(`/blog/yazi-${target[1]}/`);
      expect(reading?.title.trim()).not.toBe('');
    }
  });
});
