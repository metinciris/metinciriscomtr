import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { QuizQuestion } from './kurulQuizLogic';

export const WRONG_NOTEBOOK_KEY = 'metinciris.donem3.wrong-notebook.v1';

export function parseWrongNotebook(raw: string | null, validIds: ReadonlySet<string>): string[] {
  try {
    const value: unknown = raw === null ? [] : JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return [...new Set(value.filter((id): id is string => typeof id === 'string' && validIds.has(id)))];
  } catch { return []; }
}

export function updateWrongNotebook(ids: readonly string[], id: string, correct: boolean, validIds: ReadonlySet<string>): string[] {
  const clean = [...new Set(ids.filter(value => validIds.has(value)))];
  if (!validIds.has(id)) return clean;
  if (correct) return clean.filter(value => value !== id);
  return clean.includes(id) ? clean : [...clean, id];
}

type NotebookState = { ids: string[]; persistent: boolean };
export function useWrongNotebook(questionBank: readonly QuizQuestion[]) {
  // The bank is the static Dönem 3 bank. Only IDs, never scores or personal data,
  // are stored under this dedicated key in this browser profile.
  const validIds = useMemo(() => new Set(questionBank.map(question => question.id)), [questionBank]);
  const [state, setState] = useState<NotebookState>(() => {
    try { return { ids: parseWrongNotebook(window.localStorage.getItem(WRONG_NOTEBOOK_KEY), validIds), persistent: true }; }
    catch { return { ids: [], persistent: false }; }
  });
  const latest = useRef(state);
  const commit = useCallback((next: NotebookState) => { latest.current = next; setState(next); }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if ((event.key !== WRONG_NOTEBOOK_KEY && event.key !== null) || !latest.current.persistent) return;
      try {
        if (event.storageArea !== window.localStorage) return;
        commit({ ids: parseWrongNotebook(window.localStorage.getItem(WRONG_NOTEBOOK_KEY), validIds), persistent: true });
      } catch { commit({ ...latest.current, persistent: false }); }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [commit, validIds]);

  const record = useCallback((id: string, correct: boolean) => {
    let { ids, persistent } = latest.current;
    if (persistent) {
      try { ids = parseWrongNotebook(window.localStorage.getItem(WRONG_NOTEBOOK_KEY), validIds); }
      catch { persistent = false; }
    }
    const next = updateWrongNotebook(ids, id, correct, validIds);
    if (persistent && (next.length !== ids.length || next.some((value, index) => value !== ids[index]))) {
      try { window.localStorage.setItem(WRONG_NOTEBOOK_KEY, JSON.stringify(next)); }
      catch { persistent = false; }
    }
    commit({ ids: next, persistent });
  }, [commit, validIds]);

  const clear = useCallback(() => {
    let persistent = false;
    try { window.localStorage.removeItem(WRONG_NOTEBOOK_KEY); persistent = true; }
    catch { /* The in-memory notebook can still be cleared. */ }
    commit({ ids: [], persistent });
  }, [commit]);

  const questionsById = new Map(questionBank.map(q => [q.id, q]));
  return { bank: state.ids.flatMap(id => questionsById.has(id) ? [questionsById.get(id)!] : []), persistent: state.persistent, record, clear };
}
