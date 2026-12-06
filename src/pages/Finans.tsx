import React, { useEffect, useRef, useState } from 'react';
import { PageContainer } from '../components/PageContainer';
import { TrendingUp, Info, ArrowUpRight } from 'lucide-react';


// --- Canlı Veri Notu ---
// Veriler TradingView piyasa kaynakları ve Resmi Kurumlar (TCMB, TÜİK) üzerinden alınmaktadır.
// Piyasa bazlı göstergeler (Döviz, Altın, Tahvil) canlıdır; Makro veriler (Enflasyon, Faiz) periyodik güncellenir.

const PERIODS = [
    { id: '12m|1D', label: '1 Yıl' },
    { id: '60m|1W', label: '5 Yıl' },
    { id: 'all|1M', label: 'Tümü' }
] as const;
type Period = typeof PERIODS[number]['id'];
const PERIOD_KEY = 'finans-chart-period';

// Isolate each embed from React lifecycle and provide a visible recovery path.
const RobustTradingViewWidget = ({ symbol, title, period, height = 280 }: { symbol: string; title: string; period: Period; height?: number }) => {
    const container = useRef<HTMLDivElement>(null);
    const [attempt, setAttempt] = useState(0);
    const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
    const sourceUrl = 'https://www.tradingview.com/symbols/' + symbol.replace(':', '-') + '/';

    useEffect(() => {
        const host = container.current;
        if (!host) return;
        setStatus('loading');
        const wrapper = document.createElement('div');
        wrapper.className = 'tradingview-widget-container';
        const target = document.createElement('div');
        target.className = 'tradingview-widget-container__widget';
        wrapper.appendChild(target);
        const script = document.createElement('script');
        script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-symbol-overview.js';
        script.async = true;
        script.textContent = JSON.stringify({
            symbols: [[title, symbol + '|1D']], width: '100%', height, locale: 'tr',
            dateRanges: [period], hideDateRanges: true, chartOnly: false,
            colorTheme: 'light', isTransparent: false, autosize: false,
            showVolume: false, showMA: false, hideMarketStatus: false,
            chartType: 'area', scaleMode: 'Normal', changeMode: 'price-and-percent'
        });
        let active = true;
        const loaded = () => { if (active) setStatus('ready'); };
        const failed = () => { if (active) setStatus('error'); };
        const observer = new MutationObserver(() => {
            const frame = wrapper.querySelector('iframe');
            if (frame) frame.addEventListener('load', loaded, { once: true });
        });
        observer.observe(wrapper, { childList: true, subtree: true });
        script.onerror = failed;
        host.replaceChildren(wrapper);
        wrapper.appendChild(script);
        const timeout = window.setTimeout(() => {
            if (!wrapper.querySelector('iframe')) failed();
            else setStatus(previous => previous === 'loading' ? 'error' : previous);
        }, 15000);
        return () => {
            active = false;
            observer.disconnect();
            window.clearTimeout(timeout);
            wrapper.remove();
        };
    }, [symbol, title, height, attempt, period]);

    return (
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col gap-3 overflow-hidden">
            <h3 className="text-lg font-semibold text-slate-800 flex items-center justify-between gap-2">
                {title}
                <a href={sourceUrl} target="_blank" rel="noopener noreferrer" aria-label={title + ' TradingView kaynağı'}><ArrowUpRight size={18} /></a>
            </h3>
            <div ref={container} style={{ minHeight: status === 'error' ? 0 : height }} />
            {status === 'loading' && <p role="status" className="text-sm text-slate-500">Piyasa verisi yükleniyor…</p>}
            {status === 'error' && <div role="status" className="text-sm text-slate-600">
                Veri kaynağına ulaşılamadı. <button type="button" className="underline" onClick={() => setAttempt(n => n + 1)}>Tekrar dene</button>
            </div>}
            <a className="text-xs text-indigo-600 underline" href={sourceUrl} target="_blank" rel="noopener noreferrer">TradingView üzerinde görüntüle</a>
        </div>
    );
};

export function Finans() {
    const [period, setPeriod] = useState<Period>(() => {
        try {
            const saved = localStorage.getItem(PERIOD_KEY);
            return PERIODS.find(p => p.id === saved)?.id ?? '60m|1W';
        } catch { return '60m|1W'; }
    });
    useEffect(() => {
        try { localStorage.setItem(PERIOD_KEY, period); } catch { /* storage unavailable */ }
    }, [period]);
    return (
        <PageContainer>
            {/* SEO-friendly hidden description for bots */}
            <div
                aria-hidden="false"
                style={{
                    position: 'absolute',
                    width: '1px',
                    height: '1px',
                    padding: '0',
                    margin: '-1px',
                    overflow: 'hidden',
                    clip: 'rect(0, 0, 0, 0)',
                    whiteSpace: 'nowrap',
                    border: '0'
                }}
            >
                <h2>Anlık Finansal Göstergeler ve Ekonomi Paneli</h2>
                <p>
                    Dolar/TL, Euro/TL, Gram Altın ve Ons Altın gibi kritik piyasa verilerini TradingView altyapısı ile anlık takip edin. Türkiye ekonomisine dair makro göstergeler ve piyasa analizleri tek panelde.
                </p>
            </div>
            {/* Üst Bilgi Paneli */}
            <div
                className="p-12 mb-10 rounded-3xl shadow-xl border-b-8 border-indigo-900/20"
                style={{
                    background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
                    color: 'white'
                }}
            >
                <div className="flex items-center gap-6 mb-6">
                    <div className="p-5 bg-indigo-600 rounded-3xl shadow-2xl rotate-3">
                        <TrendingUp size={42} color="white" />
                    </div>
                    <div>
                        <h1 className="text-5xl font-black m-0 tracking-tight" style={{ color: 'white' }}>Finans Paneli</h1>
                        <p className="text-indigo-300 text-xl font-medium m-0 opacity-90">Ekonomik Nabız & Piyasa Verileri</p>
                    </div>
                </div>
                <p className="max-w-3xl text-xl opacity-80 leading-relaxed font-normal" style={{ color: 'white' }}>
                    Türkiye ekonomisinin yönünü tayin eden resmi makro veriler ile küresel piyasalardan anlık döviz, altın ve emtia fiyatlarını takip edin.
                </p>
            </div>

            {/* Bölüm: Piyasa Bazlı Öncü Göstergeler (Canlı) */}
            <div className="mb-12">
                <h2 className="text-2xl font-black text-slate-800 mb-6 flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
                        <TrendingUp size={20} color="white" />
                    </div>
                    Piyasa Bazlı Öncü Göstergeler (Canlı)
                </h2>
                <div role="group" aria-label="Grafik dönemi" className="flex flex-wrap gap-2 mb-6">
                    {PERIODS.map(p => (
                        <button key={p.id} type="button" aria-pressed={period === p.id}
                            onClick={() => setPeriod(p.id)}
                            className={'px-4 py-2 rounded-lg font-semibold border transition-colors ' + (period === p.id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100')}>
                            {p.label}
                        </button>
                    ))}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <RobustTradingViewWidget period={period} symbol="FX_IDC:USDTRY" title="USD / TRY Kuru" />
                    <RobustTradingViewWidget period={period} symbol="FX_IDC:XAUTRYG" title="Gram Altın (TL)" />
                    <RobustTradingViewWidget period={period} symbol="FX_IDC:EURTRY" title="Euro / TL" />
                    <RobustTradingViewWidget period={period} symbol="TVC:GOLD" title="Ons Altın (USD)" />
                    <RobustTradingViewWidget period={period} symbol="TVC:UKOIL" title="Brent Petrol (USD)" />
                    <RobustTradingViewWidget period={period} symbol="BITSTAMP:BTCUSD" title="Bitcoin / USD" />
                </div>

            </div>

            {/* Bilgilendirme Paneli */}
            <div className="p-8 bg-slate-50 rounded-3xl border border-slate-100 mb-12">
                <div className="flex items-start gap-4 text-slate-600 leading-relaxed text-sm">
                    <Info className="text-indigo-600 shrink-0 mt-1" size={20} />
                    <p>
                        Bu sayfada sunulan <strong>Canlı Piyasa Verileri</strong> (Döviz, Altın, Emtia, Kripto) TradingView altyapısı ile global piyasalardan sağlayıcının veri erişimine bağlı olarak canlı veya gecikmeli gösterilmektedir. Buradaki bilgiler yalnızca bilgilendirme amaçlıdır, yatırım tavsiyesi değildir ve doğruluğu garanti edilmez.
                    </p>
                </div>
            </div>
        </PageContainer>
    );
}
