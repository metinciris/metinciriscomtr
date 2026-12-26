import { describe, expect, it } from 'vitest';
import { parseWrongNotebook, updateWrongNotebook } from './kurulWrongNotebook';
const ids = new Set(['a','b','c']);
describe('Dönem 3 wrong-answer notebook', () => {
  it('reads valid unique IDs only, tolerates absent and malformed storage', () => {
    expect(parseWrongNotebook(null,ids)).toEqual([]);
    expect(parseWrongNotebook('{oops',ids)).toEqual([]);
    expect(parseWrongNotebook('{"a":true}',ids)).toEqual([]);
    expect(parseWrongNotebook('["a", "old", 42, "a", "b"]',ids)).toEqual(['a','b']);
  });
  it('stores each wrong answer once and removes only that ID if answered correctly', () => {
    let stored=updateWrongNotebook([],'a',false,ids);
    stored=updateWrongNotebook(stored,'b',false,ids);
    expect(updateWrongNotebook(stored,'a',false,ids)).toEqual(['a','b']);
    expect(updateWrongNotebook(stored,'a',true,ids)).toEqual(['b']);
    expect(updateWrongNotebook(stored,'c',true,ids)).toEqual(['a','b']);
    expect(updateWrongNotebook(stored,'not-a-question',false,ids)).toEqual(['a','b']);
    expect(stored).toEqual(['a','b']);
  });
});
