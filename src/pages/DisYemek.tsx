import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { calculateDentalVoteStats, parseDentalVoteSummary, getDentalWeek, getDentalWeeklyChampion, DENTAL_WEEK_MIN_VOTES } from '../components/dentalMealStats';
import type { DentalVoteDay } from '../components/dentalMealStats';
import { CalendarDays, ExternalLink, Star, Utensils, Coffee, Check, ChevronDown, Trophy } from 'lucide-react';
import { PageContainer } from '../components/PageContainer';
import './DisYemek.css';

type MenuDay = { date: string; items: string[] };
type MenuData = { month: string; source: string; image: string; checkedAt: string; days: MenuDay[] };
type VoteConfig = { formUrl: string; dateField: string; scoreField: string };
const SOURCE = 'https://dishekhastane.sdu.edu.tr/tr/kurumsal/hastane-yemek-listesi-17537s.html';
const ZONE = 'Europe/Istanbul';
const REACTIONS = ['Bugün olmadı', 'Daha iyi olabilir', 'Fena değil', 'Gayet lezzetli', 'Şefin ellerine sağlık!'];
// Categorize by the actual meal name, not its position on the tray.
const foodIcon = (name: string) => {
  const dish = name.toLocaleLowerCase('tr-TR').normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/ı/g, 'i');
  if (/corba|corbasi/.test(dish)) return '🥣';
  if (/salata|salatasi/.test(dish)) return '🥗';
  if (/baklava|sambali|helva|serbetli|kadayif|revani|tulumba|sekerpare/.test(dish)) return '🥮';
  if (/kek|trilece|pasta tatli|profiterol|tiramisu/.test(dish)) return '🍰';
  if (/sutlac|keskul|muhallebi|puding|kazandibi|tatli/.test(dish)) return '🍮';
  if (/meyve|elma|armut|portakal|mandalina|muz|karpuz|kavun/.test(dish)) return '🍎';
  if (/ayran|sut\b/.test(dish)) return '🥛';
  if (/yogurt|cacik|haydari/.test(dish)) return '🥛';
  if (/tursu/.test(dish)) return '🥒';
  if (/pilav|bulgur/.test(dish)) return '🍚';
  if (/makarna|eriste|spagetti/.test(dish)) return '🍝';
  if (/nohut|kuru fasulye|barbunya|mercimek|bezelye/.test(dish)) return '🫘';
  if (/taze fasulye|ispanak|pazi|pirasa|karalahana|lahana|sebze/.test(dish)) return '🥬';
  if (/patlican/.test(dish)) return '🍆';
  if (/patates/.test(dish)) return '🥔';
  if (/karnabahar|brokoli/.test(dish)) return '🥦';
  if (/kabak/.test(dish)) return '🥒';
  if (/mantar/.test(dish)) return '🍄';
  if (/balik|somon|levrek|hamsi|cipura|alabalik/.test(dish)) return '🐟';
  if (/tavuk|hindi/.test(dish)) return '🍗';
  if (/kofte|kebap|kebabi|et\b|kuzu|dana|ciger|elbasan|ankara tava|sote|rosto|kiyma|doner/.test(dish)) return '🍖';
  if (/borek|pogaca|simit|ekmek/.test(dish)) return '🥐';
  if (/yumurta|omlet/.test(dish)) return '🍳';
  return '🍽️';
};
const ratingTitle = (now: Date) => {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: ZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  const minutes = Number(parts.find(p => p.type === 'hour')?.value) * 60 + Number(parts.find(p => p.type === 'minute')?.value);
  if (minutes < 11 * 60 + 30) return 'Bugünün menüsü nasıl görünüyor?';
  if (minutes < 14 * 60) return 'Afiyet olsun! Menü nasıl?';
  if (minutes < 18 * 60) return 'Bugünün menüsü nasıldı?';
  return 'Bugünün lezzet notu kaç yıldız?';
};
const isoToday = (now: Date) => {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  return ['year', 'month', 'day'].map(k => parts.find(p => p.type === k)?.value).join('-');
};
// Turkey uses UTC+03:00 year-round. Refresh precisely at the next local midnight,
// as well as periodically for the time-sensitive menu prompt.
const nextClockRefresh = (now: Date) => {
  const nextMidnight = Date.parse(isoToday(now) + 'T00:00:00+03:00') + 86_400_000;
  return Math.max(1, Math.min(30_000, nextMidnight - now.getTime()));
};
const dateLabel = (date: string) => new Intl.DateTimeFormat('tr-TR', { timeZone: ZONE, day: 'numeric', month: 'long', weekday: 'long' }).format(new Date(date + 'T12:00:00+03:00'));
const fullDateLabel = (date: string) => new Intl.DateTimeFormat('tr-TR', { timeZone: ZONE, day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' }).format(new Date(date + 'T12:00:00+03:00'));
const monthLabel = (month: string) => new Intl.DateTimeFormat('tr-TR', { timeZone: ZONE, month: 'long', year: 'numeric' }).format(new Date(month + '-01T12:00:00+03:00'));
const voteKey = (date: string) => 'dis-yemek-vote:' + date;
const savedVote = (date: string): number => {
  try {
    const score = Number(localStorage.getItem(voteKey(date)));
    return Number.isInteger(score) && score >= 1 && score <= 5 ? score : 0;
  } catch { return 0; }
};
const hasSharedVote = (date: string): boolean => {
  try { return localStorage.getItem(voteKey(date) + ':shared') === 'yes'; } catch { return false; }
};
const validConfig = (config: VoteConfig | null): config is VoteConfig => Boolean(config && /^https:\/\/docs\.google\.com\/forms\/d\/e\/[\w-]+$/.test(config.formUrl) && /^entry\.\d+$/.test(config.dateField) && /^entry\.\d+$/.test(config.scoreField));

const STATS_URL = 'https://docs.google.com/spreadsheets/d/1f2ya_YrCM_F6vVrG3ZJ_vFJtoQHiY3efWTjmD8DOqK0/gviz/tq?tqx=out:csv&gid=1271760494&headers=1';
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

function useDentalVoteDays(date: string, refreshKey: number) {
  const [days, setDays] = useState<DentalVoteDay[] | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const refresh = async () => {
      try {
        const response = await fetch(STATS_URL, { cache: 'no-store', signal: controller.signal, credentials: 'omit' });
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
  return { days, unavailable };
}

function VoteSummary({ date, days, unavailable }: { date: string; days: DentalVoteDay[] | null; unavailable: boolean }) {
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
          <div className="dental-summary-value"><h3>{metric.label}</h3><div><strong>{metric.average == null ? '—' : scoreFormat.format(metric.average)}</strong><span> / 5</span></div><p>{metric.count == null ? (unavailable ? 'Sonuçlar alınamadı' : 'Reytingler yükleniyor…') : countFormat.format(metric.count) + ' reyting'}</p></div>
        </div>
      ))}
      {unavailable && days && <p className="dental-summary-note">Son doğrulanmış reytingler gösteriliyor.</p>}
    </section>
  );
}

function WeeklyChampion({ date, menus, votes, unavailable }: { date: string; menus: MenuDay[]; votes: DentalVoteDay[] | null; unavailable: boolean }) {
  const { start, end } = getDentalWeek(date);
  const champion = votes ? getDentalWeeklyChampion(votes, menus, date) : null;
  return <section className="dental-champion" aria-labelledby="dental-champion-title" aria-live="polite">
    <div className="dental-champion-icon"><Trophy size={25} aria-hidden="true" /></div>
    <div className="dental-champion-body">
      <h2 id="dental-champion-title">Haftanın lezzet şampiyonu</h2>
      <p className="dental-champion-period">{dateLabel(start)} – {dateLabel(end)}</p>
      {champion ? <>
        <p className="dental-champion-result"><strong>{dateLabel(champion.menu.date)}</strong>
          <span><Star size={17} fill="currentColor" aria-hidden="true" /> <b>{scoreFormat.format(champion.average)} / 5</b> · {countFormat.format(champion.count)} reyting</span>
        </p>
        <p className="dental-champion-menu">{champion.menu.items.join(' · ')}</p>
        <p className="dental-champion-note">Şu ana kadarki haftalık lider. {unavailable && 'Son doğrulanmış reytingler gösteriliyor.'}</p>
      </> : <p className="dental-champion-note">{unavailable ? 'Reytingler şu anda alınamıyor.' : votes === null ? 'Reytingler yükleniyor…' : 'Henüz bu haftada en az ' + DENTAL_WEEK_MIN_VOTES + ' reyting alan bir menü yok.'}</p>}
      <p className="dental-champion-rule">En az {DENTAL_WEEK_MIN_VOTES} reyting · Eşit ortalamada daha çok reyting, yine eşitse ilk tarih.</p>
    </div>
  </section>;
}

function DailyRating({ date, prompt, config, onSent, onClockRefresh }: { date: string; prompt: string; config: VoteConfig | null; onSent: () => void; onClockRefresh: () => void }) {
  const [score, setScore] = useState(() => savedVote(date));
  const [hover, setHover] = useState(0);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');
  const [burst, setBurst] = useState(0);
  const [failed, setFailed] = useState(false);
  const [sharedSent, setSharedSent] = useState(() => hasSharedVote(date));
  const submitLock = useRef(false);
  const reloadTimer = useRef<number | null>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      if (reloadTimer.current !== null) window.clearTimeout(reloadTimer.current);
    };
  }, []);
  // Synchronize completed ratings across tabs using the same browser storage.
  useEffect(() => {
    const syncVote = () => {
      if (hasSharedVote(date)) {
        setScore(savedVote(date));
        setHover(0);
        setSharedSent(true);
      }
    };
    const storageChanged = (event: StorageEvent) => {
      if (event.key === voteKey(date) + ':shared') syncVote();
    };
    window.addEventListener('storage', storageChanged);
    window.addEventListener('focus', syncVote);
    syncVote();
    return () => {
      window.removeEventListener('storage', storageChanged);
      window.removeEventListener('focus', syncVote);
    };
  }, [date]);
  const shared = validConfig(config);
  const canRateCurrentDay = () => {
    // A suspended background tab may not yet have processed its midnight timer.
    if (isoToday(new Date()) !== date) {
      onClockRefresh();
      return false;
    }
    if (hasSharedVote(date)) {
      setScore(savedVote(date));
      setHover(0);
      setSharedSent(true);
      return false;
    }
    return true;
  };
  const selectRating = (value: number) => {
    if (sending || sharedSent || submitLock.current || !canRateCurrentDay()) return;
    setScore(value);
    setHover(0);
    setFailed(false);
    setMessage('');
  };
  const submit = async () => {
    if (sending || sharedSent || submitLock.current || !shared || !config || !Number.isInteger(score) || score < 1 || score > 5 || !canRateCurrentDay()) return;
    submitLock.current = true;
    setSending(true);
    setHover(0);
    setFailed(false);
    setMessage('');
    try {
      const body = new URLSearchParams({ [config.dateField]: date, [config.scoreField]: String(score), [config.dateField + '_sentinel']: '', [config.scoreField + '_sentinel']: '', fvv: '1', pageHistory: '0', submissionTimestamp: '-1' });
      const response = await fetch(config.formUrl + '/formResponse', { method: 'POST', mode: 'no-cors', body, credentials: 'omit', keepalive: true });
      if (response.type !== 'opaque' && !response.ok) throw new Error('Reyting gönderilemedi');
      // Save the completed selection only after the submission request returns.
      let saved = false;
      try {
        localStorage.setItem(voteKey(date), String(score));
        localStorage.setItem(voteKey(date) + ':shared', 'yes');
        saved = localStorage.getItem(voteKey(date) + ':shared') === 'yes';
      } catch { /* A blocked storage setting should not cause a repeat submission. */ }
      if (!mounted.current) return;
      setSharedSent(true);
      setBurst(n => n + 1);
      setMessage('Bugünkü reytinginiz için teşekkürler!');
      onSent();
      // Let the star animation finish before reloading. If storage is blocked,
      // remain on this page to avoid losing the completed-rating state.
      if (saved) reloadTimer.current = window.setTimeout(() => window.location.reload(), 1800);
    } catch {
      submitLock.current = false;
      if (!mounted.current) return;
      setFailed(true);
      setMessage('Reyting gönderilemedi. Tekrar deneyebilir veya formu açabilirsiniz.');
    } finally { if (mounted.current) setSending(false); }
  };
  const activeScore = hover || score;
  return (
    <section className="dental-rating" aria-label="Günün yemeğini puanlayın">
      <div className="dental-rating-copy">
        <h2>{prompt}</h2>
        <p>{shared ? 'Yıldızınızı seçip gönderin. Bu tarayıcıdan günde bir reyting; Türkiye saatiyle 00.00’da yenilenir.' : 'Reyting bağlantısı şu anda hazır değil.'}</p>
      </div>
      <div className="dental-stars-wrap">
        <div className="dental-stars" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map(value => (
            <button key={value} type="button" aria-label={value + ' yıldız: ' + REACTIONS[value - 1]} aria-pressed={score === value} disabled={sending || sharedSent} onMouseEnter={() => setHover(value)} onFocus={() => setHover(value)} onBlur={() => setHover(0)} onClick={() => selectRating(value)} className={value <= activeScore ? 'is-lit' : ''}>
              <Star size={35} strokeWidth={1.8} fill={value <= activeScore ? 'currentColor' : 'none'} />
            </button>
          ))}
        </div>
        <FlyingStars burst={burst} />
        <p className="dental-rating-reaction" aria-live="polite">{activeScore ? activeScore + '/5 · ' + REACTIONS[activeScore - 1] : 'Yıldızlara dokunun'}</p>
        {sharedSent ? <p className="dental-vote-message dental-rating-thanks" role="status"><Check size={18} /> Bugünkü reytinginiz için teşekkürler!</p> :
          <button className="dental-submit-rating" type="button" disabled={!shared || sending || score < 1} onClick={() => void submit()}>
            {sending ? 'Gönderiliyor…' : 'Reytingi gönder'} {!sending && <Check size={18} aria-hidden="true" />}
          </button>}
        {message && !sharedSent && <p className="dental-vote-message" role="status">{message}</p>}
        {failed && config && shared && <a className="dental-form-fallback" href={config.formUrl + '/viewform?' + new URLSearchParams({ usp: 'pp_url', [config.dateField]: date, [config.scoreField]: String(score) })} target="_blank" rel="noopener noreferrer">Reyting formunu aç <ExternalLink size={13} /></a>}
      </div>
    </section>
  );
}

function PastDayRating({ vote, loaded, unavailable }: { vote?: DentalVoteDay; loaded: boolean; unavailable: boolean }) {
  if (!loaded) return <div className="dental-history-rating dental-history-wait">{unavailable ? 'Puan alınamadı' : 'Puan yükleniyor…'}</div>;
  const average = vote ? vote.sum / vote.count : 0;
  const label = vote ? scoreFormat.format(average) + ' / 5 · ' + countFormat.format(vote.count) + ' reyting' : 'Reyting verilmedi';
  return <div className="dental-history-rating" aria-label={label}>
    <div className="dental-history-stars" aria-hidden="true">
      {[0, 1, 2, 3, 4].map(i => <span className="dental-history-star" key={i}>
        <Star size={19} strokeWidth={1.65} />
        <span className="dental-history-star-fill" style={{ width: Math.min(100, Math.max(0, (average - i) * 100)) + '%' }}><Star size={19} strokeWidth={1.65} fill="currentColor" /></span>
      </span>)}
    </div>
    <span className="dental-history-score">{vote ? <><strong>{scoreFormat.format(average)}</strong><span> / 5 · {countFormat.format(vote.count)} reyting</span></> : 'Reyting verilmedi'}</span>
  </div>;
}

function PastMenus({ menus, votes, unavailable, archiveUnavailable }: { menus: MenuDay[]; votes: DentalVoteDay[] | null; unavailable: boolean; archiveUnavailable: boolean }) {
  const voteMap = new Map(votes?.map(day => [day.date, day]));
  const groups = new Map<string, MenuDay[]>();
  for (const day of menus) {
    const month = day.date.slice(0, 7);
    const group = groups.get(month);
    if (group) group.push(day);
    else groups.set(month, [day]);
  }
  return <details className="dental-month dental-history">
    <summary className="dental-history-heading">
      <div><h2>Geçmiş menüler</h2><p className="dental-month-caption">{countFormat.format(menus.length)} gün</p></div>
      <ChevronDown className="dental-history-chevron" size={26} aria-hidden="true" />
    </summary>
    {archiveUnavailable && <p className="dental-outdated">Önceki ayların arşivi şu anda alınamadı.</p>}
    {unavailable && votes && <p className="dental-summary-note">Son doğrulanmış reytingler gösteriliyor.</p>}
    {menus.length === 0 && <p className="dental-empty">Henüz geçmiş menü bulunmuyor.</p>}
    {[...groups.entries()].map(([month, days]) => <details className="dental-history-month" key={month} open={month === menus[0]?.date.slice(0, 7)}>
      <summary><h3>{monthLabel(month)}</h3><span>{days.length} gün <ChevronDown size={16} aria-hidden="true" /></span></summary>
      <div className="dental-month-list">
        {days.map(day => <div className="dental-menu-row dental-history-row" key={day.date}>
          <div className="dental-menu-date"><b>{day.date.slice(-2)}</b><span>{new Intl.DateTimeFormat('tr-TR', { weekday: 'short', timeZone: ZONE }).format(new Date(day.date + 'T12:00:00+03:00'))}</span></div>
          <div className="dental-menu-items"><strong><span className="dental-list-icon" aria-hidden="true">{foodIcon(day.items[1] || day.items[0])}</span>{day.items[1] || day.items[0]}</strong><p>{day.items.filter((_, i) => i !== 1).join(' · ')}</p></div>
          <PastDayRating vote={voteMap.get(day.date)} loaded={votes !== null} unavailable={unavailable} />
        </div>)}
      </div>
    </details>)}
  </details>;
}

function OfficialMenuImage({ data }: { data: MenuData }) {
  const [attempt, setAttempt] = useState(0);
  let original = '';
  let versioned = '';
  try {
    const imageUrl = new URL(data.image, SOURCE);
    if (imageUrl.protocol === 'https:') {
      original = imageUrl.href;
      // A new source URL or verified monthly revision gets a fresh browser image.
      imageUrl.searchParams.set('v', data.month + '-' + data.checkedAt);
      versioned = imageUrl.href;
    }
  } catch { /* The official source link below remains available. */ }
  const src = attempt === 0 ? versioned : original;
  return <details className="dental-source"><summary>Resmî menü görseli <ChevronDown size={17} /></summary>
    {attempt >= 2 || !src ? <p>Görsel şu anda yüklenemedi. {original && <><a href={original} target="_blank" rel="noopener noreferrer">Görseli aç <ExternalLink size={13} /></a> veya </>}resmî sayfaya göz atın.</p> :
      <a href={src} target="_blank" rel="noopener noreferrer"><img key={src} src={src} loading="lazy" onError={() => setAttempt(n => n + 1)} alt={monthLabel(data.month) + ' resmî yemek listesi'} /></a>}
    <p>Kaynak: <a href={SOURCE} target="_blank" rel="noopener noreferrer">SDÜ Ağız ve Diş Sağlığı Hastanesi <ExternalLink size={13} /></a> · Kontrol: {dateLabel(data.checkedAt)}</p>
  </details>;
}

export function DisYemek() {
  const [now, setNow] = useState(() => new Date());
  const today = isoToday(now);
  useEffect(() => {
    let timer: number | undefined;
    const updateClock = () => {
      const current = new Date();
      setNow(current);
      if (timer !== undefined) window.clearTimeout(timer);
      timer = window.setTimeout(updateClock, nextClockRefresh(current));
    };
    updateClock();
    // Background pages may be suspended or their timers throttled.
    window.addEventListener('focus', updateClock);
    document.addEventListener('visibilitychange', updateClock);
    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
      window.removeEventListener('focus', updateClock);
      document.removeEventListener('visibilitychange', updateClock);
    };
  }, []);
  const [data, setData] = useState<MenuData | null>(null);
  const [archive, setArchive] = useState<MenuDay[]>([]);
  const [archiveUnavailable, setArchiveUnavailable] = useState(false);
  const [config, setConfig] = useState<VoteConfig | null>(null);
  const [voteRefresh, setVoteRefresh] = useState(0);
  const { days: voteDays, unavailable: votesUnavailable } = useDentalVoteDays(today, voteRefresh);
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
    fetch('/data/dis-yemek-archive.json?date=' + today, { cache: 'no-store', signal: controller.signal })
      .then(r => { if (!r.ok) throw new Error('Archive unavailable'); return r.json() as Promise<{ days: MenuDay[] }>; })
      .then(history => {
        if (!Array.isArray(history.days) || !history.days.every(day => /^\d{4}-\d{2}-\d{2}$/.test(day.date) && Array.isArray(day.items) && day.items.length > 0 && day.items.every(item => typeof item === 'string'))) throw new Error('Invalid archive');
        setArchive(history.days); setArchiveUnavailable(false);
      }).catch(() => { if (!controller.signal.aborted) setArchiveUnavailable(true); });
    return () => controller.abort();
  }, [today]);
  const menu = data?.days.find(d => d.date === today);
  const currentMonth = today.slice(0, 7);
  const isCurrent = data?.month === currentMonth;
  const upcoming = data?.days.filter(d => d.date > today) ?? [];
  const nextMenu = isCurrent ? upcoming[0] : undefined;
  const knownMenus = [...new Map([...archive, ...(data?.days ?? [])].map(day => [day.date, day])).values()];
  const past = knownMenus.filter(day => day.date < today).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <PageContainer className="dental-page-container">
      <div className="dental-page">
        <header className="dental-hero">
          <div className="dental-hero-text">
            <p className="dental-eyebrow"><Utensils size={16} /> SDÜ Ağız ve Diş Sağlığı Hastanesi</p>
            <h1>Diş Personel<br />Yemekhanesi</h1>
            <p>Günün en güzel molası. Afiyet olsun!</p>
            <time className="dental-date" dateTime={today}><CalendarDays size={24} aria-hidden="true" /><span>{fullDateLabel(today)}</span></time>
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
                <span className="dental-food-icon" aria-hidden="true">{foodIcon(item)}</span>
                <div><h3>{item}</h3></div>
              </article>
            ))}</div>
          ) : <div className="dental-empty"><Coffee size={30} /><div><strong>{status === 'error' ? 'Yemek listesi bağlantısı şu anda yüklenemedi.' : !isCurrent ? 'Bu ayın menüsü henüz güncellenmedi.' : 'Bugün için yayımlanmış menü bulunmuyor.'}</strong><p>{nextMenu ? 'Sıradaki menü: ' + dateLabel(nextMenu.date) : 'Güncel liste için resmî kaynağa göz atabilirsiniz.'}</p><a href={SOURCE} target="_blank" rel="noopener noreferrer">Resmî yemek listesi <ExternalLink size={13} /></a></div></div>}
        </section>
        {menu && <DailyRating key={today} date={today} prompt={ratingTitle(now)} config={config} onSent={() => setVoteRefresh(n => n + 1)} onClockRefresh={() => setNow(new Date())} />}
        <VoteSummary date={today} days={voteDays} unavailable={votesUnavailable} />
        {(data || archive.length > 0) && <WeeklyChampion date={today} menus={knownMenus} votes={voteDays} unavailable={votesUnavailable} />}
        {data && <section className="dental-month" aria-labelledby="dental-month-title">
          <div className="dental-section-head"><div><h2 id="dental-month-title">Sonraki menüler</h2><p className="dental-month-caption">{monthLabel(data.month)}</p></div><CalendarDays size={28} /></div>
          {!isCurrent && <p className="dental-outdated">Son doğrulanmış ay gösteriliyor. Yeni ayın menüsü henüz yayımlanmadı veya aktarılmadı.</p>}
          <div className="dental-month-list">
            {upcoming.length === 0 && <p className="dental-empty">Bu listede sonraki günler için yayımlanmış menü bulunmuyor.</p>}
            {upcoming.map(day => <div className="dental-menu-row" key={day.date}>
              <div className="dental-menu-date"><b>{day.date.slice(-2)}</b><span>{new Intl.DateTimeFormat('tr-TR', { weekday: 'short', timeZone: ZONE }).format(new Date(day.date + 'T12:00:00+03:00'))}</span></div>
              <div className="dental-menu-items"><strong><span className="dental-list-icon" aria-hidden="true">{foodIcon(day.items[1] || day.items[0])}</span>{day.items[1] || day.items[0]}</strong><p>{day.items.filter((_, i) => i !== 1).join(' · ')}</p></div>
            </div>)}
          </div>
          <OfficialMenuImage key={data.month + data.image + data.checkedAt} data={data} />
        </section>}
        {(data || archive.length > 0) && <PastMenus menus={past} votes={voteDays} unavailable={votesUnavailable} archiveUnavailable={archiveUnavailable} />}
        <footer className="dental-footer"><a href="/hastane-yemek/">SDÜ Hastane Yemekhanesi →</a><a href="/universite-yemek/">SDÜ Öğrenci Yemek Menüsü →</a></footer>
        <aside className="dental-source" aria-label="Feragatname ve Bilgilendirme">
          <strong>Feragatname &amp; Bilgilendirme</strong>
          <p>Bu platform eğlence, bilgilendirme ve kişisel proje amaçlıdır. SDÜ’nün resmî bir hizmeti değildir. Menü bilgileri resmî SDÜ kaynaklarıyla farklılık gösterebilir; güncel bilgi için <a href={SOURCE} target="_blank" rel="noopener noreferrer">resmî yemek listesi <ExternalLink size={13} /></a> esas alınmalıdır. Reytingler ziyaretçilerin kişisel görüşlerini yansıtır.</p>
        </aside>
      </div>
    </PageContainer>
  );
}
