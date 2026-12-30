import { useEffect } from 'react';
import { PAGE_REGISTRY } from '../core/data/registry';
import { getCanonicalUrl, getStructuredData } from '../core/seo/seo-utils';
import { PITFALLS } from '../data/tani-tuzaklari';
import { findGuideSection, guideUrl, GUIDE_ROOT } from '../data/pathologyGuide';
import { pitfallUrl } from '../utils/pitfallBlogLinks.js';

interface SEOProps {
  currentPage: string;
}

export const SEO = ({ currentPage }: SEOProps) => {
  useEffect(() => {
    // Blog liste, sayfalama ve yazı sayfaları kendi SEO verilerini yönetir.
    // Bu kontrol olmazsa genel /blog metadatası yazıya özel başlığı ve canonical URL'yi ezer.
    if (currentPage === 'blog') return;

    const requestedId = currentPage === 'tani-tuzaklari'
      ? window.location.pathname.replace(/^\/+|\/+$/g, '').split('/').slice(1).join('/')
      : '';
    const detail = requestedId ? PITFALLS.find((p) => p.id === decodeURIComponent(requestedId)) : undefined;
    const isMissingDetail = Boolean(requestedId && !detail);
    const isNotFound = currentPage === '404' || isMissingDetail;
    const guide = currentPage === 'baktigim-biyopsiler' ? findGuideSection(window.location.pathname) : undefined;
    const baseMeta = PAGE_REGISTRY[currentPage] || PAGE_REGISTRY.home;
    const meta = detail ? {
      ...baseMeta,
      title: `${detail.titleTR} | Tanı Tuzakları | Prof Dr Metin Çiriş`,
      description: detail.teaser,
      keywords: detail.tags.join(', '),
    } : guide ? {
      ...baseMeta,
      title: `${guide.title} | Patoloji Okuma Rehberi | Prof Dr Metin Çiriş`,
      description: guide.introduction,
      keywords: guide.topics.map(topic => topic.title).join(', '),
    } : baseMeta;
    const canonicalUrl = isNotFound ? `${window.location.origin}${window.location.pathname}`
      : detail ? getCanonicalUrl(pitfallUrl(detail.id)) : guide ? getCanonicalUrl(guideUrl(guide.id)) : getCanonicalUrl(meta.slug);

    document.title = isNotFound ? 'Sayfa bulunamadı | Metin Çiriş' : meta.title;

    let metaDescription = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]',
    );
    if (!metaDescription) {
      metaDescription = document.createElement('meta');
      metaDescription.setAttribute('name', 'description');
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute('content', isNotFound ? 'Aradığınız sayfa bulunamadı.' : meta.description);

    let metaKeywords = document.querySelector<HTMLMetaElement>(
      'meta[name="keywords"]',
    );
    if (meta.keywords) {
      if (!metaKeywords) {
        metaKeywords = document.createElement('meta');
        metaKeywords.setAttribute('name', 'keywords');
        document.head.appendChild(metaKeywords);
      }
      metaKeywords.setAttribute('content', meta.keywords);
    } else {
      metaKeywords?.remove();
    }

    let canonicalLink = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    let robotsMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="robots"]',
    );
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute(
      'content',
      isNotFound
        ? 'noindex, nofollow'
        : meta.noindex
          ? 'noindex, follow'
          : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
    );

    const setMeta = (
      selector: string,
      attribute: 'name' | 'property',
      key: string,
      content: string,
    ) => {
      let element = document.querySelector<HTMLMetaElement>(selector);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, key);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    const imageUrl = 'https://metinciris.com.tr/img/og-card.jpg';
    setMeta('meta[property="og:title"]', 'property', 'og:title', meta.title);
    setMeta(
      'meta[property="og:description"]',
      'property',
      'og:description',
      meta.description,
    );
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMeta('meta[property="og:type"]', 'property', 'og:type', 'website');
    setMeta('meta[property="og:image"]', 'property', 'og:image', imageUrl);
    setMeta('meta[property="og:image:secure_url"]', 'property', 'og:image:secure_url', imageUrl);
    setMeta('meta[property="og:image:type"]', 'property', 'og:image:type', 'image/jpeg');
    setMeta('meta[property="og:image:width"]', 'property', 'og:image:width', '1200');
    setMeta('meta[property="og:image:height"]', 'property', 'og:image:height', '630');
    setMeta('meta[property="og:image:alt"]', 'property', 'og:image:alt', meta.title);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
    setMeta(
      'meta[name="twitter:description"]',
      'name',
      'twitter:description',
      meta.description,
    );
    setMeta('meta[name="twitter:url"]', 'name', 'twitter:url', canonicalUrl);
    setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', imageUrl);
    setMeta('meta[name="twitter:image:alt"]', 'name', 'twitter:image:alt', meta.title);

    let jsonLdScript = document.querySelector<HTMLScriptElement>(
      'script[type="application/ld+json"]',
    );
    if (!jsonLdScript) {
      jsonLdScript = document.createElement('script');
      jsonLdScript.setAttribute('type', 'application/ld+json');
      document.head.appendChild(jsonLdScript);
    }
    jsonLdScript.textContent = JSON.stringify(detail ? {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: detail.titleTR,
      description: detail.teaser,
      url: canonicalUrl,
      dateModified: detail.updatedAt,
      author: { '@type': 'Person', name: 'Prof. Dr. İbrahim Metin Çiriş' },
      publisher: { '@type': 'Person', name: 'Prof. Dr. İbrahim Metin Çiriş' },
      isPartOf: { '@type': 'CollectionPage', name: 'Patoloji Tanı Tuzakları', url: 'https://metinciris.com.tr/tani-tuzaklari/' },
    } : guide ? {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: guide.title,
      description: guide.introduction,
      url: canonicalUrl,
      inLanguage: 'tr-TR',
      isPartOf: { '@type': 'CollectionPage', name: 'Patoloji Okuma Rehberi', url: getCanonicalUrl(GUIDE_ROOT) },
    } : getStructuredData(currentPage));

    const setAlternate = (hreflang: string) => {
      let link = document.querySelector<HTMLLinkElement>(
        `link[rel="alternate"][hreflang="${hreflang}"]`,
      );
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'alternate');
        link.setAttribute('hreflang', hreflang);
        document.head.appendChild(link);
      }
      link.setAttribute('href', canonicalUrl);
    };

    setAlternate('tr');
    setAlternate('x-default');
  }, [currentPage]);

  return null;
};
