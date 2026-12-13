import { useEffect, useId, useRef, useState } from 'react';
import { Check, LoaderCircle, Star } from 'lucide-react';
import { getHospitalVoteFallback, HOSPITAL_VOTE_KEYS, remainingVoteSeconds, sendHospitalVote, validScore, VOTE_WAIT_SECONDS } from './hospitalMealVote';
import type { MealType } from './hospitalMealVote';

type Props = { meal: MealType; onSent: () => void };
const nowSeconds = () => Math.floor(Date.now() / 1000);

function readVote(key: string) {
  try {
    return { at: Number(localStorage.getItem(key)), score: Number(localStorage.getItem(`${key}Score`)) };
  } catch {
    return { at: 0, score: 0 };
  }
}

export function HospitalMealRating({ meal, onSent }: Props) {
  const label = meal === 'lunch' ? 'Öğle' : 'Akşam';
  const storageKey = HOSPITAL_VOTE_KEYS[meal];
  const noticeId = useId();
  const [vote, setVote] = useState(() => readVote(storageKey));
  const [remaining, setRemaining] = useState(() => remainingVoteSeconds(vote.at, nowSeconds()));
  const [pending, setPending] = useState(0);
  const [failedScore, setFailedScore] = useState(0);
  const [hovered, setHovered] = useState(0);
  const sending = useRef(false);

  useEffect(() => {
    if (!vote.at) return;
    const interval = window.setInterval(() => {
      const next = remainingVoteSeconds(vote.at, nowSeconds());
      setRemaining(next);
      if (!next) window.clearInterval(interval);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [vote.at]);

  async function rate(score: number) {
    if (sending.current || !validScore(score)) return;
    const latestVote = readVote(storageKey);
    if (remainingVoteSeconds(latestVote.at, nowSeconds())) {
      setVote(latestVote);
      setRemaining(remainingVoteSeconds(latestVote.at, nowSeconds()));
      return;
    }
    if (remainingVoteSeconds(vote.at, nowSeconds())) return;
    sending.current = true;
    setHovered(0);
    setFailedScore(0);
    setPending(score);
    try {
      await sendHospitalVote(meal, score);
    } catch {
      setFailedScore(score);
      return;
    } finally {
      setPending(0);
      sending.current = false;
    }
    const at = nowSeconds();
    try {
      localStorage.setItem(storageKey, String(at));
      localStorage.setItem(`${storageKey}Score`, String(score));
    } catch {
      // Browser storage may be blocked; it must not turn a sent vote into an error.
    }
    setVote({ at, score });
    setRemaining(VOTE_WAIT_SECONDS);
    onSent();
  }

  const selected = pending || (remaining > 0 && validScore(vote.score) ? vote.score : 0);
  const disabled = pending > 0 || remaining > 0;
  const countdown = `${Math.floor(remaining / 60)} dk ${String(remaining % 60).padStart(2, '0')} sn`;

  return (
    <section className="mt-6 border-t border-slate-200 pt-5 text-center" aria-label={`${label} yemeğini puanla`}>
      <h3 className="text-base font-bold text-slate-800">{label} yemeğine kaç yıldız?</h3>
      <div className="mx-auto my-2 grid w-full max-w-[260px] grid-cols-5 gap-0.5" role="group" aria-label={`${label} yemeği yıldızları`} aria-describedby={noticeId}>
        {[1, 2, 3, 4, 5].map((score) => {
          const active = (hovered || selected) >= score;
          return (
            <button
              key={score}
              type="button"
              onClick={() => void rate(score)}
              onPointerEnter={(event) => { if (!disabled && event.pointerType === 'mouse') setHovered(score); }}
              onPointerLeave={() => setHovered(0)}
              disabled={disabled}
              aria-label={`${score} yıldız ver`}
              aria-pressed={selected === score}
              className="flex h-12 min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-bold text-slate-600 transition-colors enabled:cursor-pointer enabled:hover:bg-amber-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-default"
            >
              <Star aria-hidden="true" size={25} fill={active ? '#fbbf24' : 'none'} stroke={active ? '#92400e' : '#64748b'} strokeWidth={2} />
              <span aria-hidden="true">{score}</span>
            </button>
          );
        })}
      </div>
      <div className="min-h-11 text-sm" id={noticeId}>
        <div role="status" aria-live="polite">
          {pending > 0 ? (
            <p className="flex items-center justify-center gap-1.5 text-slate-600">
              <LoaderCircle size={16} aria-hidden="true" className="motion-safe:animate-spin" /> Oy gönderiliyor…
            </p>
          ) : remaining > 0 ? (
            <p className="flex items-center justify-center gap-1.5 font-semibold text-emerald-800">
              <Check size={16} aria-hidden="true" /> {selected ? `${selected} yıldız gönderildi. Teşekkürler!` : 'Yakın zamanda oy verdiniz.'}
            </p>
          ) : failedScore > 0 ? (
            <p className="text-red-800">
              Oy gönderilemedi. Yeniden bir yıldıza dokunabilir veya{' '}
              <a href={getHospitalVoteFallback(meal, failedScore)} target="_blank" rel="noopener noreferrer" className="font-semibold underline">Google Form’u açabilirsiniz</a>.
            </p>
          ) : (
            <p className="text-slate-600">Bir yıldıza dokununca oyunuz gönderilir.</p>
          )}
        </div>
        {remaining > 0 && <p aria-live="off" className="mt-1 text-xs text-slate-600">Yeni oy için {countdown}</p>}
      </div>
    </section>
  );
}
