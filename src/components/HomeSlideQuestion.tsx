const SLIDE_URL = 'https://patolojipratik.github.io/gallery-035/';
const FIELD_URL = `${SLIDE_URL}slide_files/12/1_2.jpeg`;

export function HomeSlideQuestion() {
  return (
    <article className="col-span-2 overflow-hidden rounded-2xl border border-indigo-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start">
        <img
          src={FIELD_URL}
          alt="Karaciğer kesitinde, küçük büyütmede pembe-mor nodülleri çevreleyen bantlar."
          width={514}
          height={514}
          loading="lazy"
          decoding="async"
          className="aspect-square w-full max-w-52 self-center rounded-xl bg-indigo-50 object-cover sm:w-36 sm:self-start"
        />
        <div className="min-w-0 flex-1">
          <p className="mb-1 text-xs font-semibold text-indigo-700">Öğrenci sanal mikroskop arşivi</p>
          <h3 className="text-lg font-bold text-slate-900">Bir slayt, bir soru</h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            Nodülleri çevreleyen fibröz bantlar karaciğerin mimarisini nasıl değiştirmiş?
          </p>
          <details className="group/answer mt-3 rounded-lg border border-indigo-100 bg-indigo-50">
            <summary className="flex min-h-11 cursor-pointer list-none items-center rounded-lg px-3 text-sm font-semibold text-indigo-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 [&::-webkit-details-marker]:hidden">
              <span className="group-open/answer:hidden">Yanıtı göster</span>
              <span className="hidden group-open/answer:inline">Yanıtı gizle</span>
            </summary>
            <p className="px-3 pb-3 text-sm leading-relaxed text-slate-800">
              Birbirine bağlanan fibröz septalar karaciğerin normal lobüler düzenini bozmuş ve hepatositleri rejeneratif nodüller hâlinde çevrelemiştir. Bu mimari sirozla uyumludur.
            </p>
          </details>
          <a
            href={SLIDE_URL}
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
