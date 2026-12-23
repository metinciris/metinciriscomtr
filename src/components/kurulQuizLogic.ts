export type QuizOption = { id: string; text: string };
export type QuizPair = { left: string; right: string };
type QuizBase = { id: string; prompt: string; explanation: string };
export type QuizQuestion = QuizBase & (
  | { type: 'mcq' | 'tf'; options: QuizOption[]; correct: string }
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
  if (limit >= types.size && limit < unique.length) {
    // Reserve one question of each form, then draw remaining questions at random.
    const selectedTypes = new Set<QuizQuestion['type']>();
    const required = shuffled.filter(question => {
      if (selectedTypes.has(question.type)) return false;
      selectedTypes.add(question.type);
      return true;
    });
    const requiredIds = new Set(required.map(question => question.id));
    selection = shuffle([...required, ...shuffled.filter(question => !requiredIds.has(question.id)).slice(0, limit - required.length)], rng);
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
