import { useEffect } from 'react';
import { SEO_CONFIG, buildCanonicalUrl } from '../../config/seoConfig';
import { trackPageView } from '../../utils/analytics';

const upsertMeta = (selector, attrName, attrValue, content) => {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(selector);
  if (!content) {
    if (el) el.remove();
    return;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

const upsertLink = (selector, attrs) => {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('link');
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
};

/**
 * Zero-dependency route-level SEO head manager.
 * Dynamically synchronizes title, meta description, robots, canonical URL,
 * hreflang alternates, Open Graph, Twitter Card, html[lang], and JSON-LD schema.
 */
export const SeoHead = ({
  title,
  description,
  path = '/',
  canonicalPath,
  lang = 'en',
  robots = 'index, follow, max-image-preview:large, max-snippet:-1',
  ogType = 'website',
  ogImage = SEO_CONFIG.DEFAULT_OG_IMAGE,
  alternates = [],
  jsonLd = []
}) => {
  const fullTitle = title || `${SEO_CONFIG.OFFICIAL_LEGAL_NAME}, Bhusawal | Dr. Parag Keshav Mahajan`;
  const canonicalUrl = buildCanonicalUrl(canonicalPath || path);
  const ogLocale = lang === 'mr' ? 'mr_IN' : 'en_IN';
  const serializedAlternates = JSON.stringify(alternates);
  const serializedJsonLd = JSON.stringify(jsonLd);

  useEffect(() => {
    if (typeof document === 'undefined') return;

    document.title = fullTitle;
    document.documentElement.lang = lang;

    upsertMeta('meta[name="description"]', 'name', 'description', description);
    upsertMeta('meta[name="robots"]', 'name', 'robots', robots);

    // Canonical URL
    upsertLink('link[rel="canonical"]', { rel: 'canonical', href: canonicalUrl });

    // Open Graph
    upsertMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    upsertMeta('meta[property="og:description"]', 'property', 'og:description', description);
    upsertMeta('meta[property="og:type"]', 'property', 'og:type', ogType);
    upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    upsertMeta('meta[property="og:site_name"]', 'property', 'og:site_name', SEO_CONFIG.SITE_NAME);
    upsertMeta('meta[property="og:image"]', 'property', 'og:image', ogImage);
    upsertMeta('meta[property="og:locale"]', 'property', 'og:locale', ogLocale);

    // Twitter Card
    upsertMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
    upsertMeta('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle);
    upsertMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    upsertMeta('meta[name="twitter:image"]', 'name', 'twitter:image', ogImage);

    // Hreflang alternates
    document.head.querySelectorAll('link[data-seo-hreflang="true"]').forEach((node) => node.remove());
    const parsedAlternates = JSON.parse(serializedAlternates);
    parsedAlternates.forEach(({ hrefLang, href }) => {
      const link = document.createElement('link');
      link.setAttribute('rel', 'alternate');
      link.setAttribute('hreflang', hrefLang);
      link.setAttribute('href', href.startsWith('http') ? href : buildCanonicalUrl(href));
      link.setAttribute('data-seo-hreflang', 'true');
      document.head.appendChild(link);
    });

    // Route-level JSON-LD structured data
    document.head.querySelectorAll('script[data-seo-jsonld="true"]').forEach((node) => node.remove());
    const parsedSchemas = JSON.parse(serializedJsonLd);
    const schemaList = Array.isArray(parsedSchemas) ? parsedSchemas : parsedSchemas ? [parsedSchemas] : [];
    schemaList.filter(Boolean).forEach((schema) => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-seo-jsonld', 'true');
      script.text = JSON.stringify(schema);
      document.head.appendChild(script);
    });

    // Track SPA page view if GA4 is configured
    trackPageView(canonicalPath || path, fullTitle);
  }, [
    fullTitle,
    description,
    canonicalUrl,
    lang,
    robots,
    ogType,
    ogImage,
    ogLocale,
    serializedAlternates,
    serializedJsonLd,
    canonicalPath,
    path
  ]);

  return null;
};

export default SeoHead;
