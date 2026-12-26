export type QuizOption = { id: string; text: string };
export type QuizPair = { left: string; right: string };
export type QuizImage = { src: string; alt: string; slideUrl?: string; sourceLabel?: string };
type QuizBase = { id: string; prompt: string; explanation: string };
export type QuizQuestion = QuizBase & (
  | { type: 'mcq'; options: QuizOption[]; correct: string; image?: QuizImage }
  | { type: 'tf'; options: QuizOption[]; correct: string }
  | { type: 'matching'; pairs: QuizPair[] }
);
export type QuizAnswer = { kind: 'choice'; id: string } | { kind: 'matching'; byLeft: Record<number, string> };
export type QuizRoundQuestion = { question: QuizQuestion; choices: QuizOption[]; rightChoices: string[] };

export function shuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function buildQuiz(bank: readonly QuizQuestion[], count = 10, rng: () => number = Math.random): QuizRoundQuestion[] {
  const unique = [...new Map(bank.map(question => [question.id, question])).values()];
  const limit = Math.max(0, Math.min(count, unique.length));
  const shuffled = shuffle(unique, rng);
  const types = new Set(shuffled.map(question => question.type));
  let selection = shuffled.slice(0, limit);
  if (limit > 0 && limit < unique.length) {
    // A visual item occupies the MCQ reservation, not an additional slot.
    // Reserve the other forms whenever the count can fit every type.
    const required: QuizQuestion[] = [];
    const selectedTypes = new Set<QuizQuestion['type']>();
    const visual = shuffled.find(question => question.type === 'mcq' && question.image);
    if (visual) {
      required.push(visual);
      selectedTypes.add(visual.type);
    }
    if (limit >= types.size) {
      for (const question of shuffled) {
        if (selectedTypes.has(question.type)) continue;
        selectedTypes.add(question.type);
        required.push(question);
      }
    }
    if (required.length) {
      const requiredIds = new Set(required.map(question => question.id));
      selection = shuffle([...required, ...shuffled.filter(question => !requiredIds.has(question.id)).slice(0, limit - required.length)], rng);
    }
  }
  return selection.map(question => ({
    question,
    choices: question.type === 'matching' ? [] : shuffle(question.options, rng),
    rightChoices: question.type === 'matching' ? shuffle(question.pairs.map(pair => pair.right), rng) : [],
  }));
}

export function isAnswerComplete(question: QuizQuestion, answer: QuizAnswer): boolean {
  if (question.type === 'matching') {
    if (answer.kind !== 'matching') return false;
    const rightValues = question.pairs.map((_, index) => answer.byLeft[index]);
    return rightValues.every(value => question.pairs.some(pair => pair.right === value)) &&
      new Set(rightValues).size === question.pairs.length;
  }
  return answer.kind === 'choice' && question.options.some(option => option.id === answer.id);
}

export function isAnswerCorrect(question: QuizQuestion, answer: QuizAnswer): boolean {
  if (!isAnswerComplete(question, answer)) return false;
  return question.type === 'matching'
    ? answer.kind === 'matching' && question.pairs.every((pair, index) => answer.byLeft[index] === pair.right)
    : answer.kind === 'choice' && answer.id === question.correct;
}

export const MIXED_KURUL_KEYS = ['2', '3', '4', '5', '6'] as const;
export const MIXED_QUESTIONS_PER_KURUL = 4;
export type MixedKurulBanks = Readonly<Record<string, readonly QuizQuestion[] | undefined>>;

export function canBuildMixedQuiz(banks: MixedKurulBanks): boolean {
  const allIds = new Set<string>();
  for (const key of MIXED_KURUL_KEYS) {
    const ids = new Set((banks[key] ?? []).map(question => question.id));
    if (ids.size < MIXED_QUESTIONS_PER_KURUL) return false;
    for (const id of ids) {
      // Individual banks can contain duplicate rows, but an ID must identify
      // just one Kurul to guarantee exactly four unique questions per group.
      if (allIds.has(id)) return false;
      allIds.add(id);
    }
  }
  return true;
}

export function buildMixedQuiz(banks: MixedKurulBanks, rng: () => number = Math.random): QuizRoundQuestion[] {
  if (!canBuildMixedQuiz(banks)) return [];
  return shuffle(MIXED_KURUL_KEYS.flatMap(k => buildQuiz(banks[k] ?? [], MIXED_QUESTIONS_PER_KURUL, rng)), rng);
}

export function buildWrongRetry(round: readonly QuizRoundQuestion[], results: readonly boolean[], rng: () => number = Math.random): QuizRoundQuestion[] {
  const wrong = round.filter((_, index) => results[index] === false).map(item => item.question);
  return buildQuiz(wrong, wrong.length, rng);
}

// Dedicated practice: only questions that actually contain a microscopy image.
export function buildVisualPractice(bank: readonly QuizQuestion[], previousFirst?: string, rng: () => number = Math.random): QuizRoundQuestion[] {
  const visuals = bank.filter(q => q.type === 'mcq' && !!q.image?.src);
  const round = buildQuiz(visuals, 10, rng);
  // On consecutive new attempts, start with a different case even if a
  // random draw happens to place the previous first image at the front.
  if (round.length > 1 && round[0].question.id === previousFirst) {
    [round[0], round[1]] = [round[1], round[0]];
  }
  return round;
}
