import { useEffect, useId, useRef, useState } from 'react';
import { Lightbulb, ChevronDown, CheckCircle2, RotateCcw } from 'lucide-react';
import { buildHintRound, diagnosticHints, HINT_BOARDS, type HintChoice } from './diagnosticHintLogic';
import './KurulQuiz.css';
import './DiagnosticHints.css';

export function DiagnosticHints() {
  const panelId = useId();
  const filterId = useId();
  const [board, setBoard] = useState('all');
  const [round, setRound] = useState<ReturnType<typeof buildHintRound>>([]);
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<HintChoice | null>(null);
  const [revealed, setRevealed] = useState(false);
  const current = round[index];
  const finished = round.length > 0 && !current;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const element = heading.current;
    if (!element) return;
    element.focus({ preventScroll: true });
    const bounds = element.getBoundingClientRect();
    if (bounds.top < 88 || bounds.bottom > window.innerHeight - 24) element.scrollIntoView({ block: 'start' });
  }, [current?.hint.id, finished]);
  const start = (selected = board) => {
    setRound(buildHintRound(selected, round[0]?.hint.id));
    setIndex(0); setChoice(null); setRevealed(false);
  };
  const next = () => {
    setIndex(i => i + 1); setChoice(null); setRevealed(false);
  };
  const answer = (selected: HintChoice) => {
    if (revealed) return;
    setChoice(selected); setRevealed(true);
  };
  return <details className="kurul-quiz diagnostic-hints">
    <summary className="kurul-quiz-summary" aria-controls={panelId}>
      <span className="kurul-quiz-icon"><Lightbulb size={24} aria-hidden="true" /></span>
      <span className="kurul-quiz-summary-copy"><strong>Tanısal İpucu</strong><span>İki olasılık, bir kritik fark · Görselsiz öğrenme</span></span>
      <span className="kurul-quiz-badge">{diagnosticHints.length} kart</span>
      <ChevronDown className="kurul-quiz-chevron" size={20} aria-hidden="true" />
    </summary>
    <div id={panelId} className="kurul-quiz-body">
      <div className="diagnostic-filter">
        <label htmlFor={filterId}>Konu seç:</label>
        <select id={filterId} value={board} onChange={e => { setBoard(e.target.value); setRound([]); setIndex(0); setChoice(null); setRevealed(false); }}>
          <option value="all">Bütün kurullar (karma)</option>
          {HINT_BOARDS.map(k => <option key={k} value={k}>Kurul {k}</option>)}
        </select>
      </div>
      {!round.length ? <div className="kurul-quiz-intro">
        <h3>Bu iki olasılığı nasıl ayırırsın?</h3>
        <p>Verilen bulgunun hangi olasılığı desteklediğini düşün, sonra cevabı seç. Her kartta iki açıklama ve akılda kalacak bir kritik fark var. Karma tur her kuruldan bir kart getirir. Puan, üyelik veya kayıt yok.</p>
        <button type="button" className="kurul-quiz-primary" onClick={() => start()}>5 ipucuyla başla</button>
      </div> : finished ? <div className="kurul-quiz-finish" aria-live="polite">
        <span className="kurul-quiz-finish-icon"><CheckCircle2 size={34} aria-hidden="true" /></span>
        <h3 ref={heading} tabIndex={-1}>İpucu turu tamamlandı!</h3>
        <p>Ayırıcı özellikleri hatırlamaya çalış; yeni bir turla tekrar edebilirsin.</p>
        <button type="button" className="kurul-quiz-primary" onClick={() => start()}><RotateCcw size={18} aria-hidden="true" /> Yeni tur</button>
      </div> : <div className="kurul-quiz-active">
        <div className="kurul-quiz-progressline"><span>İpucu {index + 1} / {round.length}</span><span>Kurul {current.hint.board}</span></div>
        <div className="kurul-quiz-track" role="progressbar" aria-label="Tamamlanan ipuçları" aria-valuemin={0} aria-valuemax={round.length} aria-valuenow={index + Number(revealed)}><span style={{width: 100 * (index + Number(revealed)) / round.length + '%'}} /></div>
        <h3 ref={heading} tabIndex={-1} className="kurul-quiz-question">{current.hint.prompt}</h3>
        <div className="kurul-quiz-options" role="group" aria-label="İki olasılık">
          {current.choices.map((id, i) => <button type="button" key={id} disabled={revealed} aria-pressed={choice === id}
            className={'kurul-quiz-option' + (revealed && id === current.hint.correct ? ' is-correct' : revealed && choice === id ? ' is-incorrect' : '')}
            onClick={() => answer(id)}>
            <span className="kurul-quiz-letter" aria-hidden="true">{String.fromCharCode(65 + i)}</span><span>{current.hint[id]}</span>
            {revealed && id === current.hint.correct && <CheckCircle2 size={20} aria-label="Doğru seçenek" />}
          </button>)}
        </div>
        {!revealed ? <button type="button" className="kurul-quiz-reset" onClick={() => setRevealed(true)}>Karşılaştırmayı doğrudan gör</button> : <div className="diagnostic-feedback" aria-live="polite">
          <strong>{choice === null ? 'Açıklama' : choice === current.hint.correct ? 'Doğru düşündün!' : 'İki bulguyu karşılaştıralım.'} Doğru seçenek: {current.hint[current.hint.correct]}.</strong>
          <div className="diagnostic-compare">
            {current.choices.map(id => <div className={'diagnostic-note' + (id === current.hint.correct ? ' diagnostic-note-correct' : '')} key={id}>
              <h4>{current.hint[id]}</h4><p>{current.hint[id === 'a' ? 'aNote' : 'bNote']}</p>
            </div>)}
          </div>
          <div className="diagnostic-key"><Lightbulb size={20} aria-hidden="true" /><p><b>Kritik fark:</b> {current.hint.key}</p></div>
          <button className="kurul-quiz-primary" type="button" onClick={next}>{index + 1 === round.length ? 'Turu tamamla' : 'Sonraki ipucu'}</button>
        </div>}
        <button className="kurul-quiz-reset" type="button" onClick={() => start()}><RotateCcw size={15} aria-hidden="true" /> Yeni tur başlat</button>
      </div>}
    </div>
  </details>;
}
