/** Google Analytics yalnizca acik onaydan sonra yuklenir. */
import { COOKIE_CONSENT_CHANGED, COOKIE_CONSENT_KEY, getAnalyticsConsent } from './cookieConsent';

const GA_ID = 'G-VPRW46LHZ7';
let started = false;
let loaded = false;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

function disableGA(value: boolean): void {
  (window as unknown as Record<string, unknown>)['ga-disable-' + GA_ID] = value;
}

function deleteGACookies(): void {
  const host = window.location.hostname.split('.');
  const domains = [undefined, ...host.slice(0, -1).map((_, i) => host.slice(i).join('.'))];
  const names = document.cookie.split(';').map((p) => p.trim().split('=')[0])
    .filter((n) => n === '_ga' || n.startsWith('_ga_') || n === '_gid' || n.startsWith('_gat'));
  for (const name of names) {
    for (const domain of domains) {
      document.cookie = name + '=; Max-Age=0; path=/; SameSite=Lax' + (domain ? '; domain=' + domain : '');
    }
  }
}

function applyConsent(userChanged = false): void {
  const accepted = getAnalyticsConsent() === 'accepted';
  disableGA(!accepted);
  if (!accepted) {
    window.gtag?.('consent', 'update', { analytics_storage: 'denied', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied' });
    lastPath = undefined;
    deleteGACookies();
    return;
  }
  if (!window.gtag) {
    window.dataLayer = window.dataLayer || [];
    // Google tag expects an Arguments object in the command queue.
    // eslint-disable-next-line prefer-rest-params -- gtag requires Arguments, not a rest array.
    window.gtag = function () { window.dataLayer?.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'denied', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied',
    });
    window.gtag('js', new Date());
  }
  window.gtag('consent', 'update', {
    analytics_storage: 'granted', ad_storage: 'denied',
    ad_user_data: 'denied', ad_personalization: 'denied',
  });
  if (!loaded) {
    loaded = true;
    window.gtag('config', GA_ID, { send_page_view: false });
    const script = document.createElement('script');
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    script.async = true;
    script.id = 'consent-google-analytics';
    document.head.appendChild(script);
  }
  if (userChanged) trackPageView(document.title);
}

export function initializeAnalytics(): void {
  if (typeof window === 'undefined' || started) return;
  started = true;
  applyConsent();
  window.addEventListener(COOKIE_CONSENT_CHANGED, () => applyConsent(true));
  window.addEventListener('storage', (event: StorageEvent) => {
    if (event.key === COOKIE_CONSENT_KEY || event.key === null) applyConsent(true);
  });
}

export function trackEvent(eventName: string, params: Record<string, string | number | boolean> = {}): void {
  if (typeof window === 'undefined' || getAnalyticsConsent() !== 'accepted') return;
  try {
    window.gtag?.('event', eventName, params);
  } catch {
    // Analitik hatasi sayfayi etkilemez.
  }
}

function group(path: string): string {
  const slug = path.split('/').filter(Boolean)[0] || '';
  if (['hastane-yemek','ogrenci-yemek','universite-yemek','dis-yemek'].includes(slug)) return 'Yemekhane';
  if ('az patoloji-raporunu-okuma blog biyopsi-sonucu baktigim-biyopsiler rcb-calculator donem-3 galeri sinav-analizi fetus-uzunluklari gist-raporlama makale svs-reader tani-tuzaklari ayin-vakasi makale-takip lenf-nodu pubmed-trend online-test-analiz pubmed-makale-takip sjogren-raporlama tiiab-raporlama endoskopi-raporlama kolorektal-rapor prostat-igne-biyopsi ngs ngs-test-secimi patoloji-sozlugu mitoz-donusturucu hematoloji-hesaplayici testis-ght-ihk tiroid-papiller-karsinom meme-her2'.split(' ').includes(slug)) return 'Patoloji';
  return slug ? 'Diğer' : 'Ana sayfa';
}

let lastPath: string | undefined;
export function trackPageView(pageName: string): void {
  if (typeof window === 'undefined') return;
  if (getAnalyticsConsent() !== 'accepted') return;
  const { origin, pathname } = window.location;
  if (lastPath === pathname) return;
  lastPath = pathname;
  trackEvent('page_view', {
    page_title: document.title || pageName,
    page_location: origin + pathname,
    content_group: group(pathname),
  });
}

export function trackClick(label: string, category = 'engagement'): void {
  trackEvent('click', { event_category: category, event_label: label });
}
