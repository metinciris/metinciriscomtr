/// <reference lib="es2022.intl" />

import { foldBlogSearch } from './blogSearchTerms.js';

export type SnippetPart = { text: string; match: boolean };

const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('tr', { granularity: 'sentence' }) : undefined;
const tokenPattern = /[\p{L}\p{N}\p{M}]+/gu;
const maxLength = 260;

export function blogSearchSnippet(text: string, query: string): SnippetPart[] | null {
  const terms = foldBlogSearch(query).split(' ').filter(Boolean).slice(0, 20);
  if (!terms.length || !text) return null;
  let best: { sentence: string; ranges: [number, number][]; score: number } | undefined;
  for (const paragraph of text.split(/\n+/)) {
    const plain = paragraph.trim().replace(/\s+/g, ' ');
    if (!plain) continue;
    const sentences = segmenter
      ? Array.from(segmenter.segment(plain), ({ segment }) => segment.trim())
      : plain.split(/(?<=[.!?…])\s+/);
    for (const sentence of sentences) {
      const words = Array.from(sentence.matchAll(tokenPattern), (match) => ({
        folded: foldBlogSearch(match[0]), start: match.index, end: match.index + match[0].length,
      }));
      const exact = new Set<string>();
      const prefixes = new Set<string>();
      const ranges: [number, number][] = [];
      let phrase = false;
      for (const [i, word] of words.entries()) {
        if (terms.includes(word.folded)) {
          exact.add(word.folded);
          ranges.push([word.start, word.end]);
          if (terms.length > 1 && terms.every((term, j) => words[i + j]?.folded === term)) phrase = true;
        } else {
          const prefix = terms.find(term => /^\p{L}{4,}$/u.test(term) && word.folded.startsWith(term));
          if (prefix) {
            prefixes.add(prefix);
            ranges.push([word.start, word.end]);
          }
        }
      }
      if (!ranges.length) continue;
      // Keep the first equally good sentence rather than changing snippets
      // because a later paragraph happens to repeat the term.
      // A matching section heading is useful only if there is no matching
      // prose. In particular, don't stop at "İmmünohistokimya: MUC4".
      const isProse = /[.!?…](?:["'”’»)]|\s*\[[\d,–— -]+\])*$/.test(sentence) || words.length >= 9;
      const score = (isProse ? 200 : 0) + (phrase ? 100 : 0) + exact.size * 4 + prefixes.size;
      if (!best || score > best.score) best = { sentence, ranges, score };
      if (isProse && (phrase || (terms.length === 1 && exact.size))) break;
    }
    if (best && (best.score >= 300 || (terms.length === 1 && best.score >= 204))) break;
  }
  if (!best) return null;
  const { sentence, ranges } = best;
  const first = ranges[0][0];
  let start = sentence.length > maxLength && first >= 140 ? Math.max(0, first - 100) : 0;
  if (start) {
    const next = sentence.indexOf(' ', start);
    if (next >= 0 && next < first) start = next + 1;
  }
  let end = Math.min(start + maxLength, sentence.length);
  if (end < sentence.length) {
    const previous = sentence.lastIndexOf(' ', end);
    if (previous > Math.max(start, first)) end = previous;
  }
  const parts: SnippetPart[] = [];
  let cursor = start;
  if (start) parts.push({ text: '…', match: false });
  for (const [from, to] of ranges) {
    if (from < start || to > end) continue;
    if (cursor < from) parts.push({ text: sentence.slice(cursor, from), match: false });
    parts.push({ text: sentence.slice(from, to), match: true });
    cursor = to;
  }
  if (cursor < end) parts.push({ text: sentence.slice(cursor, end), match: false });
  if (end < sentence.length) parts.push({ text: '…', match: false });
  return parts;
}
