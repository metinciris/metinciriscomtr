import { useState, useMemo } from 'react';
import { EditorialNotice } from '../components/EditorialNotice';
import { PageContainer } from '../components/PageContainer';
import { Search, Book, HelpCircle, AlertTriangle, ArrowRight, Microscope, Info, ExternalLink, Hash, CheckCircle2, ShieldCheck, Wand2, X } from 'lucide-react';
import { TERMS, FAQS } from '../data/patolojiSozluguData';
import { searchGlossary, matchGlossaryReport, type ReportMatch } from '../data/patolojiSozluguLogic';

interface PatolojiSozluguProps {
    onNavigate?: (page: string) => void;
}

export function PatolojiSozlugu({ onNavigate }: PatolojiSozluguProps) {
    // Akıllı aramadan sözlük maddesine doğrudan geçiş (?q=...).
    const [searchQuery, setSearchQuery] = useState(() =>
        new URLSearchParams(window.location.search).get('q')?.slice(0, 120) || ''
    );
    const [reportText, setReportText] = useState('');
    const [matchedTerms, setMatchedTerms] = useState<ReportMatch[]>([]);
    const [category, setCategory] = useState('');
    const [hasAnalyzed, setHasAnalyzed] = useState(false);

    const handleNavigate = (page: string) => {
        if (onNavigate) {
            onNavigate(page);
        } else {
            window.location.hash = page;
        }
    };

    const categories = useMemo(() => [...new Set(TERMS.map(t => t.category).filter(Boolean))].sort((a, b) => a!.localeCompare(b!, 'tr')), []);
    const filteredTerms = useMemo(() => searchGlossary(TERMS, searchQuery, category), [searchQuery, category]);
    const faqs = FAQS;
    const updateReport = (value: string) => {
        setReportText(value);
        setHasAnalyzed(false);
        setMatchedTerms([]);
    };
    const analyzeReport = () => {
        if (!reportText.trim()) return;
        setMatchedTerms(matchGlossaryReport(TERMS, reportText));
        setHasAnalyzed(true);
    };

    return (
        <PageContainer>
            {/* Hero Section */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#8E44AD] via-[#9B59B6] to-[#A569BD] text-white p-6 sm:p-10 md:p-14 mb-6 shadow-xl">
                <div className="absolute top-0 right-0 p-8 opacity-10 transform translate-x-1/4 -translate-y-1/4">
                    <Book size={300} />
                </div>
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-white/20 rounded-lg backdrop-blur-md">
                            <Microscope className="w-6 h-6" />
                        </div>
                        <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-bold tracking-wider uppercase">Hasta Bilgilendirme</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black mb-4 leading-tight">
                        Patoloji Sözlüğü
                    </h1>
                    <p className="text-lg md:text-xl text-white/90 max-w-2xl font-medium">
                        Patoloji raporlarında karşılaşılan {TERMS.length} terimin sade açıklamaları ve merak edilen sorular.
                    </p>
                </div>
            </div>

            <div className="flex flex-wrap gap-3 mb-6" aria-label="Sözlük kısayolları">
                <a href="#rapor-terimleri" className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-indigo-50 text-indigo-700 font-bold no-underline"><Wand2 size={18} aria-hidden="true" /> Rapordaki terimleri bul</a>
                <a href="#sozluk-terimleri" className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#f5edf9] text-[#6d3285] font-bold no-underline"><Search size={18} aria-hidden="true" /> Sözlükte ara</a>
            </div>

            {/* Critical Disclaimer */}
            <div className="bg-amber-50 border-l-4 border-amber-500 p-4 sm:p-6 rounded-2xl mb-8 shadow-sm">
                <div className="flex items-start gap-3">
                    <div className="bg-amber-100 p-2 rounded-full flex-shrink-0 mt-1">
                        <AlertTriangle className="text-amber-600 w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-amber-900 text-xl font-bold mb-2">Rapor bir bütündür</h2>
                        <p className="text-amber-800 text-base leading-relaxed">
                            Bu sözlük ve terim bulma aracı yalnızca genel bilgilendirme içindir. Bir terimin raporda geçmesi, o bulgunun saptandığı anlamına gelmez. Örneğin “malignite izlenmedi” ile “malignite saptandı” aynı şey değildir. Rapor bir bütün olarak değerlendirilir.
                            <strong className="block mt-2 font-semibold"> Sonuçlarınızı mutlaka biyopsiyi alan ve tedavinizi planlayan doktorunuzla görüşmelisiniz.</strong>
                        </p>
                    </div>
                </div>
            </div>

            {/* Smart Report Analyzer Section */}
            <div id="rapor-terimleri" className="scroll-mt-24 bg-white rounded-3xl p-4 sm:p-8 shadow-md border border-slate-200 mb-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                            <Wand2 size={28} />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800 m-0">Rapordaki Terimleri Bul ve Açıkla</h2>
                            <p className="text-slate-500 mt-1">Raporda geçen sözcükleri ve geçtikleri yerleri görün. Bu araç tanı koymaz, sonuçları olumlu ya da olumsuz olarak yorumlamaz.</p>
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl border border-emerald-100 shadow-sm text-sm font-medium">
                        <ShieldCheck size={18} className="flex-shrink-0" />
                        <span>Eşleştirme tarayıcınızda yapılır. Rapor metni kalıcı olarak saklanmaz ve sunucuya gönderilmez.</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Input Area */}
                    <div className="space-y-4">
                        <label htmlFor="reportInput" className="block font-bold text-slate-700">
                            İncelemek istediğiniz rapor metni:
                        </label>
                        <p id="reportPrivacy" className="text-sm text-slate-600 m-0">Ad, T.C. kimlik numarası, dosya numarası veya diğer kişisel bilgileri silerek yalnızca incelemek istediğiniz bölümü yapıştırın (en fazla 30.000 karakter).</p>
                        <textarea
                            id="reportInput"
                            value={reportText}
                            onChange={(e) => updateReport(e.target.value)}
                            maxLength={30000}
                            aria-describedby="reportPrivacy"
                            autoComplete="off"
                            spellCheck={false}
                            placeholder="Örnek: Cerrahi sınırlar negatif. Ki-67 boyaması değerlendirildi."
                            className="w-full h-48 md:h-64 p-4 rounded-2xl border-2 border-slate-200 bg-slate-50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none transition-all"
                        ></textarea>
                        {reportText.length === 30000 && <p className="text-sm font-semibold text-amber-800" role="status">Karakter sınırına ulaşıldı. Daha uzun metinler için raporun ilgili bölümlerini ayrı ayrı inceleyin.</p>}
                        <div className="flex flex-col sm:flex-row gap-2">
                        <button
                            type="button"
                            onClick={analyzeReport}
                            disabled={!reportText.trim()}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-colors shadow-md shadow-indigo-600/20 flex items-center justify-center gap-2"
                        >
                            <Wand2 size={20} />
                            Terimleri Bul
                        </button>
                        <button type="button" onClick={() => updateReport('')} disabled={!reportText}
                            className="flex items-center gap-2 justify-center px-5 py-3 rounded-xl border border-slate-300 text-slate-700 font-bold disabled:opacity-40 hover:bg-slate-50">
                            <X size={18} aria-hidden="true" /> Temizle
                        </button>
                        </div>
                    </div>

                    {/* Output Area */}
                    <div className="bg-slate-50 rounded-2xl p-4 sm:p-6 border border-slate-200 min-w-0 h-full max-h-[480px] overflow-y-auto custom-scrollbar" aria-live="polite">
                        {!hasAnalyzed ? (
                            <div className="h-full flex flex-col items-center justify-center text-slate-400 text-center px-4 py-12">
                                <Book size={48} className="mb-4 opacity-50" />
                                <p className="font-medium text-lg text-slate-500">Raporunuzu yapıştırıp "Terimleri Bul" butonuna tıklayın.</p>
                                <p className="text-sm mt-2">Raporda geçen terimlerin açıklamaları burada listelenecektir.</p>
                            </div>
                        ) : matchedTerms.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-slate-500 text-center px-4 py-12">
                                <Info size={48} className="mb-4 text-slate-400" />
                                <p className="font-medium text-lg">Sözlükte eşleşen terim bulunamadı.</p>
                                <p className="text-sm mt-2">Bu, raporunuzun normal olduğu veya bir hastalık bulunmadığı anlamına gelmez.</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <h3 className="font-bold text-slate-800 border-b border-slate-200 pb-2 flex items-center justify-between">
                                    Bulunan Terimler
                                    <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-1 rounded-full">{matchedTerms.length} terim</span>
                                </h3>
                                <p className="text-sm text-slate-700 leading-relaxed m-0">Alttaki örnekler kelimelerin geçtiği rapor bölümünü kesmeden gösterir; bir bulgunun var veya yok olduğuna karar vermez.</p>
                                {matchedTerms.map(({ term, excerpts }) => (
                                    <div key={term.word} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm break-words">
                                        <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
                                            <h4 className="font-bold text-indigo-700">{term.word}</h4>
                                            {term.category && (
                                                <span className="text-[10px] uppercase font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                                                    {term.category}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-sm text-slate-600 leading-relaxed">{term.definition}</p>
                                        <div className="mt-3 text-xs text-slate-600 space-y-2">
                                            <strong>Raporda geçtiği tam bölüm (en fazla 3 örnek):</strong>
                                            {excerpts.map((excerpt, i) => {
                                                const content = <p className="bg-slate-50 px-3 py-2 rounded-lg m-0 whitespace-pre-wrap [overflow-wrap:anywhere] leading-relaxed">
                                                    {excerpt.before}<mark className="bg-indigo-100 text-indigo-900 font-semibold rounded-sm">{excerpt.matched}</mark>{excerpt.after}
                                                </p>;
                                                const length = excerpt.before.length + excerpt.matched.length + excerpt.after.length;
                                                // For exceptionally long passages, do not show a misleading snippet:
                                                // instead let the reader reveal the entire original passage.
                                                return length > 800
                                                    ? <details key={i} className="bg-slate-50 rounded-lg px-3 py-2">
                                                        <summary className="cursor-pointer font-semibold text-indigo-700 py-2">Uzun rapor bölümünün tamamını göster</summary>
                                                        {content}
                                                    </details>
                                                    : <div key={i}>{content}</div>;
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Dictionary Section */}
                <div id="sozluk-terimleri" className="lg:col-span-2 scroll-mt-24 min-w-0">
                    <div className="bg-white rounded-3xl p-4 sm:p-8 shadow-sm border border-gray-100">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                            <div className="flex items-center gap-3">
                                <Book className="text-[#8E44AD] w-8 h-8" />
                                <h2 className="text-2xl font-bold text-gray-800 m-0">Terimler Sözlüğü</h2>
                            </div>
                            <div className="text-sm bg-gray-100 text-gray-600 px-3 py-1 rounded-full font-bold">
                                {filteredTerms.length} Terim
                            </div>
                        </div>

                        {/* Search Bar */}
                        <div className="relative mb-3">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <Search className="h-5 w-5 text-[#8E44AD]" />
                            </div>
                            <input
                                type="search"
                                aria-label="Terim veya açıklama ara"
                                placeholder="Terim veya açıklama ara..."
                                className="block w-full pl-12 pr-4 py-4 border-2 border-gray-100 rounded-2xl bg-gray-50 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#8E44AD]/20 focus:border-[#8E44AD] transition-all text-lg"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value.slice(0, 120))}
                            />
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
                            <label htmlFor="glossaryCategory" className="text-sm font-bold text-slate-700">Kategori</label>
                            <select id="glossaryCategory" value={category} onChange={e => setCategory(e.target.value)}
                                className="w-full sm:w-auto min-h-11 rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700">
                                <option value="">Tüm kategoriler</option>
                                {categories.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                            {(searchQuery || category) && <button type="button" onClick={() => { setSearchQuery(''); setCategory(''); }}
                                className="text-sm font-bold text-[#8E44AD] underline">Aramayı temizle</button>}
                        </div>
                        <div className="flex flex-wrap gap-2 mb-6" aria-label="Sık aranan örnek terimler">
                            {['Cerrahi sınır', 'Ki-67', 'İHK', 'HER2', 'Evre'].map(word => <button key={word} type="button"
                                onClick={() => { setSearchQuery(word); setCategory(''); }}
                                className="text-sm text-[#6d3285] border border-[#e5d4ef] bg-[#f9f5fc] rounded-full px-3 py-2 hover:bg-[#f0e4f7]">
                                {word}
                            </button>)}
                        </div>

                        {/* Terms List */}
                        <div className="space-y-4 max-h-[1000px] overflow-y-auto pr-2 custom-scrollbar">
                            {filteredTerms.map((term) => (
                                <div
                                    key={term.word}
                                    className="p-4 sm:p-6 rounded-2xl border border-gray-50 bg-white hover:bg-[#8E44AD]/5 hover:border-[#8E44AD]/20 transition-all group relative overflow-hidden"
                                >
                                    <div className="absolute top-0 left-0 w-1 h-full bg-[#8E44AD] opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                                        <h3 className="text-xl font-bold text-[#8E44AD] m-0 group-hover:translate-x-1 transition-transform inline-flex items-center gap-2">
                                            <Hash size={16} className="text-gray-300" />
                                            {term.word}
                                        </h3>
                                        {term.category && (
                                            <span className="text-[10px] uppercase tracking-widest font-bold px-2 py-1 bg-gray-100 text-gray-500 rounded-md">
                                                {term.category}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-gray-600 leading-relaxed m-0 text-lg">
                                        {term.definition}
                                    </p>
                                </div>
                            ))}
                            {filteredTerms.length === 0 && (
                                <div className="text-center py-20 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                                    <Search size={48} className="mx-auto text-gray-300 mb-4" />
                                    <p className="text-gray-500 text-lg">Eşleşen terim bulunamadı.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* FAQ Section - Lightened as requested */}
                <div className="lg:col-span-1">
                    <div className="bg-[#f8fafc] rounded-3xl p-4 sm:p-8 border border-slate-200 shadow-sm lg:sticky top-24">
                        <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-200">
                            <div className="bg-[#8E44AD] p-2 rounded-lg text-white">
                                <HelpCircle size={24} />
                            </div>
                            <h2 className="text-2xl font-bold text-slate-800 m-0">Sık Sorulanlar</h2>
                        </div>

                        <div className="space-y-10">
                            {faqs.map((faq, index) => (
                                <div key={index} className="space-y-3">
                                    <h4 className="text-lg font-bold text-[#8E44AD] flex items-start gap-2 leading-snug">
                                        <CheckCircle2 size={18} className="text-[#8E44AD] mt-1 flex-shrink-0" />
                                        {faq.question}
                                    </h4>
                                    <p className="text-slate-600 leading-relaxed text-base pl-7">
                                        {faq.answer}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="mt-12 p-6 bg-white rounded-2xl border border-slate-200 shadow-sm">
                            <h4 className="flex items-center gap-2 text-slate-800 mb-3 font-bold">
                                <Info size={18} className="text-[#8E44AD]" />
                                Hala Sorularınız mı Var?
                            </h4>
                            <p className="text-slate-500 text-sm mb-4 leading-relaxed">
                                Raporunuzla ilgili detaylı değerlendirme için klinik doktorunuzla randevu planlamayı unutmayın.
                            </p>
                            <button
                                onClick={() => handleNavigate('iletisim')}
                                className="w-full flex items-center justify-center gap-2 bg-[#8E44AD] hover:bg-[#9B59B6] text-white py-4 rounded-xl font-bold transition-all shadow-lg shadow-[#8E44AD]/20 group"
                            >
                                <span>İletişime Geçin</span>
                                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer Navigation */}
            <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-6">
                <button
                    onClick={() => handleNavigate('biyopsi-sonucu')}
                    className="flex items-center justify-between p-8 bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-md hover:border-[#8E44AD]/30 transition-all group"
                >
                    <div className="flex items-center gap-4 text-left">
                        <div className="bg-indigo-50 p-4 rounded-2xl text-indigo-600 group-hover:scale-110 transition-transform">
                            < Microscope size={28} />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-gray-800 mb-1">Biyopsi Sonucu</h3>
                            <p className="text-gray-500 m-0">Rapor sorgulama sayfası</p>
                        </div>
                    </div>
                    <ArrowRight className="text-gray-300 group-hover:text-[#8E44AD] group-hover:translate-x-1 transition-all" />
                </button>

                <a
                    href="https://enabiz.gov.tr"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-8 bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-md hover:border-[#0078D4]/30 transition-all group"
                >
                    <div className="flex items-center gap-4 text-left">
                        <div className="bg-blue-50 p-4 rounded-2xl text-[#0078D4] group-hover:scale-110 transition-transform">
                            <ExternalLink size={28} />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-gray-800 mb-1">E-Nabız Portalı</h3>
                            <p className="text-gray-500 m-0">Resmi sağlık portalı</p>
                        </div>
                    </div>
                    <ArrowRight className="text-gray-300 group-hover:text-[#0078D4] group-hover:translate-x-1 transition-all" />
                </a>
            </div>
            <div className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700">
                <h2 className="text-base font-bold mb-2">Başvurulan hasta bilgilendirme kaynakları</h2>
                <ul className="space-y-2 m-0 pl-5 list-disc">
                    <li><a href="https://www.cancer.gov/about-cancer/diagnosis-staging/diagnosis/pathology-reports-fact-sheet" target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">NCI – Patoloji raporları</a></li>
                    <li><a href="https://www.cap.org/article/how-to-read-your-pathology-report/" target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">CAP – Patoloji raporu nasıl okunur?</a></li>
                    <li><a href="https://www.cancer.gov/publications/dictionaries/cancer-terms" target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">NCI – Kanser terimleri sözlüğü</a></li>
                    <li><a href="https://www.cancer.gov/types/breast/diagnosis/breast-cancer-biomarker-tests" target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">NCI – Meme kanseri belirteç testleri</a></li>
                    <li><a href="https://www.cancer.gov/about-cancer/treatment/types/biomarker-testing-cancer-treatment" target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">NCI – Kanser belirteç testleri</a></li>
                    <li><a href="https://www.cancer.gov/about-cancer/causes-prevention/risk/myths" target="_blank" rel="noopener noreferrer" className="text-blue-700 underline">NCI – Kanserle ilgili sık yanlış inanışlar</a></li>
                </ul>
            </div>
            <EditorialNotice className="mt-6" />
        </PageContainer>
    );
}
