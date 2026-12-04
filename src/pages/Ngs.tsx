import React, { useRef, useState } from 'react';
import { PageContainer } from '../components/PageContainer';
import { APP_DATA, NGS_DNA_GENES, NGS_RNA_GENES, buildNgsPrompt } from '../data/ngsPanelData';
import { Search, Dna, Microscope, FileText, Download, X, Info } from 'lucide-react';

const dnaSet = new Set(APP_DATA.dnaGenes);
const rnaSet = new Set(APP_DATA.rnaGenes);
const allGenes = Array.from(new Set([...APP_DATA.dnaGenes, ...APP_DATA.rnaGenes])).sort((a, b) => a.localeCompare(b));
const cancerMap = { ...APP_DATA.cancerMap };

const norm = (x: string) => {
  return (x || '').toString().trim().toUpperCase().replace(/İ/g, 'I');
};

export function Ngs() {
  const [search, setSearch] = useState('');
  const [panelFilter, setPanelFilter] = useState<'all' | 'dna' | 'rna'>('all');
  const [cancerFilter, setCancerFilter] = useState<string>('all');
  const [selectedGene, setSelectedGene] = useState<string | null>(null);
  const [oncologyRequest, setOncologyRequest] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  const promptRef = useRef<HTMLTextAreaElement>(null);
  const aiPrompt = buildNgsPrompt(oncologyRequest);

  const copyAiPrompt = async () => {
    setCopyStatus('');
    try {
      await navigator.clipboard.writeText(aiPrompt);
      setCopyStatus('İstem kopyalandı. Kullandığınız yapay zekâya yapıştırabilirsiniz.');
    } catch {
      promptRef.current?.focus();
      promptRef.current?.select();
      setCopyStatus('Otomatik kopyalama yapılamadı. Seçili metni Ctrl+C veya cihazınızın kopyalama komutuyla kopyalayın.');
    }
  };

  const clearFilters = () => {
    setSearch('');
    setPanelFilter('all');
    setCancerFilter('all');
  };

  const getCancerGenes = (selected: string) => {
    return selected === 'all' ? null : new Set(cancerMap[selected as keyof typeof cancerMap] || []);
  };

  const geneMatches = (g: string) => {
    if (search && !norm(g).includes(norm(search))) return false;
    const cset = getCancerGenes(cancerFilter);
    if (cset && !cset.has(g)) return false;
    return true;
  };

  const dnaFiltered = panelFilter === 'rna' ? [] : NGS_DNA_GENES.filter(geneMatches);
  const rnaFiltered = panelFilter === 'dna' ? [] : NGS_RNA_GENES.filter(geneMatches);

  const selectedCancerCount = cancerFilter === 'all' ? allGenes.length : (cancerMap[cancerFilter as keyof typeof cancerMap] || []).length;

  // Gene Details helper
  const getGeneDetails = (g: string) => {
    const inDNA = dnaSet.has(g);
    const inRNA = rnaSet.has(g);
    const baseInfo = APP_DATA.geneInfo[g as keyof typeof APP_DATA.geneInfo] || '';

    let info = baseInfo;
    if (!info) {
      if (inDNA && inRNA) {
        info = 'Bu gen kanser biyolojisinde hem DNA düzeyindeki değişiklikler hem de RNA düzeyindeki füzyon/yeniden düzenlenmeler açısından değerlendirilebilen panel genlerinden biridir. Klinik anlamı, saptanan değişikliğin tipine ve tümör bağlamına göre yorumlanır.';
      } else if (inDNA) {
        info = 'Bu gen Pan-Kanser DNA paneli kapsamında tümör dokusundaki somatik değişiklikler açısından değerlendirilir. Saptanan varyantın patojenite sınıfı, varyant allel frekansı, okuma derinliği ve tümör tipi birlikte yorumlanır.';
      } else if (inRNA) {
        info = 'Bu gen RNA füzyon paneli kapsamında füzyon/yeniden düzenlenme açısından değerlendirilir. Pozitif sonuçta füzyon partneri, destekleyen okuma sayısı ve tümör tipi klinik yorum için birlikte dikkate alınır.';
      } else {
        info = 'Bu gen mevcut panel listelerinde yer almıyor gibi görünmektedir.';
      }
    }

    let panelText = '';
    let reportText = '';
    if (inDNA && inRNA) {
      panelText = 'Bu gen hem Pan-Kanser DNA Paneli hem de RNA Füzyon Paneli kapsamındadır.';
      reportText = 'Aynı gen iki panelde görünse bile raporlanan bulgu türü farklıdır. DNA raporunda SNV/indel varyantları, uygun hedeflerde kopya sayısı değişiklikleri ve seçili yapısal değişiklikler değerlendirilir. RNA füzyon raporunda ise genin füzyon/yeniden düzenlenme transkriptleri araştırılır. Bu nedenle DNA ve RNA sonuçları ayrı başlıklarla raporlanmalı, pozitiflikler birbirinin yerine kullanılmamalıdır.';
    } else if (inDNA) {
      panelText = 'Bu gen Pan-Kanser DNA Paneli kapsamındadır.';
      reportText = 'DNA raporunda bu gen için saptanan klinik anlamlı varyantlar varsa gen adı, varyant adı, allel frekansı, okuma derinliği, patojenite sınıfı ve klinik yorumla birlikte verilir. Varyant saptanmazsa gen, panel kapsamındaki negatif değerlendirme içinde yer alır.';
    } else if (inRNA) {
      panelText = 'Bu gen RNA Füzyon Paneli kapsamındadır.';
      reportText = 'RNA füzyon raporunda bu gen için klinik anlamlı füzyon/yeniden düzenlenme varlığı araştırılır. Pozitif olgularda füzyon partneri ve destekleyen okuma sayısı raporlanır; negatif olgularda panel kapsamındaki genlerde raporlanabilir füzyon saptanmadığı belirtilir.';
    } else {
      panelText = 'Bu gen mevcut panel listelerinde yer almıyor gibi görünmektedir.';
      reportText = 'Gen adını yazım açısından kontrol ediniz veya panel listesi güncel dosya ile karşılaştırılmalıdır.';
    }

    return { inDNA, inRNA, info, panelText, reportText };
  };

  const modalDetails = selectedGene ? getGeneDetails(selectedGene) : null;

  return (
    <PageContainer className="bg-slate-50/50 min-h-screen dark:bg-slate-900/10">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#06255b] via-[#0b6ecb] to-[#0ea5a5] text-white p-8 md:p-12 mb-8 shadow-xl">
        <div className="absolute inset-0 bg-black/10" />
        <div className="absolute -top-16 -right-16 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight">
              DNA ve RNA Gen Arama
            </h1>
            <p className="text-lg text-teal-50/90 font-medium max-w-2xl">
              SDÜ Patoloji Laboratuvarı DNA ve RNA Füzyon Paneli Gen Arama ve Filtreleme Uygulaması
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="bg-white/10 border border-white/20 rounded-2xl p-4 backdrop-blur-md text-center sm:text-left min-w-[200px]">
              <span className="text-xs text-teal-100/80 block uppercase tracking-wider font-bold">Toplam Kapsam</span>
              <span className="text-3xl font-black block mt-1">{NGS_DNA_GENES.length} + {NGS_RNA_GENES.length}</span>
              <span className="text-xs text-teal-100 block font-semibold mt-1">Listelenen benzersiz DNA & RNA gen adı</span>
            </div>
          </div>
        </div>
      </div>

      {/* PDF Afiş Linki */}
      <a
        href="/ngs_afis.pdf"
        target="_blank"
        rel="noopener noreferrer"
        className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 bg-gradient-to-r from-red-500/10 to-amber-500/10 border border-red-500/20 rounded-2xl hover:from-red-500/15 hover:to-amber-500/15 transition-all group mb-8 shadow-sm cursor-pointer"
      >
        <div className="flex items-center gap-4">
          <div className="p-3 bg-red-600 text-white rounded-2xl group-hover:scale-105 transition-transform shadow-md">
            <FileText size={26} />
          </div>
          <div>
            <h4 className="font-bold text-slate-800 dark:text-slate-100 text-lg">SDÜ Patoloji NGS Rehberi & Afişi</h4>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">Yeni patoloji NGS tetkik listesi, panel rehberi ve bilgilendirme afişini PDF olarak indirin veya inceleyin.</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl font-bold text-sm shadow-md hover:bg-red-700 transition-colors self-stretch sm:self-auto justify-center">
          <Download size={16} />
          <span>Afişi İndir (PDF)</span>
        </div>
      </a>

      {/* AI prompt: no API calls, no patient data storage */}
      <section id="yz-panel-kapsami" aria-labelledby="yz-panel-title" className="rounded-3xl border border-sky-200 dark:border-sky-800 bg-white dark:bg-slate-800 p-5 md:p-7 mb-8 shadow-sm">
        <div className="flex items-center gap-3 mb-3">
          <div className="p-3 rounded-2xl bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300"><FileText size={24} /></div>
          <h2 id="yz-panel-title" className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-slate-100">Onkoloğumun istediği testler bu panelde var mı?</h2>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300 mb-4 leading-relaxed">İstenen gen, mutasyon, füzyon veya biyobelirteçleri aşağıya yazın. Hazırlanan istemi ChatGPT, Gemini, Claude veya kullandığınız başka bir yapay zekâya yapıştırın. İstem, bu sayfanın bağlantısını ve güncel sayfa gen listelerini içerir.</p>
        <label htmlFor="oncology-request" className="block text-sm font-bold text-slate-700 dark:text-slate-200 mb-2">Onkoloji istemi (isteğe bağlı)</label>
        <textarea id="oncology-request" value={oncologyRequest} maxLength={3000} rows={3} onChange={(e) => { setOncologyRequest(e.target.value); setCopyStatus(''); }} placeholder="Örn. Akciğer adenokarsinomu: EGFR, ALK, ROS1, BRAF V600E, MET ekzon 14 atlama, PD-L1..." className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 p-3 text-sm focus:ring-2 focus:ring-sky-500/30" />
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4">Ad, soyad, kimlik numarası, protokol numarası veya kişiyi tanımlayan başka bilgi girmeyin. Bu alan yalnızca tarayıcıda istem oluşturur; site verileri bir YZ servisine otomatik göndermez.</p>
        <label htmlFor="ngs-ai-prompt" className="block text-sm font-bold text-slate-700 dark:text-slate-200 mb-2">Hazır yapay zekâ istemi (prompt)</label>
        <textarea id="ngs-ai-prompt" ref={promptRef} value={aiPrompt} readOnly rows={5} className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 p-3 text-sm leading-relaxed" />
        <div className="flex flex-wrap items-center gap-3 mt-3">
          <button type="button" onClick={copyAiPrompt} className="rounded-xl bg-[#0b6ecb] hover:bg-blue-700 text-white py-2.5 px-4 font-bold text-sm">YZ istemini kopyala</button>
          <a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer" className="rounded-xl border border-slate-200 dark:border-slate-600 py-2.5 px-4 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700">ChatGPT'yi aç</a>
          <a href="/ngs/panel-kapsami.txt" target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-sky-700 dark:text-sky-300 underline underline-offset-4">YZ için panel kapsamı (metin)</a>
        </div>
        <p role="status" aria-live="polite" className="text-sm text-slate-600 dark:text-slate-300 mt-2">{copyStatus}</p>
        <p className="text-xs text-slate-600 dark:text-slate-300 mt-3 leading-relaxed"><strong>Önemli:</strong> Genin panel listesinde bulunması, istenen her varyant veya testin teknik olarak karşılandığını göstermez. Yapay zekâ yanıtı ön bilgilendirme amaçlıdır; kesin kapsam ve örnek uygunluğu laboratuvardan doğrulanmalıdır.</p>
      </section>

      {/* Search & Filter Toolbar */}
      <div className="bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/60 rounded-3xl p-5 md:p-6 shadow-md sticky top-4 z-20 backdrop-blur-lg mb-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-5 space-y-2">
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">GEN ARA</label>
            <div className="relative">
              <Search className="absolute left-4 top-3.5 text-slate-400" size={18} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Örn: EGFR, KRAS, ALK, BRCA1, NTRK..."
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl pl-11 pr-4 py-3 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all font-medium"
              />
            </div>
          </div>

          <div className="md:col-span-3 space-y-2">
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">PANEL</label>
            <select
              value={panelFilter}
              onChange={(e) => setPanelFilter(e.target.value as any)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-slate-800 dark:text-slate-100 font-medium focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
            >
              <option value="all">DNA + RNA</option>
              <option value="dna">Sadece DNA</option>
              <option value="rna">Sadece RNA füzyon</option>
            </select>
          </div>

          <div className="md:col-span-3 space-y-2">
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">KANSER TÜRÜ FİLTRESİ</label>
            <select
              value={cancerFilter}
              onChange={(e) => setCancerFilter(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-3 text-slate-800 dark:text-slate-100 font-medium focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-all"
            >
              <option value="all">Tüm kanser türleri</option>
              {Object.keys(cancerMap).map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="md:col-span-1">
            <button
              onClick={clearFilters}
              className="w-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-650 text-slate-700 dark:text-slate-200 font-bold py-3 px-4 rounded-2xl transition-colors cursor-pointer text-sm"
            >
              Temizle
            </button>
          </div>
        </div>

        {/* Chips */}
        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-slate-100 dark:border-slate-700/50">
          <button
            onClick={() => setCancerFilter('all')}
            className={`px-4 py-2 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
              cancerFilter === 'all'
                ? 'bg-gradient-to-r from-teal-500 to-sky-600 text-white shadow-sm'
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 text-slate-600 dark:text-slate-350'
            }`}
          >
            Tümü
          </button>
          {Object.keys(cancerMap).map((c) => (
            <button
              key={c}
              onClick={() => setCancerFilter(c)}
              className={`px-4 py-2 rounded-full text-xs font-extrabold transition-all cursor-pointer ${
                cancerFilter === c
                  ? 'bg-gradient-to-r from-teal-500 to-sky-600 text-white shadow-sm'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 text-slate-600 dark:text-slate-350'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-2xl p-4 shadow-sm flex flex-col justify-between">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">Toplam DNA Geni</span>
          <span className="text-2xl font-black text-[#06255b] dark:text-[#0b6ecb] mt-1">{NGS_DNA_GENES.length}</span>
        </div>
        <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-2xl p-4 shadow-sm flex flex-col justify-between">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">Toplam RNA Geni</span>
          <span className="text-2xl font-black text-[#0ea5a5] mt-1">{NGS_RNA_GENES.length}</span>
        </div>
        <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-2xl p-4 shadow-sm flex flex-col justify-between">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">Görünen Sonuç</span>
          <span className="text-2xl font-black text-slate-800 dark:text-slate-100 mt-1">{dnaFiltered.length + rnaFiltered.length}</span>
        </div>
        <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 rounded-2xl p-4 shadow-sm flex flex-col justify-between">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">Kanser Türü Filtresi</span>
          <span className="text-base font-bold text-slate-800 dark:text-slate-100 mt-2 truncate">
            {cancerFilter === 'all' ? 'Aktif Filtre Yok' : `${cancerFilter} (${selectedCancerCount} Gen)`}
          </span>
        </div>
      </div>

      {/* Main List Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* DNA Column */}
        {panelFilter !== 'rna' && (
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-3xl overflow-hidden shadow-md">
            <div className="bg-gradient-to-r from-[#079586] to-[#0bc0cf] text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Dna className="w-5 h-5 animate-pulse" />
                <h2 className="text-xl font-bold">Pan-Kanser DNA Paneli</h2>
              </div>
              <span className="bg-white/20 border border-white/30 text-white font-extrabold px-3 py-1 rounded-full text-sm">
                {dnaFiltered.length} gen
              </span>
            </div>
            <div className="p-4 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2 max-h-[620px] overflow-y-auto">
              {dnaFiltered.length === 0 ? (
                <div className="col-span-full py-12 text-center text-slate-400 font-semibold">
                  Bu filtreyle DNA geni bulunamadı.
                </div>
              ) : (
                dnaFiltered.map((g) => {
                  const inRNA = rnaSet.has(g);
                  return (
                    <button
                      key={g}
                      onClick={() => setSelectedGene(g)}
                      className="group relative border border-slate-100 dark:border-slate-700 bg-gradient-to-b from-white to-slate-50/50 dark:from-slate-800 dark:to-slate-800/80 hover:border-teal-500 rounded-xl p-3 text-center transition-all duration-150 hover:shadow-md cursor-pointer"
                    >
                      <span className="font-extrabold text-sm text-slate-700 dark:text-slate-200 group-hover:text-teal-650 transition-colors">
                        {g}
                      </span>
                      <div className="absolute top-1 right-1 flex gap-0.5">
                        <div className="w-2 h-2 rounded-full bg-teal-500" title="DNA" />
                        {inRNA && <div className="w-2 h-2 rounded-full bg-sky-500" title="RNA" />}
                      </div>
                      <span className="block text-[9px] font-bold text-slate-400 mt-1 uppercase tracking-wider">
                        {inRNA ? 'DNA + RNA' : 'DNA'}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* RNA Column */}
        {panelFilter !== 'dna' && (
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-3xl overflow-hidden shadow-md">
            <div className="bg-gradient-to-r from-[#0b47ad] to-[#0a8be5] text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Microscope className="w-5 h-5 animate-pulse" />
                <h2 className="text-xl font-bold">RNA Füzyon Paneli</h2>
              </div>
              <span className="bg-white/20 border border-white/30 text-white font-extrabold px-3 py-1 rounded-full text-sm">
                {rnaFiltered.length} gen
              </span>
            </div>
            <div className="p-4 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2 max-h-[620px] overflow-y-auto">
              {rnaFiltered.length === 0 ? (
                <div className="col-span-full py-12 text-center text-slate-400 font-semibold">
                  Bu filtreyle RNA füzyon geni bulunamadı.
                </div>
              ) : (
                rnaFiltered.map((g) => {
                  const inDNA = dnaSet.has(g);
                  return (
                    <button
                      key={g}
                      onClick={() => setSelectedGene(g)}
                      className="group relative border border-slate-100 dark:border-slate-700 bg-gradient-to-b from-white to-slate-50/50 dark:from-slate-800 dark:to-slate-800/80 hover:border-sky-500 rounded-xl p-3 text-center transition-all duration-150 hover:shadow-md cursor-pointer"
                    >
                      <span className="font-extrabold text-sm text-slate-700 dark:text-slate-200 group-hover:text-sky-650 transition-colors">
                        {g}
                      </span>
                      <div className="absolute top-1 right-1 flex gap-0.5">
                        {inDNA && <div className="w-2 h-2 rounded-full bg-teal-500" title="DNA" />}
                        <div className="w-2 h-2 rounded-full bg-sky-500" title="RNA" />
                      </div>
                      <span className="block text-[9px] font-bold text-slate-400 mt-1 uppercase tracking-wider">
                        {inDNA ? 'DNA + RNA' : 'RNA'}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* Info Sections */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-extrabold text-[#06255b] dark:text-[#0b6ecb] mb-3 flex items-center gap-2">
            <Info size={18} />
            <span>Uygulama ne gösterir?</span>
          </h3>
          <ul className="list-disc pl-5 text-sm text-slate-650 dark:text-slate-350 space-y-2 font-medium">
            <li>DNA ve RNA füzyon genleri yazdıkça anlık filtrelenir.</li>
            <li>Panel ve kanser türü filtresiyle gen listesi pratik olarak daraltılabilir.</li>
            <li>Gen adına tıklanınca hangi panelde yer aldığı ve kısa klinik bilgi açılır.</li>
          </ul>
        </div>

        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-extrabold text-[#06255b] dark:text-[#0b6ecb] mb-3 flex items-center gap-2">
            <Info size={18} />
            <span>Raporlama mantığı</span>
          </h3>
          <p className="text-sm text-slate-650 dark:text-slate-350 leading-relaxed font-medium">
            <b>DNA paneli</b> geniş genomik profilleme, TMB, MSI ve HRD değerlendirmesi için; <b>RNA füzyon paneli</b> ise füzyon / yeniden düzenlenme analizi için ayrı yorumlanır.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/60 rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-extrabold text-[#06255b] dark:text-[#0b6ecb] mb-3 flex items-center gap-2">
            <Info size={18} />
            <span>TMB / MSI / HRD nedir?</span>
          </h3>
          <ul className="list-disc pl-5 text-sm text-slate-650 dark:text-slate-350 space-y-2 font-medium">
            <li><b>TMB:</b> Tümördeki mutasyon yükünü gösterir; immünoterapi uygunluğu açısından yardımcı olabilir.</li>
            <li><b>MSI:</b> Mikrosatellit instabilitesini gösterir; MMR bozukluğu ve immünoterapi yanıtı ile ilişkilidir.</li>
            <li><b>HRD:</b> Homolog rekombinasyon yetersizliğini gösterir; DNA tamir kusuru ve PARP inhibitörü seçenekleri açısından önemlidir.</li>
          </ul>
        </div>
      </div>

      {/* Notice Card */}
      <div className="border-l-4 border-teal-500 bg-teal-50 dark:bg-teal-950/20 rounded-2xl p-4 mb-6 shadow-sm">
        <span className="font-extrabold text-teal-800 dark:text-teal-450 block text-sm">Not</span>
        <p className="text-sm text-teal-900/90 dark:text-teal-100/90 mt-1 font-medium leading-relaxed">
          Kanser türü filtresi yalnızca listeyi pratik olarak daraltmak için kullanılır. Gen bilgi kartlarında organ odak listeleri gösterilmez; kartlarda genin hangi panelde yer aldığı ve klinik bilgi verilir.
        </p>
      </div>

      {/* Panel Approach Note */}
      <div className="border border-cyan-500/20 border-l-4 border-l-cyan-500 bg-gradient-to-r from-cyan-500/10 to-transparent rounded-2xl p-5 mb-8 shadow-sm">
        <span className="font-extrabold text-cyan-800 dark:text-cyan-405 block text-sm uppercase tracking-wider">Panel yaklaşımı:</span>
        <p className="text-sm text-cyan-900/90 dark:text-cyan-100/90 mt-1.5 font-medium leading-relaxed">
          Pan-Kanser DNA Paneli tüm uygun tümör örneklerinde aynı geniş panel yaklaşımıyla çalışılır; bu sayfadaki listede {NGS_DNA_GENES.length} benzersiz DNA gen adı yer alır. Tümör tipi ayrı bir DNA paneli seçimi için değil, rapor yorumunda klinik önceliklendirme için kullanılır.
        </p>
      </div>

      {/* External Link Footer */}
      <div className="text-center py-6 border-t border-slate-200 dark:border-slate-700/50 mt-10">
        <span className="text-slate-500 dark:text-slate-400 text-sm font-semibold">
          Panel içerikleri:{' '}
          <a
            href="https://metinciris.github.io/sdu_panel/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sky-650 hover:text-sky-700 dark:text-sky-405 dark:hover:text-sky-350 hover:underline font-extrabold"
          >
            metinciris.github.io/sdu_panel/
          </a>
        </span>
      </div>

      {/* Gene Details Modal */}
      {selectedGene && modalDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-800 rounded-3xl overflow-hidden shadow-2xl max-w-2xl w-full border border-slate-100 dark:border-slate-750">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#06255b] to-[#0ea5a5] text-white px-6 py-4 flex items-center justify-between">
              <h2 className="text-2xl font-black">{selectedGene}</h2>
              <button
                onClick={() => setSelectedGene(null)}
                className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                aria-label="Kapat"
              >
                <X size={20} />
              </button>
            </div>
            {/* Modal Body */}
            <div className="p-6 space-y-6">
              <div className="flex flex-wrap gap-2">
                {modalDetails.inDNA && (
                  <span className="px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-400 border border-teal-200/50">
                    Pan-Kanser DNA Paneli
                  </span>
                )}
                {modalDetails.inRNA && (
                  <span className="px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-sky-50 dark:bg-sky-950/30 text-sky-700 dark:text-sky-400 border border-sky-200/50">
                    RNA Füzyon Paneli
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Hangi Panelde?</h4>
                  <p className="text-sm text-slate-800 dark:text-slate-200 font-medium leading-relaxed">{modalDetails.panelText}</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Kısa Klinik Bilgi</h4>
                  <p className="text-sm text-slate-800 dark:text-slate-200 font-medium leading-relaxed">{modalDetails.info}</p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 sm:col-span-2">
                  <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Raporlama Yaklaşımı</h4>
                  <p className="text-sm text-slate-800 dark:text-slate-200 font-medium leading-relaxed">{modalDetails.reportText}</p>
                </div>
              </div>
            </div>
            {/* Modal Footer */}
            <div className="bg-slate-50 dark:bg-slate-900/50 px-6 py-4 flex justify-end border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setSelectedGene(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-650 text-slate-800 dark:text-slate-100 text-sm font-bold transition-colors cursor-pointer"
              >
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </PageContainer>
  );
}
