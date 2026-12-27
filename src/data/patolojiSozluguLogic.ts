import type { Term } from './patolojiSozluguData';

export function normalizeGlossaryText(value: string): string {
    return value.toLocaleLowerCase('tr-TR').normalize('NFKD').replace(/\p{M}/gu, '')
        .replace(/ı/g, 'i').replace(/[^a-z0-9]+/g, ' ').trim();
}

function aliasesOf(term: Term): string[] {
    const parts = term.word.split('/').flatMap(part => [
        part.trim(),
        part.replace(/\([^)]*\)/g, '').trim(),
    ]);
    return [...new Set([...parts, ...(term.aliases ?? [])].filter(Boolean))];
}

export function searchGlossary(terms: readonly Term[], query: string, category = ''): Term[] {
    const normalized = normalizeGlossaryText(query);
    const pool = category ? terms.filter(t => t.category === category) : [...terms];
    if (!normalized) return pool;
    const wanted = normalized.split(' ');
    return pool.map(term => {
        const names = aliasesOf(term).map(normalizeGlossaryText);
        const nameText = names.join(' ');
        const definition = normalizeGlossaryText(term.definition);
        const rank = names.includes(normalized) ? 0 : names.some(n => n.startsWith(normalized)) ? 1
            : wanted.every(w => nameText.includes(w)) ? 2
            : wanted.every(w => (nameText + ' ' + definition).includes(w)) ? 3 : 4;
        return { term, rank };
    }).filter(x => x.rank < 4).sort((a, b) => a.rank - b.rank).map(x => x.term);
}

// Deliberately lexical: this tool never decides whether a finding is present.
// Explicit aliases and a limited set of Turkish endings replace unsafe arbitrary substrings.
const suffixes = new Set(['i','u','e','a','in','un','nin','nun','ini','unu','si','su','sinin','sunun',
    'da','de','dan','den','ta','te','tan','ten','inda','inde','undan','inden',
    'lar','ler','lari','leri','larda','lerde','larin','lerin','larinda','lerinde',
    'ile','li','lu','siz','suz','dir','dur','tir','tur']);
type Token = { original: string; normalized: string; start: number; end: number };
function tokenize(value: string): Token[] {
    return Array.from(value.matchAll(/[\p{L}\p{N}\p{M}]+/gu), m => ({
        original: m[0], normalized: normalizeGlossaryText(m[0]), start: m.index!,
        end: m.index! + m[0].length,
    })).filter(t => !!t.normalized);
}
const contextAbbreviations = new Set(['er','pr']);
function matchesToken(token: Token, expected: string, last: boolean): boolean {
    if (contextAbbreviations.has(expected)) {
        // "er" and "pr" only as explicit report abbreviations, not parts of ordinary words.
        return token.original === expected.toUpperCase();
    }
    if (token.normalized === expected) return true;
    return last && expected.length >= 5 && token.normalized.startsWith(expected)
        && suffixes.has(token.normalized.slice(expected.length));
}
export type ReportMatch = { term: Term; excerpts: { before: string; matched: string; after: string }[] };

export function matchGlossaryReport(terms: readonly Term[], report: string): ReportMatch[] {
    if (!report.trim()) return [];
    const tokens = tokenize(report);
    // Blank lines separate report paragraphs. Keep soft line breaks, abbreviations,
    // decimal points and punctuation inside a paragraph verbatim. They are not
    // reliable clinical sentence boundaries; clipping there could hide negation.
    const paragraphBreaks = Array.from(report.matchAll(/\r?\n[ \t]*\r?\n(?:[ \t]*\r?\n)*/g));
    const contextFor = (start: number, end: number) => {
        let beforeIndex = 0;
        let afterIndex = report.length;
        for (const separator of paragraphBreaks) {
            const separatorStart = separator.index!;
            const separatorEnd = separatorStart + separator[0].length;
            if (separatorEnd <= start) beforeIndex = separatorEnd;
            else if (separatorStart >= end) {
                afterIndex = separatorStart;
                break;
            }
        }
        return {
            before: report.slice(beforeIndex, start),
            matched: report.slice(start, end),
            after: report.slice(end, afterIndex),
        };
    };
    const found: ReportMatch[] = [];
    for (const term of terms) {
        const patterns = aliasesOf(term).map(normalizeGlossaryText).map(s => s.split(' ')).filter(p => !!p[0])
            .sort((a, b) => b.length - a.length);
        const excerpts: ReportMatch['excerpts'] = [];
        for (let i = 0; i < tokens.length && excerpts.length < 3; i++) {
            const match = patterns.find(p => p.every((part, j) => tokens[i+j]
                && matchesToken(tokens[i+j], part, j === p.length - 1)));
            if (!match) continue;
            // "İn situ hibridizasyon" is a test name, not an in-situ tumor finding.
            if (term.word === 'İn situ' && /^(?:hibridizasyon|hybridization)/.test(tokens[i+match.length]?.normalized ?? '')) continue;
            const start = tokens[i].start;
            const end = tokens[i+match.length-1].end;
            excerpts.push(contextFor(start, end));
            i += match.length - 1;
        }
        if (excerpts.length) found.push({ term, excerpts });
    }
    return found;
}
