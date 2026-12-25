import { useEffect, useId, useRef, useState } from 'react';
import { BookOpenCheck, ChevronDown, CheckCircle2, XCircle, RotateCcw, ExternalLink, ZoomIn } from 'lucide-react';
import type { QuizAnswer, QuizQuestion, QuizRoundQuestion, MixedKurulBanks } from './kurulQuizLogic';
import { buildQuiz, buildMixedQuiz, buildWrongRetry, canBuildMixedQuiz, MIXED_KURUL_KEYS, MIXED_QUESTIONS_PER_KURUL, isAnswerComplete, isAnswerCorrect } from './kurulQuizLogic';
import { getKurulQuizReading } from './kurulQuizReadings';
import './KurulQuiz.css';

function focusVisibleHeading(element: HTMLHeadingElement | null) {
  if (!element) return;
  element.focus({ preventScroll: true });
  const bounds = element.getBoundingClientRect();
  // A long matching question may place Next below the viewport. Bring only
  // the next question/result heading into view; keep the surrounding page.
  if (bounds.top < 88 || bounds.bottom > window.innerHeight - 24) {
    element.scrollIntoView({ block: 'start', behavior: 'auto' });
  }
}

type Session = {
  questions: QuizRoundQuestion[];
  index: number;
  correct: number;
  results: boolean[];
  mode: 'normal' | 'wrong';
};

function makeInitialAnswer(question: QuizQuestion): QuizAnswer {
  return question.type === 'matching' ? { kind: 'matching', byLeft: {} } : { kind: 'choice', id: '' };
}

function ActiveQuestion({ round, index, total, score, onResult, onNext }: {
  round: QuizRoundQuestion;
  index: number;
  total: number;
  score: number;
  onResult: (correct: boolean) => void;
  onNext: () => void;
}) {
  const { question } = round;
  const [answer, setAnswer] = useState<QuizAnswer>(() => makeInitialAnswer(question));
  const [submitted, setSubmitted] = useState(false);
  const [imageUnavailable, setImageUnavailable] = useState(false);
  const questionImage = question.type === 'mcq' ? question.image : undefined;
  const checked = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { focusVisibleHeading(heading.current); }, []);
  const complete = isAnswerComplete(question, answer);
  const correct = submitted && isAnswerCorrect(question, answer);
  const reading = correct ? getKurulQuizReading(question.id) : undefined;
  const submit = () => {
    if (!complete || checked.current) return;
    checked.current = true;
    setSubmitted(true);
    onResult(isAnswerCorrect(question, answer));
  };
  const choose = (id: string) => { if (!checked.current) setAnswer({ kind: 'choice', id }); };
  const markPair = (pairIndex: number, value: string) => {
    if (!checked.current) setAnswer(previous => previous.kind === 'matching'
      ? { kind: 'matching', byLeft: { ...previous.byLeft, [pairIndex]: value } }
      : previous);
  };
  const currentType = question.type === 'matching' ? 'Eşleştirme' : question.type === 'tf' ? 'Doğru / yanlış' : questionImage ? 'Görsel tanı' : 'Çoktan seçmeli';
  return <div className="kurul-quiz-active">
    <div className="kurul-quiz-progressline">
      <span>Soru {index + 1} / {total}</span><span>{currentType}</span>
      <span className="kurul-quiz-score">Doğru: {score}</span>
    </div>
    <div className="kurul-quiz-track" role="progressbar" aria-label="Tamamlanan sorular" aria-valuemin={0} aria-valuemax={total} aria-valuenow={index + (submitted ? 1 : 0)}>
      <span style={{ width: 100 * (index + (submitted ? 1 : 0)) / total + '%' }} />
    </div>
    <h3 ref={heading} tabIndex={-1} className="kurul-quiz-question">{question.prompt}</h3>
    {questionImage && <figure className="kurul-quiz-figure">
      {!imageUnavailable ? <a className="kurul-quiz-image-link" href={questionImage.src} target="_blank" rel="noopener noreferrer" aria-label={questionImage.alt + ' – yeni sekmede büyüt'}>
        <img src={questionImage.src} alt={questionImage.alt} decoding="async" onError={() => setImageUnavailable(true)} />
        <span className="kurul-quiz-image-zoom"><ZoomIn size={19} aria-hidden="true" /> Büyüt</span>
      </a> : <div className="kurul-quiz-image-error" role="status">Kesit görüntüsü şu anda yüklenemedi. <a href={questionImage.src} target="_blank" rel="noopener noreferrer">Görseli açmayı deneyin.</a></div>}
      {!imageUnavailable && <figcaption>Görüntüyü büyütmek için dokunun veya tıklayın.</figcaption>}
    </figure>}
    {question.type === 'matching' ? <div className="kurul-quiz-pairs">
      <p className="kurul-quiz-hint">Her satır için doğru karşılığı seçin. Her karşılık bir kez kullanılabilir.</p>
      {question.pairs.map((pair, i) => {
        const selected = answer.kind === 'matching' ? answer.byLeft[i] || '' : '';
        const used = answer.kind === 'matching' ? Object.entries(answer.byLeft).filter(([key]) => Number(key) !== i).map(([, value]) => value) : [];
        return <label key={i} className="kurul-quiz-pair">
          <span>{pair.left}</span>
          <select disabled={submitted} value={selected} onChange={event => markPair(i, event.target.value)}>
            <option value="">Karşılığını seçin</option>
            {round.rightChoices.map(value => <option key={value} disabled={used.includes(value)} value={value}>{value}</option>)}
          </select>
        </label>;
      })}
    </div> : <div className="kurul-quiz-options" role="group" aria-label="Cevap seçenekleri">
      {round.choices.map((option, i) => {
        const selected = answer.kind === 'choice' && answer.id === option.id;
        const isRight = submitted && option.id === question.correct;
        const incorrect = submitted && selected && !isRight;
        return <button key={option.id} type="button" aria-pressed={selected} disabled={submitted}
          className={'kurul-quiz-option' + (selected ? ' is-selected' : '') + (isRight ? ' is-correct' : '') + (incorrect ? ' is-incorrect' : '')}
          onClick={() => choose(option.id)}>
          <span className="kurul-quiz-letter" aria-hidden="true">{String.fromCharCode(65 + i)}</span>
          <span>{option.text}</span>
          {isRight && <CheckCircle2 size={20} aria-label="Doğru cevap" />}
          {incorrect && <XCircle size={20} aria-label="Yanlış cevap" />}
        </button>;
      })}
    </div>}
    <div className="kurul-quiz-actions">
      {!submitted ? <button className="kurul-quiz-primary" type="button" disabled={!complete} onClick={submit}>Cevabı kontrol et</button> :
        <div className={'kurul-quiz-feedback' + (correct ? ' is-correct' : ' is-incorrect')} role="status">
          <strong>{correct ? 'Doğru cevap!' : 'Bu kez doğru olmadı.'}</strong>
          {question.type === 'matching' ? <ul>{question.pairs.map((pair, i) => <li key={i}>{pair.left} → {pair.right}</li>)}</ul> :
            <p><b>Doğru cevap:</b> {question.options.find(option => option.id === question.correct)?.text}</p>}
          <p>{question.explanation}</p>
          {questionImage && <a className="kurul-quiz-slide-link" href={questionImage.slideUrl} target="_blank" rel="noopener noreferrer">Sanal preparatı aç <ExternalLink size={15} aria-hidden="true" /></a>}
          {reading && <a className="kurul-quiz-slide-link" href={reading.path} target="_blank" rel="noopener noreferrer">Blogda devamı: {reading.title} <ExternalLink size={15} aria-hidden="true" /></a>}
          <button type="button" className="kurul-quiz-primary" onClick={onNext}>{index + 1 === total ? 'Sonucumu gör' : 'Sonraki soru'}</button>
        </div>}
    </div>
  </div>;
}

export function KurulQuiz({ title, bank = [], mixedBanks }: { title: string; bank?: readonly QuizQuestion[]; mixedBanks?: MixedKurulBanks }) {
  const [session, setSession] = useState<Session | null>(null);
  const [attempt, setAttempt] = useState(0);
  const panelId = useId();
  const scoreRef = useRef<HTMLHeadingElement>(null);
  const finished = session !== null && session.index === session.questions.length;
  useEffect(() => { if (finished) focusVisibleHeading(scoreRef.current); }, [finished]);
  const begin = (questions: QuizRoundQuestion[], mode: Session['mode']) => {
    if (!questions.length) return;
    setAttempt(value => value + 1);
    setSession({ questions, index: 0, correct: 0, results: [], mode });
  };
  const start = () => begin(mixedBanks ? buildMixedQuiz(mixedBanks) : buildQuiz(bank, 10), 'normal');
  const retryWrong = () => {
    if (session && finished) begin(buildWrongRetry(session.questions, session.results), 'wrong');
  };
  const restart = () => {
    if (session?.mode === 'wrong') {
      begin(buildQuiz(session.questions.map(item => item.question), session.questions.length), 'wrong');
    } else start();
  };
  const record = (correct: boolean) => setSession(previous => {
    if (!previous || previous.results.length !== previous.index) return previous;
    return { ...previous, correct: previous.correct + Number(correct), results: [...previous.results, correct] };
  });
  const next = () => setSession(previous => {
    if (!previous || previous.results.length !== previous.index + 1 || previous.index >= previous.questions.length) return previous;
    return { ...previous, index: previous.index + 1 };
  });
  const totalAvailable = mixedBanks ? (canBuildMixedQuiz(mixedBanks) ? MIXED_KURUL_KEYS.length * MIXED_QUESTIONS_PER_KURUL : 0) : new Set(bank.map(question => question.id)).size;
  const testLength = mixedBanks ? totalAvailable : Math.min(10, totalAvailable);
  return <details className="kurul-quiz">
    <summary aria-controls={panelId} className="kurul-quiz-summary">
      <span className="kurul-quiz-icon"><BookOpenCheck size={24} aria-hidden="true" /></span>
      <span className="kurul-quiz-summary-copy"><strong>{mixedBanks ? title : 'Kendini Değerlendir'}</strong><span>{mixedBanks ? 'Kurul 2–6 · Her kuruldan 4 soru' : title + ' · Etkileşimli mini test'}</span></span>
      <span className="kurul-quiz-badge">{testLength} soru</span>
      <ChevronDown className="kurul-quiz-chevron" size={20} aria-hidden="true" />
    </summary>
    <div id={panelId} className="kurul-quiz-body">
      {!session ? <div className="kurul-quiz-intro">
        <h3>{mixedBanks ? title : title + ' kendini değerlendirme'}</h3>
        <p>{mixedBanks ? (totalAvailable ? 'Kurul 2–6’nın her birinden rastgele 4 olmak üzere 20 farklı soru karışık sırada sunulur.' : 'Karma test için her kuruldan en az 4 farklı soru gerekiyor.') : totalAvailable >= 10 ? 'Soru bankasından rastgele seçilen 10 soruyla bilginizi sınayın.' : totalAvailable ? 'Mevcut ' + totalAvailable + ' soruyla bilginizi sınayın.' : 'Bu kurulun soru bankası henüz hazırlanıyor.'} Her cevaptan sonra açıklamayı görebilirsiniz. Bunlar öğrenme amaçlı sorulardır, resmi sınav soruları değildir. Sonuçlar yalnızca bu ekranda kalır.</p>
        {totalAvailable > 0 && <button className="kurul-quiz-primary" type="button" onClick={start}>Değerlendirmeye başla</button>}
      </div> : finished ? <div className="kurul-quiz-finish">
        <span className="kurul-quiz-finish-icon"><CheckCircle2 size={34} aria-hidden="true" /></span>
        <h3 ref={scoreRef} tabIndex={-1}>{session.mode === 'wrong' ? 'Yanlış soruların tekrarı tamamlandı' : 'Değerlendirme tamamlandı'}</h3>
        <p className="kurul-quiz-total"><strong>{session.correct}</strong> / {session.questions.length} doğru</p>
        <p>{Math.round(100 * session.correct / session.questions.length)}% başarı · {session.questions.length-session.correct} yanlış</p>
        <div className="kurul-quiz-finish-actions">
          {session.correct < session.questions.length && <button className="kurul-quiz-primary" type="button" onClick={retryWrong}><RotateCcw size={18} aria-hidden="true" /> Yanlışlarımı tekrar çöz ({session.questions.length - session.correct} soru)</button>}
          <button className="kurul-quiz-primary kurul-quiz-secondary" type="button" onClick={start}><RotateCcw size={18} aria-hidden="true" /> Yeni sorularla tekrar dene</button>
        </div>
      </div> : <>
        <ActiveQuestion key={attempt + ':' + session.index} round={session.questions[session.index]} index={session.index} total={session.questions.length} score={session.correct} onResult={record} onNext={next} />
        {session.mode === 'wrong' && <p className="kurul-quiz-retry-label">Yanlış soruların tekrarı</p>}
        <button type="button" className="kurul-quiz-reset" onClick={restart}><RotateCcw size={15} aria-hidden="true" /> Baştan başla</button>
      </>}
    </div>
  </details>;
}
