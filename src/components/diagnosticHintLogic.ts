import { shuffle } from './kurulQuizLogic';
import data from '../data/diagnosticHints.json';

export type HintChoice = 'a' | 'b';
export type DiagnosticHint = {
  id: string; board: string; prompt: string; a: string; b: string;
  correct: HintChoice; aNote: string; bNote: string; key: string;
};
export const HINT_BOARDS = ['2', '3', '4', '5', '6'] as const;
export const diagnosticHints = data as DiagnosticHint[];

export function buildHintRound(board: string, previousFirst?: string, rng = Math.random) {
  const pool = board === 'all'
    ? shuffle(HINT_BOARDS.map(k => shuffle(diagnosticHints.filter(h => h.board === k), rng)[0]), rng)
    : shuffle(diagnosticHints.filter(h => h.board === board), rng).slice(0, 5);
  if (pool.length > 1 && pool[0].id === previousFirst) [pool[0], pool[1]] = [pool[1], pool[0]];
  return pool.map(hint => ({hint, choices: shuffle<HintChoice>(['a', 'b'], rng)}));
}
