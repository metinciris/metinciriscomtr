import { useEffect, useState } from 'react';
import { getHomeSlideQuestion, getHomeSlideWeek, HOME_SLIDE_QUESTIONS } from '../data/homeSlideQuestions';

export function HomeSlideQuestion({ placement = 'student' }: { placement?: 'student' | 'desktop' }) {
  const desktop = placement === 'desktop';
  const Heading = desktop ? 'h2' : 'h3';
  const [week, setWeek] = useState(() => getHomeSlideWeek());
  useEffect(() => {
    const syncWeek = () => setWeek(getHomeSlideWeek());
    const timer = window.setInterval(syncWeek, 60_000);
    window.addEventListener('pageshow', syncWeek);
    window.addEventListener('focus', syncWeek);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('pageshow', syncWeek);
      window.removeEventListener('focus', syncWeek);
    };
  }, []);
  const card = getHomeSlideQuestion(week);

  return (
    <article className={`overflow-hidden rounded-2xl border border-indigo-200 bg-white shadow-sm ${desktop ? 'hidden min-w-0 lg:block' : 'col-span-2'}`}>
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start">
        <img
          src={card.imageUrl}
          alt={card.alt}
          loading="lazy"
          decoding="async"
          className={`aspect-square w-full max-w-52 self-center rounded-xl bg-indigo-50 object-contain sm:self-start ${desktop ? 'lg:w-28 xl:w-36' : 'sm:w-36'}`}
        />
        <div className="min-w-0 flex-1">
          <p className="mb-1 text-xs font-semibold text-indigo-700">Öğrenci sanal mikroskop arşivi · {week + 1}/{HOME_SLIDE_QUESTIONS.length}</p>
          <Heading className="text-lg font-bold text-slate-900">Bir slayt, bir soru</Heading>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            {card.question}
          </p>
          <details key={week} className="group/answer mt-3 rounded-lg border border-indigo-100 bg-indigo-50">
            <summary className="flex min-h-11 cursor-pointer list-none items-center rounded-lg px-3 text-sm font-semibold text-indigo-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 [&::-webkit-details-marker]:hidden">
              <span className="group-open/answer:hidden">Yanıtı göster</span>
              <span className="hidden group-open/answer:inline">Yanıtı gizle</span>
            </summary>
            <p className="px-3 pb-3 text-sm leading-relaxed text-slate-800">
              {card.answer}
            </p>
          </details>
          <a
            href={card.slideUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex min-h-11 items-center rounded font-semibold text-indigo-700 underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Slaytı aç <span aria-hidden="true" className="ml-1">↗</span>
          </a>
        </div>
      </div>
    </article>
  );
}
