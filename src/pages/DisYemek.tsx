import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { calculateDentalVoteStats, parseDentalVoteSummary } from '../components/dentalMealStats';
import type { DentalVoteDay } from '../components/dentalMealStats';
import { CalendarDays, ExternalLink, Star, Utensils, Coffee, Check, ChevronDown } from 'lucide-react';
import { PageContainer } from '../components/PageContainer';
import './DisYemek.css';

type MenuDay = { date: string; items: string[] };
type MenuData = { month: string; source: string; image: string; checkedAt: string; days: MenuDay[] };
type VoteConfig = { formUrl: string; dateField: string; scoreField: string };
const SOURCE = 'https://dishekhastane.sdu.edu.tr/tr/kurumsal/hastane-yemek-listesi-17537s.html';
const ZONE = 'Europe/Istanbul';
const REACTIONS = ['Bugün olmadı', 'Daha iyi olabilir', 'Fena değil', 'Gayet lezzetli', 'Şefin ellerine sağlık!'];
const FOOD_ICONS = ['🥣', '🍽️', '🥗', '🍮'];
const isoToday = () => {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  return ['year', 'month', 'day'].map(k => parts.find(p => p.type === k)?.value).join('-');
};
const dateLabel = (date: string) => new Intl.DateTimeFormat('tr-TR', { timeZone: ZONE, day: 'numeric', month: 'long', weekday: 'long' }).format(new Date(date + 'T12:00:00+03:00'));
const monthLabel = (month: string) => new Intl.DateTimeFormat('tr-TR', { timeZone: ZONE, month: 'long', year: 'numeric' }).format(new Date(month + '-01T12:00:00+03:00'));
const voteKey = (date: string) => 'dis-yemek-vote:' + date;
const savedVote = (date: string): number => {
  try {
    const score = Number(localStorage.getItem(voteKey(date)));
    return Number.isInteger(score) && score >= 1 && score <= 5 ? score : 0;
  } catch { return 0; }
};
const validConfig = (config: VoteConfig | null): config is VoteConfig => Boolean(config && /^https:\/\/docs\.google\.com\/forms\/d\/e\/[\w-]+$/.test(config.formUrl) && /^entry\.\d+$/.test(config.dateField) && /^entry\.\d+$/.test(config.scoreField));

const STATS_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRVYwvb-7mW6evSnnBlRDvMeyvkN8CQ-Au4xg0-Pzqo0KNOW8nB9VBHaszSF6-XOIbUu13f6W9O3BYq/pub?gid=20261222&single=true&output=csv';
const scoreFormat = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const countFormat = new Intl.NumberFormat('tr-TR');

function FlyingStars({ burst }: { burst: number }) {
  if (!burst) return null;
  return <div key={burst} className="dental-star-flight" aria-hidden="true">
    {Array.from({ length: 26 }, (_, i) => {
      const angle = (i / 26) * Math.PI * 2;
      const radius = 65 + (i % 5) * 17;
      const style = {
        '--dx': Math.round(Math.cos(angle) * radius) + 'px',
        '--dy': Math.round(Math.sin(angle) * radius - 20) + 'px',
        '--spin': (i % 2 ? 1 : -1) * (180 + i * 11) + 'deg',
        '--delay': (i % 5) * 28 + 'ms',
        color: ['#eab308', '#fbbf24', '#f59e0b', '#e87932', '#ffe27f'][i % 5],
        fontSize: (15 + i % 4 * 5) + 'px',
      } as CSSProperties;
      return <span key={i} style={style}>★</span>;
    })}
  </div>;
}

function VoteSummary({ date, refreshKey }: { date: string; refreshKey: number }) {
  const [days, setDays] = useState<DentalVoteDay[] | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const refresh = async () => {
      try {
        const response = await fetch(STATS_URL + '&_=' + Date.now(), { cache: 'no-store', signal: controller.signal, credentials: 'omit' });
        if (!response.ok) throw new Error('Puanlar alınamadı.');
        const result = parseDentalVoteSummary(await response.text());
        if (active) { setDays(result); setUnavailable(false); }
      } catch {
        if (active && !controller.signal.aborted) setUnavailable(true);
      }
    };
    void refresh();
    // Google Sheets publishes the aggregate automatically; allow for its publication delay.
    const quickRefresh = window.setTimeout(() => void refresh(), 8000);
    const timer = window.setInterval(() => void refresh(), 30_000);
    return () => { active = false; controller.abort(); window.clearTimeout(quickRefresh); window.clearInterval(timer); };
  }, [date, refreshKey]);
  const stats = days ? calculateDentalVoteStats(days, date) : null;
  const metrics = [
    { label: 'Günün ortalaması', average: stats?.todayAverage, count: stats?.todayCount },
    { label: 'Genel ortalama', average: stats?.totalAverage, count: stats?.totalCount },
  ];
  return (
    <section className="dental-summary" aria-label="Yemek değerlendirme sonuçları" aria-live="polite">
      {metrics.map(metric => (
        <div className="dental-summary-card" key={metric.label}>
          <div className="dental-summary-icon"><Star fill="currentColor" size={22} aria-hidden="true" /></div>
          <div className="dental-summary-value"><h3>{metric.label}</h3><div><strong>{metric.average == null ? '—' : scoreFormat.format(metric.average)}</strong><span> / 5</span></div><p>{metric.count == null ? (unavailable ? 'Sonuçlar alınamadı' : 'Oylar yükleniyor…') : countFormat.format(metric.count) + ' oy'}</p></div>
        </div>
      ))}
      {unavailable && days && <p className="dental-summary-note">Son doğrulanmış oylar gösteriliyor.</p>}
    </section>
  );
}

function DailyRating({ date, config, onSent }: { date: string; config: VoteConfig | null; onSent: () => void }) {
  const [score, setScore] = useState(() => savedVote(date));
  const [hover, setHover] = useState(0);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');
  const [burst, setBurst] = useState(0);
  const [failed, setFailed] = useState(false);
  const [sharedSent, setSharedSent] = useState(() => {
    try { return localStorage.getItem(voteKey(date) + ':shared') === 'yes'; } catch { return false; }
  });
  const shared = validConfig(config);
  const submit = async (value: number) => {
    if (sending || sharedSent || !Number.isInteger(value) || value < 1 || value > 5) return;
    setScore(value);
    setBurst(n => n + 1);
    try { localStorage.setItem(voteKey(date), String(value)); } catch { /* still show the selection */ }
    if (!shared || !config) {
      setMessage('Puanınız bu cihazda saklandı.');
      return;
    }
    setSending(true);
    setFailed(false);
    setMessage('');
    try {
      const body = new URLSearchParams({ [config.dateField]: date, [config.scoreField]: String(value), [config.dateField + '_sentinel']: '', [config.scoreField + '_sentinel']: '', fvv: '1', pageHistory: '0', submissionTimestamp: '-1' });
      const response = await fetch(config.formUrl + '/formResponse', { method: 'POST', mode: 'no-cors', body, credentials: 'omit', keepalive: true });
      if (response.type !== 'opaque' && !response.ok) throw new Error('Oy gönderilemedi');
      setSharedSent(true);
      try { localStorage.setItem(voteKey(date) + ':shared', 'yes'); } catch { /* device storage may be unavailable */ }
      setMessage('Oy isteği gönderildi. Teşekkürler!');
      onSent();
    } catch {
      setFailed(true);
      setMessage('Oy isteği gönderilemedi. Tekrar deneyebilir veya formu açabilirsiniz.');
    } finally { setSending(false); }
  };
  return (
    <section className="dental-rating" aria-label="Günün yemeğini puanlayın">
      <div className="dental-rating-copy">
        <h2>Bugünün menüsü nasıldı?</h2>
        <p>{shared ? 'Anonim olarak 1–5 yıldız verin. Her cihazdan günde bir oy.' : 'Günlük kişisel puanınız · ortak sayım henüz etkin değil.'}</p>
      </div>
      <div className="dental-stars-wrap">
        <div className="dental-stars" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map(value => (
            <button key={value} type="button" aria-label={value + ' yıldız: ' + REACTIONS[value - 1]} aria-pressed={score === value} disabled={sending || sharedSent} onMouseEnter={() => setHover(value)} onFocus={() => setHover(value)} onBlur={() => setHover(0)} onClick={() => void submit(value)} className={value <= (hover || score) ? 'is-lit' : ''}>
              <Star size={35} strokeWidth={1.8} fill={value <= (hover || score) ? 'currentColor' : 'none'} />
            </button>
          ))}
        </div>
        <FlyingStars burst={burst} />
        <p className="dental-rating-reaction" aria-live="polite">{hover || score ? REACTIONS[(hover || score) - 1] : 'Yıldızlara dokunun'}</p>
        {message && <p className="dental-vote-message" role="status">{message}</p>}
        {failed && config && shared && <a className="dental-form-fallback" href={config.formUrl + '/viewform?' + new URLSearchParams({ usp: 'pp_url', [config.dateField]: date, [config.scoreField]: String(score) })} target="_blank" rel="noopener noreferrer">Oylama formunu aç <ExternalLink size={13} /></a>}
        {sharedSent && !message && <p className="dental-vote-message"><Check size={14} /> Bugün oy isteği zaten gönderildi.</p>}
      </div>
    </section>
  );
}

export function DisYemek() {
  const [today, setToday] = useState(isoToday);
  const [data, setData] = useState<MenuData | null>(null);
  const [config, setConfig] = useState<VoteConfig | null>(null);
  const [voteRefresh, setVoteRefresh] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  useEffect(() => {
    const controller = new AbortController();
    fetch('/data/dis-yemek.json?date=' + today, { cache: 'no-store', signal: controller.signal })
      .then(r => { if (!r.ok) throw new Error('Menu unavailable'); return r.json() as Promise<MenuData>; })
      .then(menu => {
        if (!/^\d{4}-\d{2}$/.test(menu.month) || !Array.isArray(menu.days)) throw new Error('Invalid menu');
        setData(menu); setStatus('ready');
      })
      .catch(() => { if (!controller.signal.aborted) setStatus('error'); });
    fetch('/data/dis-yemek-vote.json?v=20261222-2', { cache: 'no-store', signal: controller.signal })
      .then(r => r.ok ? r.json() as Promise<VoteConfig> : null)
      .then(setConfig).catch(() => {});
    const timer = window.setInterval(() => setToday(isoToday()), 30_000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, [today]);
  const menu = data?.days.find(d => d.date === today);
  const currentMonth = today.slice(0, 7);
  const isCurrent = data?.month === currentMonth;
  const upcoming = data?.days.filter(d => d.date > today) ?? [];
  const nextMenu = isCurrent ? upcoming[0] : undefined;
  return (
    <PageContainer className="dental-page-container">
      <div className="dental-page">
        <header className="dental-hero">
          <div className="dental-hero-text">
            <p className="dental-eyebrow"><Utensils size={16} /> SDÜ Ağız ve Diş Sağlığı Hastanesi</p>
            <h1>Diş Personel<br />Yemekhanesi</h1>
            <p>Günün en güzel molası. Afiyet olsun!</p>
            <span className="dental-date"><CalendarDays size={17} /> {dateLabel(today)}</span>
          </div>
          <div className="dental-hero-art" aria-hidden="true"><span className="dental-steam">♨</span><span className="dental-plate">🍽️</span><span className="dental-spark">✦</span></div>
        </header>
        <section className="dental-today" aria-labelledby="dental-today-title">
          <div className="dental-section-head">
            <div><h2 id="dental-today-title">Bugün ne var?</h2></div>
            {menu && <span className="dental-tag"><span /> Menü hazır</span>}
          </div>
          {status === 'loading' ? <p role="status" className="dental-empty">Menü hazırlanıyor…</p> : menu ? (
            <div className="dental-food-grid">{menu.items.map((item, i) => (
              <article className="dental-food" key={i} style={{ animationDelay: (i * 80) + 'ms' }}>
                <span className="dental-food-icon" aria-hidden="true">{FOOD_ICONS[i % FOOD_ICONS.length]}</span>
                <div><h3>{item}</h3></div>
              </article>
            ))}</div>
          ) : <div className="dental-empty"><Coffee size={30} /><div><strong>{status === 'error' ? 'Yemek listesi bağlantısı şu anda yüklenemedi.' : !isCurrent ? 'Bu ayın menüsü henüz güncellenmedi.' : 'Bugün için yayımlanmış menü bulunmuyor.'}</strong><p>{nextMenu ? 'Sıradaki menü: ' + dateLabel(nextMenu.date) : 'Güncel liste için resmî kaynağa göz atabilirsiniz.'}</p><a href={SOURCE} target="_blank" rel="noopener noreferrer">Resmî yemek listesi <ExternalLink size={13} /></a></div></div>}
        </section>
        {menu && <DailyRating key={today} date={today} config={config} onSent={() => setVoteRefresh(n => n + 1)} />}
        <VoteSummary date={today} refreshKey={voteRefresh} />
        {data && <section className="dental-month" aria-labelledby="dental-month-title">
          <div className="dental-section-head"><div><h2 id="dental-month-title">Sonraki menüler</h2><p className="dental-month-caption">{monthLabel(data.month)}</p></div><CalendarDays size={28} /></div>
          {!isCurrent && <p className="dental-outdated">Son doğrulanmış ay gösteriliyor. Yeni ayın menüsü henüz yayımlanmadı veya aktarılmadı.</p>}
          <div className="dental-month-list">
            {upcoming.length === 0 && <p className="dental-empty">Bu listede sonraki günler için yayımlanmış menü bulunmuyor.</p>}
            {upcoming.map(day => <div className="dental-menu-row" key={day.date}>
              <div className="dental-menu-date"><b>{day.date.slice(-2)}</b><span>{new Intl.DateTimeFormat('tr-TR', { weekday: 'short', timeZone: ZONE }).format(new Date(day.date + 'T12:00:00+03:00'))}</span></div>
              <div className="dental-menu-items"><strong>{day.items[1] || day.items[0]}</strong><p>{day.items.filter((_, i) => i !== 1).join(' · ')}</p></div>
            </div>)}
          </div>
          <details className="dental-source"><summary>Resmî menü görseli <ChevronDown size={17} /></summary><a href={data.image} target="_blank" rel="noopener noreferrer"><img src={data.image} loading="lazy" alt={monthLabel(data.month) + ' resmî yemek listesi'} /></a><p>Kaynak: <a href={SOURCE} target="_blank" rel="noopener noreferrer">SDÜ Ağız ve Diş Sağlığı Hastanesi <ExternalLink size={13} /></a> · Kontrol: {dateLabel(data.checkedAt)}</p></details>
        </section>}
        <footer className="dental-footer"><a href="/hastane-yemek/">SDÜ Hastane Yemekhanesi →</a><a href="/universite-yemek/">SDÜ Öğrenci Yemek Menüsü →</a></footer>
      </div>
    </PageContainer>
  );
}
