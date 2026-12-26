import { describe, expect, it } from 'vitest';
import { buildHintRound, diagnosticHints, HINT_BOARDS } from './diagnosticHintLogic';
import original from '../data/kurulQuizBank.json';
import practice from '../data/visualPracticeBank.json';

describe('Tanısal İpucu', () => {
  it('has 25 unique, independent text-only cards, five in each board', () => {
    expect(diagnosticHints).toHaveLength(25);
    const others = new Set([...Object.values(original).flat(), ...practice].map(q => q.id));
    expect(new Set(diagnosticHints.map(h => h.id)).size).toBe(25);
    for (const board of HINT_BOARDS) expect(diagnosticHints.filter(h => h.board === board)).toHaveLength(5);
    for (const h of diagnosticHints) {
      expect(others.has(h.id)).toBe(false);
      expect(['a', 'b']).toContain(h.correct);
      expect(h.a).not.toBe(h.b);
      for (const field of [h.prompt,h.a,h.b,h.aNote,h.bNote,h.key]) expect(field.trim().length).toBeGreaterThan(2);
      expect(h).not.toHaveProperty('image');
    }
  });
  it('draws one card from each board, shuffles options and avoids repeat first when possible', () => {
    for (const rng of [() => 0, () => .999, Math.random]) {
      const first = buildHintRound('all', undefined, rng);
      const second = buildHintRound('all', first[0].hint.id, rng);
      for (const round of [first,second]) {
        expect(round).toHaveLength(5);
        expect(new Set(round.map(c => c.hint.board))).toEqual(new Set(HINT_BOARDS));
        expect(new Set(round.map(c => c.hint.id)).size).toBe(5);
        for (const c of round) expect(c.choices.slice().sort()).toEqual(['a', 'b']);
      }
      expect(first[0].hint.id).not.toBe(second[0].hint.id);
    }
  });
  it('supports every board without duplicates and safely rejects unknown board', () => {
    for (const board of HINT_BOARDS) {
      const round = buildHintRound(board);
      expect(round).toHaveLength(5);
      expect(new Set(round.map(c => c.hint.id)).size).toBe(5);
      expect(round.every(c => c.hint.board === board)).toBe(true);
    }
    expect(buildHintRound('unknown')).toEqual([]);
  });
});
