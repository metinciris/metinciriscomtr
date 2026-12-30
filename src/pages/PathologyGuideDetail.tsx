import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Info } from 'lucide-react';
import { PageContainer } from '../components/PageContainer';
import { GUIDE_ROOT, GUIDE_NOTICE, GUIDE_REFERENCES, GUIDE_SECTIONS, guideUrl, type GuideSection } from '../data/pathologyGuide';

interface ArticleLink { number: number; title: string; path: string }
interface TopicLinks { id: string; articles: ArticleLink[] }

export function PathologyGuideDetail({ section }: { section: GuideSection }) {
  const [groups, setGroups] = useState<TopicLinks[] | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch(guideUrl(section.id) + 'articles.json', { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error('Rehber bağlantıları alınamadı.');
        return response.json();
      })
      .then((data: { groups: TopicLinks[] }) => {
        if (!Array.isArray(data.groups)) throw new Error('Geçersiz rehber.');
        setGroups(data.groups);
      })
      .catch(error => { if (error.name !== 'AbortError') setFailed(true); });
    return () => controller.abort();
  }, [section.id]);

  const count = groups?.reduce((sum, group) => sum + group.articles.length, 0);

  return (
    <PageContainer>
      <nav className="flex flex-wrap items-center gap-2 mb-5 text-sm text-slate-600" aria-label="İçerik yolu">
        <a href={GUIDE_ROOT} className="inline-flex items-center gap-2 text-[#11528f] font-semibold"><ArrowLeft size={17} /> Baktığım Biyopsiler</a>
        <span aria-hidden="true">/</span><span aria-current="page">{section.title}</span>
      </nav>

      <header className="relative overflow-hidden rounded-3xl bg-[#11528f] text-white p-6 sm:p-10 mb-7">
        {section.card && <img src={section.card.image} alt="" className="absolute inset-y-0 right-0 w-full sm:w-2/5 h-full object-cover opacity-25" />}
        <div className="relative max-w-3xl">
          <p className="inline-flex items-center gap-2 bg-white/15 rounded-full px-3 py-1 text-sm mb-4"><BookOpen size={16} /> Patoloji okuma rehberi</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3">{section.title}</h1>
          <p className="text-white/90 m-0">{section.subtitle}</p>
          {count !== undefined && <p className="text-sm text-white/85 mt-3 m-0">{section.topics.length} konu · {count} bağlantılı blog yazısı</p>}
        </div>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 mb-6">
        <h2 className="text-xl text-[#11528f] mb-3">Genel bilgi</h2>
        <p className="m-0 leading-relaxed">{section.introduction}</p>
      </section>
      <div className="flex items-start gap-2 rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-600 mb-8">
        <Info className="shrink-0 mt-0.5" size={17} aria-hidden="true" /><p className="m-0">{GUIDE_NOTICE}</p>
      </div>

      <h2 className="text-2xl font-bold mb-3">Konular ve ilgili yazılar</h2>
      <div className="flex flex-wrap gap-2 mb-6" aria-label="Bölüm konuları">
        {section.topics.map(topic => <a key={topic.id} href={'#' + topic.id} className="rounded-full bg-[#11528f]/10 px-3 py-2 text-sm text-[#11528f] font-medium">{topic.title}</a>)}
      </div>
      {failed && <p role="status" className="bg-amber-50 rounded-xl p-3 text-amber-800">Blog bağlantıları şu anda alınamadı. <a href="/blog/" className="underline">Blog arşivine git</a>.</p>}
      {!groups && !failed && <p role="status" className="text-slate-500">İlgili yazılar yükleniyor…</p>}
      <div className="space-y-5">
        {section.topics.map(topic => {
          const articles = groups?.find(group => group.id === topic.id)?.articles ?? [];
          return (
            <section key={topic.id} id={topic.id} className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
              <div className="bg-slate-50 p-5 sm:p-6 border-b border-slate-100">
                <h3 className="font-bold text-lg text-[#11528f] mb-2">{topic.title}</h3>
                <p className="text-sm sm:text-base text-slate-600 m-0">{topic.description}</p>
              </div>
              {articles.length > 0 ? (
                <ul className="divide-y divide-slate-100 list-none m-0 p-0">
                  {articles.map(article => (
                    <li key={article.number}><a href={article.path} className="flex items-center justify-between gap-3 p-4 sm:px-6 hover:bg-blue-50 text-slate-800 hover:text-[#11528f]">
                      <span className="min-w-0 leading-relaxed">{article.title}</span><ArrowRight size={17} aria-hidden="true" className="text-[#11528f] shrink-0" />
                    </a></li>
                  ))}
                </ul>
              ) : groups && <p className="text-sm text-slate-500 p-5 m-0">Bu konuda bağlantılı blog yazısı henüz yok. Yeni yazılarla bölüm genişleyecek.</p>}
            </section>
          );
        })}
      </div>

      {section.resources && <section className="rounded-2xl bg-blue-50 p-5 mt-7">
        <h2 className="text-lg font-bold text-[#11528f]">İlgili site kaynakları</h2>
        <ul className="space-y-2 pl-5">{section.resources.map(resource => <li key={resource.href}><a className="text-[#11528f] underline" href={resource.href}>{resource.title}</a></li>)}</ul>
      </section>}
      <section className="text-sm text-slate-600 mt-8">
        <h2 className="text-base font-semibold">Genel başvuru kaynakları</h2>
        <ul className="pl-5 space-y-1">{GUIDE_REFERENCES.map(reference => <li key={reference.href}><a href={reference.href} target="_blank" rel="noopener noreferrer" className="text-[#11528f] underline">{reference.title}</a></li>)}</ul>
      </section>

      <section className="mt-8 mb-4 border-t border-slate-200 pt-5">
        <h2 className="text-xl font-bold mb-3">Diğer bölümler</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {GUIDE_SECTIONS.filter(item => item.id !== section.id).map(item => <a key={item.id} href={guideUrl(item.id)} className="rounded-xl border border-slate-200 p-3 hover:bg-blue-50 text-[#11528f] font-medium text-sm">{item.title}</a>)}
        </div>
      </section>
    </PageContainer>
  );
}
