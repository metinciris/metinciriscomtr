import { useEffect, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, BookOpen, Bookmark, FileText, Info, ListTree } from 'lucide-react';
import { PageContainer } from '../components/PageContainer';
import { GUIDE_ROOT, GUIDE_NOTICE, GUIDE_REFERENCES, GUIDE_SECTIONS, guideUrl, type GuideSection } from '../data/pathologyGuide';
import { relatedGuideTopics } from '../utils/pathologyGuideRelated.js';

interface ArticleLink { number: number; title: string; path: string; primaryRank?: number }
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

  // A direct topic link may initially scroll before the fetched articles
  // expand the preceding sections. Correct the anchor once the final list
  // is rendered, while preserving ordinary scrolling for unanchored visits.
  useEffect(() => {
    if (!groups && !failed) return;
    const topicId = window.location.hash.slice(1);
    if (!section.topics.some(topic => topic.id === topicId)) return;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(topicId)?.scrollIntoView({ block: 'start', behavior: 'instant' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [groups, failed, section.topics]);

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
          <p className="inline-flex items-center gap-2 bg-white/15 rounded-full px-3 py-1 text-sm mb-4"><BookOpen size={16} /> {section.other ? 'Diğer Patoloji Alanları · Okuma rehberi' : 'Patoloji okuma rehberi'}</p>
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

      <div className="mb-5">
        <div className="flex items-center gap-3 mb-2">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#11528f] text-white"><ListTree size={22} aria-hidden="true" /></span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 m-0">Konular ve ilgili yazılar</h2>
        </div>
        <p className="text-sm text-slate-600 mb-0">Temel okumalar sabit bir sırada, diğer ilgili blog yazıları ise alfabetik olarak yer alır.</p>
      </div>
      <nav className="mb-7 rounded-2xl border border-blue-100 bg-blue-50/70 p-4 sm:p-5" aria-label="Bölüm konuları">
        <p className="text-xs font-bold tracking-wider text-[#11528f] uppercase mb-3">İçindekiler · konuya git</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {section.topics.map((topic, index) => (
            <a key={topic.id} href={'#' + topic.id} className="group flex items-center gap-3 rounded-xl border border-blue-100 bg-white px-3 py-2.5 text-sm font-semibold text-[#11528f] hover:border-blue-300 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#11528f]">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-100 text-xs font-bold shrink-0" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <span className="flex-1 min-w-0">{topic.title}</span>
              <ArrowDown size={16} aria-hidden="true" className="shrink-0 opacity-80 transition-transform group-hover:translate-y-0.5 motion-reduce:transform-none" />
            </a>
          ))}
        </div>
      </nav>
      {failed && <p role="status" className="bg-amber-50 rounded-xl p-3 text-amber-800">Blog bağlantıları şu anda alınamadı. <a href="/blog/" className="underline">Blog arşivine git</a>.</p>}
      {!groups && !failed && <p role="status" className="text-slate-500">İlgili yazılar yükleniyor…</p>}
      <div className="space-y-7">
        {section.topics.map((topic, index) => {
          const articles = groups?.find(group => group.id === topic.id)?.articles ?? [];
          const primary = articles.filter(article => article.primaryRank != null);
          const other = articles.filter(article => article.primaryRank == null);
          const related = relatedGuideTopics(GUIDE_SECTIONS, section.id, topic.id, guideUrl);
          return (
            <section key={topic.id} id={topic.id} className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm" aria-labelledby={`${topic.id}-heading`}>
              <div className="border-t-4 border-b border-b-blue-100 bg-gradient-to-br from-blue-50 to-white p-5 sm:p-6" style={{ borderTopColor: section.card?.color ?? '#11528f' }}>
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="rounded-md bg-[#11528f] px-2.5 py-1 text-xs font-bold text-white tracking-wide">KONU {String(index + 1).padStart(2, '0')}</span>
                  {groups && <span className="rounded-full border border-blue-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#11528f]">{articles.length} yazı</span>}
                </div>
                <h3 id={`${topic.id}-heading`} className="text-xl sm:text-2xl font-bold text-slate-900 mb-2">{topic.title}</h3>
                <p className="text-sm sm:text-base leading-relaxed text-slate-600 m-0">{topic.description}</p>
              </div>
              {articles.length > 0 ? (
                <div className="p-3 sm:p-5">
                  {primary.length > 0 && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3 sm:p-4 mb-4">
                      <p className="flex items-center gap-2 text-sm font-bold text-[#11528f] tracking-wide mb-3">
                        <Bookmark size={17} className="text-amber-700" aria-hidden="true" /> Temel okuma
                      </p>
                      <GuideArticleList articles={primary} primary />
                    </div>
                  )}
                  {other.length > 0 && (
                    <>
                      <p className="flex items-center gap-2 px-1 text-xs font-bold text-slate-500 tracking-wider uppercase mb-3"><BookOpen size={15} aria-hidden="true" /> {primary.length ? 'Diğer ilgili yazılar' : 'İlgili blog yazıları'}</p>
                      <GuideArticleList articles={other} />
                    </>
                  )}
                </div>
              ) : groups && <div className="flex items-start gap-3 p-5 sm:p-6 text-slate-500"><BookOpen size={20} className="shrink-0 mt-0.5 text-slate-400" aria-hidden="true" /><p className="text-sm m-0">Bu konuda bağlantılı blog yazısı henüz yok. Yeni yazılarla bölüm genişleyecek.</p></div>}
              {related.length > 0 && (
                <nav aria-labelledby={`${topic.id}-related-heading`} data-guide-related="true" className="border-t border-blue-100 bg-blue-50/50 px-4 py-4 sm:px-5">
                  <h4 id={`${topic.id}-related-heading`} className="flex items-center gap-2 text-sm font-bold text-[#11528f] mb-3"><ListTree size={16} aria-hidden="true" /> İlgili konular</h4>
                  <ul className="grid list-none grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2 p-0 m-0">
                    {related.map(link => (
                      <li key={link.href}>
                        <a href={link.href} className="group flex h-full items-center gap-2 rounded-lg border border-blue-100 bg-white px-3 py-2.5 text-[#11528f] hover:border-blue-300 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#11528f]">
                          <span className="flex-1 min-w-0">
                            <span className="block text-[11px] text-slate-500 leading-snug mb-0.5">{link.sectionTitle}</span>
                            <span className="block break-words text-sm font-semibold leading-snug group-hover:underline">{link.topicTitle}</span>
                          </span>
                          <ArrowRight size={15} className="shrink-0" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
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

function GuideArticleList({ articles, primary = false }: { articles: ArticleLink[]; primary?: boolean }) {
  const List = primary ? 'ol' : 'ul';
  return (
    <List data-guide-reading={primary ? 'primary' : 'other'} className="list-none m-0 p-0 space-y-2">
      {articles.map((article, index) => (
        <li key={article.number}>
          <a href={article.path} className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:p-4 hover:bg-blue-50 hover:border-blue-300 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#11528f]">
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#11528f] ${primary ? 'bg-amber-100 font-bold text-sm' : 'bg-blue-50 group-hover:bg-blue-100'}`} aria-hidden="true">
              {primary ? index + 1 : <FileText size={19} />}
            </span>
            <span className="flex-1 min-w-0 break-words text-sm sm:text-base font-semibold leading-relaxed text-[#11528f] group-hover:underline decoration-1 underline-offset-2">{article.title}</span>
            <span aria-hidden="true" className="flex shrink-0 items-center gap-1 rounded-lg bg-[#11528f] px-2.5 py-1.5 text-xs font-semibold text-white group-hover:bg-[#0c3968]">Oku <ArrowRight size={14} /></span>
          </a>
        </li>
      ))}
    </List>
  );
}
