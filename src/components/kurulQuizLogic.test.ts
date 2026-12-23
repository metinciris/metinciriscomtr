import { describe, expect, it } from 'vitest';
import { buildQuiz, isAnswerComplete, isAnswerCorrect, shuffle } from './kurulQuizLogic';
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
