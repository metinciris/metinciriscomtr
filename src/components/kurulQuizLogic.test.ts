import { describe, expect, it } from 'vitest';
import { buildQuiz, buildMixedQuiz, buildWrongRetry, canBuildMixedQuiz, isAnswerComplete, isAnswerCorrect, shuffle, MIXED_KURUL_KEYS } from './kurulQuizLogic';
import type { QuizQuestion } from './kurulQuizLogic';

const choice: QuizQuestion = { id: 'c', type: 'mcq', prompt: 'Test', explanation: 'Explanation', options: [{id:'a',text:'A'},{id:'b',text:'B'},{id:'c',text:'C'},{id:'d',text:'D'},{id:'e',text:'E'}], correct:'b' };
const matching: QuizQuestion = { id:'m', type:'matching', prompt:'Match', explanation:'Explanation', pairs:[{left:'First',right:'One'},{left:'Second',right:'Two'},{left:'Third',right:'Three'}] };

describe('Kurul self assessment logic', () => {
  it('samples unique question IDs without modifying the bank and respects a smaller bank', () => {
    const bank = Array.from({length:16},(_,i)=>({...choice,id:'c-'+i}));
    const before = JSON.stringify(bank);
    const draw = buildQuiz([...bank, bank[0]], 10, () => 0);
    expect(draw.length).toBe(10);
    expect(new Set(draw.map(round=>round.question.id)).size).toBe(10);
    expect(JSON.stringify(bank)).toBe(before);
    expect(buildQuiz(bank.slice(0,4),10).length).toBe(4);
  });
  it('uses a randomized order for questions and choices correctly without changing the expected answer', () => {
    const bank = [choice, matching];
    expect(buildQuiz(bank, 2, () => 0).map(round=>round.question.id)).toEqual(['m','c']);
    const result = buildQuiz([choice], 1, () => 0)[0];
    expect(result.choices.map(option=>option.id)).not.toEqual(choice.options.map(option=>option.id));
    expect(result.question.type === 'mcq' && result.question.correct).toBe('b');
    expect(shuffle([1,2,3],()=>0)).toEqual([2,3,1]);
  });
  it('rejects unanswered and invalid option identifiers', () => {
    expect(isAnswerComplete(choice,{kind:'choice',id:''})).toBe(false);
    expect(isAnswerComplete(choice,{kind:'choice',id:'bogus'})).toBe(false);
    expect(isAnswerCorrect(choice,{kind:'choice',id:'a'})).toBe(false);
    expect(isAnswerCorrect(choice,{kind:'choice',id:'b'})).toBe(true);
  });
  it('requires each unique pairing and grades the complete pairing as a single question', () => {
    expect(isAnswerComplete(matching,{kind:'matching',byLeft:{0:'One',1:'Two'}})).toBe(false);
    expect(isAnswerComplete(matching,{kind:'matching',byLeft:{0:'One',1:'One',2:'Three'}})).toBe(false);
    expect(isAnswerComplete(matching,{kind:'matching',byLeft:{0:'Two',1:'One',2:'Three'}})).toBe(true);
    expect(isAnswerCorrect(matching,{kind:'matching',byLeft:{0:'Two',1:'One',2:'Three'}})).toBe(false);
    expect(isAnswerCorrect(matching,{kind:'matching',byLeft:{0:'One',1:'Two',2:'Three'}})).toBe(true);
  });
});

describe('mixed Kurul practice and wrong-answer repeat', () => {
  const mixedBank = Object.fromEntries(MIXED_KURUL_KEYS.map(k => [k, Array.from({length:8}, (_,i)=>({...choice,id:k+'-'+i}))]));
  it('draws exactly 4 questions from each of the five Kurul banks and globally shuffles', () => {
    const original = JSON.stringify(mixedBank);
    const round = buildMixedQuiz(mixedBank, () => 0);
    const counts = MIXED_KURUL_KEYS.map(k=>round.filter(q=>q.question.id.startsWith(k+'-')).length);
    expect(round.length).toBe(20);
    expect(new Set(round.map(q=>q.question.id)).size).toBe(20);
    expect(counts).toEqual([4,4,4,4,4]);
    expect(round[0].question.id.startsWith('2-')).toBe(true);
    expect(round[3].question.id.startsWith('3-')).toBe(true);
    expect(JSON.stringify(mixedBank)).toBe(original);
  });
  it('refuses an unbalanced or ambiguous bank rather than silently serving an incorrect total', () => {
    expect(canBuildMixedQuiz({...mixedBank,'6':mixedBank['6'].slice(0,3)})).toBe(false);
    expect(buildMixedQuiz({...mixedBank,'6':mixedBank['6'].slice(0,3)})).toEqual([]);
    expect(canBuildMixedQuiz({...mixedBank,'5':mixedBank['2']})).toBe(false);
  });
  it('retries only previous wrong answers, regenerates option orders, and supports successive smaller retries', () => {
    const round = buildQuiz([choice, matching, {...choice,id:'other'}],3,()=>0);
    const wrong = buildWrongRetry(round,[false,true,false],()=>.9999);
    const expected = [round[0].question.id,round[2].question.id].sort();
    expect(wrong.map(q=>q.question.id).sort()).toEqual(expected);
    expect(wrong.length).toBe(2);
    const oldChoice = round.find(x=>x.question.type==='mcq' && expected.includes(x.question.id))!;
    const newChoice = wrong.find(x=>x.question.id===oldChoice.question.id)!;
    expect(newChoice.choices.map(x=>x.id)).not.toEqual(oldChoice.choices.map(x=>x.id));
    const chain = buildWrongRetry(wrong,[true,false],()=>0);
    expect(chain.map(q=>q.question.id)).toEqual([wrong[1].question.id]);
    expect(buildWrongRetry(chain,[true])).toEqual([]);
  });
  it('does not treat an unanswered question as a wrong result', () => {
    expect(buildWrongRetry(buildQuiz([choice,matching],2),[])).toEqual([]);
  });
});

describe('visual diagnosis selection', () => {
  const visual: QuizQuestion = {...choice,id:'visual',type:'mcq',image:{src:'/kurul-gorsel/001-field.webp',alt:'H&E kesiti',slideUrl:'https://patolojipratik.github.io/gallery-001/'}};
  const tf: QuizQuestion = {id:'tf',type:'tf',prompt:'TF',explanation:'Explanation',options:[{id:'d',text:'Doğru'},{id:'y',text:'Yanlış'}],correct:'d'};
  const bank = [...Array.from({length:15},(_,i)=>({...choice,id:'text-'+i})),tf,matching,visual];
  it('reserves at least one visual MCQ alongside true/false and matching, without adding a slot', () => {
    for (const rng of [()=>0,()=>.999,Math.random]) {
      const round=buildQuiz(bank,10,rng);
      expect(round).toHaveLength(10);
      expect(new Set(round.map(q=>q.question.id)).size).toBe(10);
      expect(round.some(q=>q.question.type==='mcq' && !!q.question.image)).toBe(true);
      expect(new Set(round.map(q=>q.question.type))).toEqual(new Set(['mcq','tf','matching']));
    }
    expect(buildQuiz(bank,1,()=>.999)[0].question.id).toBe('visual');
    expect(buildQuiz(bank,0,()=>.999)).toEqual([]);
  });
  it('reserves a visual from each eligible Kurul within the four-question mixed quota', () => {
    const banks=Object.fromEntries(MIXED_KURUL_KEYS.map(key=>[key,bank.map(q=>({...q,id:key+'-'+q.id}))]));
    const mixed=buildMixedQuiz(banks,()=>.999);
    expect(mixed).toHaveLength(20);
    expect(new Set(mixed.map(q=>q.question.id)).size).toBe(20);
    for(const key of MIXED_KURUL_KEYS){
      const group=mixed.filter(q=>q.question.id.startsWith(key+'-'));
      expect(group).toHaveLength(4);
      expect(group.some(q=>q.question.type==='mcq' && !!q.question.image)).toBe(true);
      expect(new Set(group.map(q=>q.question.type))).toEqual(new Set(['mcq','tf','matching']));
    }
  });
  it('does not introduce a correctly answered visual into a text-only wrong retry', () => {
    const round=buildQuiz([choice,visual,matching],3,()=>.999);
    const retry=buildWrongRetry(round,round.map(q=>q.question.id==='visual'),()=>0);
    expect(new Set(retry.map(q=>q.question.id))).toEqual(new Set(['c','m']));
    expect(retry.every(q=>q.question.type!=='mcq' || !q.question.image)).toBe(true);
  });
});
