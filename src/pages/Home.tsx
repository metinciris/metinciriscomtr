import React from 'react';
import { PageContainer } from '../components/PageContainer';
import { MetroTile } from '../components/MetroTile';
import {
  MessageSquare,
  FileText,
  BookOpen,
  Lightbulb,
  Utensils,
  GraduationCap,
  Briefcase,
  BookMarked,
  Building2,
  FolderOpen,
  Phone,
  Microscope,
  Ship,
  Calendar,
  Landmark,
  Dna,
  Camera,
  Clock,
  ChevronDown,
} from 'lucide-react';
import { useWeather } from '../hooks/useWeather';
import { useRecentPages } from '../hooks/useRecentPages';
import {
  TIP_SUBTITLES,
  ILETISIM_SUBTITLES,
  DIS_SUBTITLES,
  ECZA_SUBTITLES,
  MAKALE_SUBTITLES,
  GALERI_SUBTITLES,
  HASTANE_YEMEK_SUBTITLES,
  YAYIN_SUBTITLES,
  PORTFOLYO_SUBTITLES,
  DIGER_SUBTITLES,
  NGS_SUBTITLES,
  BLOG_SUBTITLES,
  TANI_TUZAKLARI_SUBTITLES,
  BIYOPSI_SUBTITLES,
  SOZLUK_SSS_SUBTITLES,
  BAKTIGIM_SUBTITLES,
  UNIVERSITE_SUBTITLES,
} from '../data/homeSubtitles';
import { HomeLatestBlog } from '../components/HomeLatestBlog';
import { HomeSlideQuestion } from '../components/HomeSlideQuestion';
import './Home.css';

interface HomeProps {
  onNavigate: (page: string) => void;
}

/* ──────────────────────────────────────────────
   Kurum bilgisi — ayrı const olarak tutulur,
   kurum değişikliğinde sadece burası güncellenir.
   ────────────────────────────────────────────── */
const INSTITUTION = {
  name: 'Süleyman Demirel Üniversitesi',
  faculty: 'Tıp Fakültesi',
  department: 'Tıbbi Patoloji Anabilim Dalı',
  city: 'Isparta',
};

/* ──────────────────────────────────────────────
   Dış ders notu bağlantıları (Universite.tsx ile tutarlı)
   ────────────────────────────────────────────── */
const DROPBOX_DIS =
  'https://www.dropbox.com/scl/fo/ux2nae6xf2vc09m63jwwj/AOfBeT92mkwxHs0wt-VIZDQ/Di%C5%9F%20hekimli%C4%9Fi?dl=0&rlkey=4z1tpnwnam9pxt0vo2no8t8v6&subfolder_nav_tracking=1';

const DROPBOX_ECZA =
  'https://www.dropbox.com/scl/fo/ux2nae6xf2vc09m63jwwj/APcXz0YMCCY2ZVcsb62t80w/Eczac%C4%B1l%C4%B1k?dl=0&rlkey=4z1tpnwnam9pxt0vo2no8t8v6&subfolder_nav_tracking=1';

export function Home({ onNavigate }: HomeProps) {
  /* ── Sabit alt açıklamalar: ekran okuyucu dostu, ek zamanlayıcı yok ── */
  const iletisimSubtitle   = ILETISIM_SUBTITLES[0] ?? '';
  const biyopsiSubtitle    = BIYOPSI_SUBTITLES[0] ?? '';
  const sozlukSssSubtitle = SOZLUK_SSS_SUBTITLES[0] ?? '';
  const baktigimSubtitle   = BAKTIGIM_SUBTITLES[0] ?? '';
  const hastaneYemekSub    = HASTANE_YEMEK_SUBTITLES[0] ?? '';

  const tipSubtitle        = TIP_SUBTITLES[0] ?? '';
  const disSubtitle        = DIS_SUBTITLES[0] ?? '';
  const eczaSubtitle       = ECZA_SUBTITLES[0] ?? '';
  const makaleSubtitle     = MAKALE_SUBTITLES[0] ?? '';
  const galeriSubtitle     = GALERI_SUBTITLES[0] ?? '';

  const ngsSubtitle        = NGS_SUBTITLES[0] ?? '';
  const yayinSubtitle      = YAYIN_SUBTITLES[0] ?? '';
  const portfolyoSubtitle  = PORTFOLYO_SUBTITLES[0] ?? '';
  const blogSubtitle       = BLOG_SUBTITLES[0] ?? '';
  const taniTuzaklariSubtitle = TANI_TUZAKLARI_SUBTITLES[0] ?? '';
  const universiteSubtitle = UNIVERSITE_SUBTITLES[0] ?? '';
  const digerSubtitle      = DIGER_SUBTITLES[0] ?? '';

  /* ── Hava durumu (Isparta) – Open-Meteo ── */
  const weather = useWeather();
  const frostText = weather.frostWarning
    ? `${weather.frostWarning.period} araç camında buzlanma riski: ${weather.frostWarning.level}` : null;
  // Remount only the icon so every click restarts the full CSS animation.
  const [weatherBounce, setWeatherBounce] = React.useState(0);
  const bounceWeatherIcon = () => setWeatherBounce(value => value + 1);
  const precipitation = weather.variant === 'snow' ? 'snow' :
    weather.variant === 'rain' || weather.variant === 'storm' ? 'rain' : null;

  /* ── Son kullanılan araçlar ── */
  const { recentPages } = useRecentPages();

  /* ── Son güncelleme etiketi ── */
  const weatherUpdated = weather.temp !== null ? 'Canlı veri' : 'Yükleniyor…';

  // Mobile has a direct dining tile below the collapsible student resources.
  // Desktop keeps the original dining tile beside the dental lecture notes.
  const diningTile = (size: 'medium' | 'wide') => (
    <MetroTile
      title="Diş Yemekhanesi"
      subtitle="Diş personel günlük menüsü"
      icon={<Utensils size={38} />}
      color="tile-edu-utility"
      size={size}
      href="/ogrenci-yemek/"
      onClick={() => onNavigate('ogrenci-yemek')}
    />
  );

  /* Öğrenci kaynakları: mobilden açılır panel, masaüstünde aynı kartlar. */
  const studentTiles = (includeDining: boolean) => (
    <>
              {/* Geniş: Tıp Fakültesi Ders Notları */}
              <MetroTile
                title="Tıp Fakültesi Patoloji Ders Notları"
                subtitle={tipSubtitle}
                icon={<BookMarked size={38} />}
                color="tile-edu-primary"
                size="wide"
                href="/donem-3/"
                onClick={() => onNavigate('donem-3')}
              />

              {/* Diş Hekimliği */}
              <MetroTile
                title="Diş Hekimliği Patoloji Ders Notları"
                subtitle={disSubtitle}
                icon={<FolderOpen size={38} />}
                color="tile-edu-a"
                size="medium"
                href={DROPBOX_DIS}
                target="_blank"
                rel="noopener noreferrer"
              />

              {/* Masaüstünde Diş Hekimliği ders notlarının yanında. */}
              {includeDining && diningTile('medium')}

              {/* Eczacılık */}
              <MetroTile
                title="Eczacılık Patoloji Ders Notları"
                subtitle={eczaSubtitle}
                icon={<FolderOpen size={38} />}
                color="tile-edu-b"
                size="medium"
                href={DROPBOX_ECZA}
                target="_blank"
                rel="noopener noreferrer"
              />

              {/* Ders Programları */}
              <MetroTile
                title="Patoloji Ders Programları"
                subtitle="Güncel ders takvimi"
                icon={<GraduationCap size={38} />}
                color="tile-edu-c"
                size="medium"
                href="/ders-programi/"
                onClick={() => onNavigate('ders-programi')}
              />

    </>
  );

  return (
    <div className="home-weather-scene min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200 transition-colors duration-300">
      {precipitation && <div className={`home-precipitation home-precipitation-${precipitation}`} aria-hidden="true" />}
      <div className="home-weather-content">
      <PageContainer>

        {/* ══════════ KİMLİK ALANI (üst tanıtım) ══════════ */}
        <section className="home-identity" aria-label="Profesyonel tanıtım">
          <h1 className="home-identity-name">Prof. Dr. İbrahim Metin Çiriş</h1>
          <p className="home-identity-title">Tıbbi Patoloji Uzmanı ve Akademisyen</p>
          <p className="home-identity-desc">
            Biyopsi ve cerrahi patoloji örneklerini değerlendiren; tanısal patoloji,
            moleküler patoloji ve dijital patoloji alanlarında çalışan akademisyen.
          </p>
          <p className="home-identity-institution">
            {INSTITUTION.name} · {INSTITUTION.faculty} · {INSTITUTION.department} · {INSTITUTION.city}
          </p>
          <ul className="home-identity-links">
            <li><a href="/portfolyo/">Özgeçmiş</a></li>
            <li><a href="/yayinlar/">Yayınlar</a></li>
            <li>
              <a
                href="https://orcid.org/0000-0002-5619-4989"
                target="_blank"
                rel="noopener noreferrer"
              >
                ORCID
              </a>
            </li>
            <li>
              <a
                href="https://pubmed.ncbi.nlm.nih.gov/?term=ciris+M"
                target="_blank"
                rel="noopener noreferrer"
              >
                PubMed
              </a>
            </li>
            <li><a href="/iletisim/">İletişim</a></li>
          </ul>
        </section>

        {/* ══════════ SON KULLANILAN ARAÇLAR (Hızlı Erişim) ══════════ */}
        {recentPages.length > 0 && (
          <section className="mb-8 p-4 bg-white/80 backdrop-blur-md rounded-2xl border border-slate-200/80 shadow-sm" aria-label="Son ziyaret edilenler">
            <div className="flex items-center space-x-2 mb-3 text-slate-700 font-semibold text-sm">
              <Clock size={16} className="text-blue-600" />
              <span>Son Ziyaret Ettiğiniz Araçlar</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {recentPages.map((item) => (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className="px-3.5 py-1.5 bg-blue-50/80 hover:bg-blue-100 text-blue-700 rounded-xl text-xs font-medium border border-blue-200/60 transition-all flex items-center space-x-1.5 cursor-pointer"
                >
                  <span>{item.navLabel}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* ══════════ KARO IZGARASI ══════════ */}
        <div className="home-sections grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10">

          {/* ══ HASTALAR ══ */}
          <div className="home-section home-section-patients">
            <h2 className="mb-1 text-xl font-bold">Hastalar</h2>
            <p className="mb-3 text-sm text-slate-600">
              Biyopsi sonuçları, patoloji raporları, iletişim ve günlük pratik bilgiler.
            </p>
            <div className="home-tile-grid grid grid-cols-2 gap-3">

              {/* Geniş: İletişim */}
              <MetroTile
                title="İletişim"
                subtitle={iletisimSubtitle}
                icon={<Phone size={38} />}
                color="tile-patient-primary"
                size="wide"
                href="/iletisim/"
                onClick={() => onNavigate('iletisim')}
              />

              {/* Biyopsi ve Patoloji */}
              <MetroTile
                title="Biyopsi ve Patoloji"
                subtitle={biyopsiSubtitle}
                icon={<FileText size={38} />}
                color="tile-patient-a"
                size="medium"
                href="/biyopsi-sonucu/"
                onClick={() => onNavigate('biyopsi-sonucu')}
              />

              {/* Patoloji Sözlüğü ve SSS */}
              <MetroTile
                title="Patoloji Sözlüğü & SSS"
                subtitle={sozlukSssSubtitle}
                icon={<MessageSquare size={38} />}
                color="tile-patient-b"
                size="medium"
                href="/patoloji-sozlugu/"
                onClick={() => onNavigate('patoloji-sozlugu')}
              />

              {/* Baktığım Biyopsiler */}
              <MetroTile
                title="Baktığım Biyopsiler"
                subtitle={baktigimSubtitle}
                icon={<BookOpen size={38} />}
                color="tile-patient-c"
                size="medium"
                href="/baktigim-biyopsiler/"
                onClick={() => onNavigate('baktigim-biyopsiler')}
              />

              {/* Nöbetçi Eczane */}
              <MetroTile
                title="Isparta Nöbetçi Eczane"
                subtitle="Güncel nöbetçi eczane listesi"
                icon={<Building2 size={38} />}
                color="tile-accent-danger"
                size="medium"
                href="/nobetci-eczane/"
                onClick={() => onNavigate('nobetci-eczane')}
              />

              {/* Hastane Yemek */}
              <MetroTile
                title="SDÜ Hastane Yemek"
                subtitle={hastaneYemekSub}
                icon={<Utensils size={38} />}
                color="tile-patient-utility"
                size="medium"
                href="/hastane-yemek/"
                onClick={() => onNavigate('hastane-yemek')}
              />

              {/* Hava Durumu */}
              <div className={`home-weather-tile home-weather-${weather.variant}`}
                role="button" tabIndex={0}
                aria-label={`Isparta hava durumu, ${weather.temp !== null ? weather.temp + ' derece' : 'yükleniyor'}.${frostText ? ` ${frostText}.` : ''} Simgeyi hareket ettir.`}
                onClick={bounceWeatherIcon}
                onKeyDown={event => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    if (!event.repeat) bounceWeatherIcon();
                  }
                }}>
                <div className="home-weather-header">
                  <span className="home-weather-city">ISPARTA</span>
                  <span className="home-weather-updated">{weatherUpdated}</span>
                </div>
                <div className="home-weather-main">
                  <span key={weatherBounce} className={`home-weather-icon${weatherBounce > 0 ? ' home-weather-bounce' : ''}`}>{weather.icon}</span>
                  <span className="home-weather-temp">
                    {weather.temp !== null ? `${weather.temp}°` : '--'}
                  </span>
                </div>
                {frostText && (
                  <span className="home-weather-frost" title="Açıkta park edilen araçlar için yaklaşık tahmin">
                    ❄️ {frostText}
                  </span>
                )}
              </div>

            </div>

            {/* Mobil: Hastalar bölümünün altında, bir karo gibi açılan öğrenci kaynakları. */}
            <details className="group mt-4 overflow-hidden rounded-2xl border border-indigo-200 bg-white shadow-lg lg:hidden">
              <summary className="relative flex h-40 cursor-pointer list-none flex-col justify-between bg-gradient-to-br from-indigo-600 to-blue-700 p-5 text-white transition-[filter] hover:brightness-110 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-[-4px] focus-visible:outline-white [&::-webkit-details-marker]:hidden">
                <span className="flex items-start justify-between">
                  <GraduationCap size={38} aria-hidden="true" className="text-white/95" />
                  <ChevronDown size={24} aria-hidden="true" className="text-white/90 transition-transform duration-200 group-open:rotate-180" />
                </span>
                <span>
                  <span className="block text-lg font-bold leading-snug">Öğrenci Kaynakları</span>
                  <span className="mt-1 block text-sm text-white/90">Ders notları ve programlar</span>
                </span>
              </summary>
              <div className="border-t border-indigo-100 bg-white p-3">
                <div className="grid grid-cols-2 gap-3">
                  {studentTiles(false)}
                  <HomeSlideQuestion />
                </div>
              </div>
            </details>

            {/* Mobil: Öğrenci kaynaklarını açmadan doğrudan yemekhaneye ulaşılır. */}
            <div className="mt-3 lg:hidden">
              {diningTile('wide')}
            </div>
          </div>

          {/* ══ PATOLOJİ VE EĞİTİM ══ */}
          <div className="home-section home-section-education">
            <h2 className="mb-1 text-xl font-bold">Patoloji ve Eğitim</h2>
            <p className="mb-3 text-sm text-slate-600">
              Patoloji eğitimi, ders notları, güncel vakalar ve mesleki kaynaklar.
            </p>
            <div className="home-tile-grid grid grid-cols-2 gap-3">

              {/* Öğrenci kartları mobilde yukarıdaki panelde; masaüstünde burada. */}
              <div className="hidden lg:contents">
                {studentTiles(true)}
              </div>

              {/* Patoloji Radarı */}
              <MetroTile
                title="Patoloji Radarı"
                subtitle={makaleSubtitle}
                icon={<Calendar size={38} />}
                color="tile-edu-radar"
                size="medium"
                href="/makale-takip/"
                onClick={() => onNavigate('makale-takip')}
              />

              {/* Sanal Mikroskop Galerisi */}
              <MetroTile
                title="Sanal Mikroskop Galerisi"
                subtitle={galeriSubtitle}
                icon={<Microscope size={38} aria-hidden="true" />}
                color="tile-edu-galeri"
                size="medium"
                href="/galeri/"
                onClick={() => onNavigate('galeri')}
              >
                <span className="home-gallery-nautical" aria-hidden="true">
                  <Ship size={30} />
                </span>
              </MetroTile>

            </div>
          </div>

          {/* ══ AKADEMİK / PROFESYONEL ══ */}
          <div className="home-section home-section-academic">
            <h2 className="mb-1 text-xl font-bold">Akademik / Profesyonel</h2>
            <p className="mb-3 text-sm text-slate-600">
              Yayınlar, özgeçmiş, moleküler patoloji ve profesyonel çalışmalar.
            </p>
            <div className="home-tile-grid grid grid-cols-2 gap-3">

              {/* Yayınlar */}
              <MetroTile
                title="Yayınlar"
                subtitle={yayinSubtitle}
                icon={<FileText size={38} />}
                color="tile-acad-pub"
                size="medium"
                href="/yayinlar/"
                onClick={() => onNavigate('yayinlar')}
              />

              {/* Özgeçmiş */}
              <MetroTile
                title="Özgeçmiş"
                subtitle={portfolyoSubtitle}
                icon={<Briefcase size={38} />}
                color="tile-acad-cv"
                size="medium"
                href="/portfolyo/"
                onClick={() => onNavigate('portfolyo')}
              />

              {/* NGS ve Moleküler Patoloji */}
              <MetroTile
                title="NGS ve Moleküler Patoloji"
                subtitle={ngsSubtitle}
                icon={<Dna size={38} />}
                color="tile-acad-primary"
                size="medium"
                href="/ngs/"
                onClick={() => onNavigate('ngs')}
              />

              {/* Podcast */}
              <MetroTile
                title="Patoloji Podcast"
                subtitle="Sesli makale ve vaka özetleri"
                icon={<MessageSquare size={38} />}
                color="tile-acad-podcast"
                size="medium"
                href="/podcast/"
                onClick={() => onNavigate('podcast')}
              />

              {/* Blog / Patoloji Notları */}
              <MetroTile
                title="Patoloji Notları"
                subtitle={blogSubtitle}
                icon={<BookOpen size={38} />}
                color="tile-acad-blog"
                size="medium"
                href="/blog/"
                onClick={() => onNavigate('blog')}
              />

              {/* Tanı Tuzakları */}
              <MetroTile
                title="Tanı Tuzakları"
                subtitle={taniTuzaklariSubtitle}
                icon={<Lightbulb size={38} />}
                color="tile-acad-pitfalls"
                size="medium"
                href="/tani-tuzaklari/"
                onClick={() => onNavigate('tani-tuzaklari')}
              />

              {/* SDÜ ve Üniversite */}
              <MetroTile
                title="SDÜ ve Üniversite"
                subtitle={universiteSubtitle}
                icon={<Landmark size={38} />}
                color="tile-acad-uni"
                size="medium"
                href="/universite/"
                onClick={() => onNavigate('universite')}
              />

              {/* Diğer Çalışmalar */}
              <MetroTile
                title="Diğer Çalışmalar"
                subtitle={digerSubtitle}
                icon={<FolderOpen size={38} />}
                color="tile-acad-other"
                size="medium"
                href="/diger-calismalar/"
                onClick={() => onNavigate('diger-calismalar')}
              />

            </div>
          </div>

        </div>
        <div className="home-bottom-features">
          <HomeSlideQuestion placement="desktop" />
          <HomeLatestBlog />
        </div>
      </PageContainer>
      </div>
    </div>
  );
}
