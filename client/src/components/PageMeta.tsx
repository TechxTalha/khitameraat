import { useEffect } from 'react';
import {
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  SITE_ORIGIN,
  formatSeoTitle,
  normalizeSeoPath,
  toAbsoluteSeoUrl,
} from '../lib/seo';

interface PageMetaProps {
  title: string;
  description: string;
  canonicalPath?: string;
  ogImage?: string;
  ogImageAlt?: string;
  ogType?: 'website' | 'article';
  noindex?: boolean;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

const PAGE_JSONLD_ID = 'page-jsonld';

function upsertMeta(attrName: 'name' | 'property', attrValue: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', href);
}

export function PageMeta({
  title,
  description,
  canonicalPath = '/',
  ogImage = DEFAULT_OG_IMAGE,
  ogImageAlt = DEFAULT_OG_IMAGE_ALT,
  ogType = 'website',
  noindex = false,
  jsonLd,
}: PageMetaProps) {
  const jsonLdSerialized = jsonLd ? JSON.stringify(jsonLd) : null;

  useEffect(() => {
    const fullTitle = formatSeoTitle(title);
    const cleanPath = normalizeSeoPath(canonicalPath);
    const canonicalUrl = `${SITE_ORIGIN}${cleanPath}`;
    const resolvedOgImage = toAbsoluteSeoUrl(ogImage);
    const robotsContent = noindex ? 'noindex, nofollow' : 'index, follow';

    document.title = fullTitle;

    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', robotsContent);
    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:image', resolvedOgImage);
    upsertMeta('property', 'og:image:alt', ogImageAlt);
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', resolvedOgImage);
    upsertCanonical(canonicalUrl);

    const existingJsonLd = document.getElementById(PAGE_JSONLD_ID);
    if (jsonLdSerialized) {
      const script =
        existingJsonLd instanceof HTMLScriptElement ? existingJsonLd : document.createElement('script');
      script.id = PAGE_JSONLD_ID;
      script.type = 'application/ld+json';
      script.textContent = jsonLdSerialized;
      if (!script.parentNode) {
        document.head.appendChild(script);
      }
    } else if (existingJsonLd) {
      existingJsonLd.remove();
    }
  }, [title, description, canonicalPath, ogImage, ogImageAlt, ogType, noindex, jsonLdSerialized]);

  return null;
}
