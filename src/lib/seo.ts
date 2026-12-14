import { useEffect } from 'react';
import { getBrand, type Brand } from './brand';

export interface SeoOptions {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
  type?: string;
  robots?: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function upsertJsonLd(data?: Record<string, unknown> | Record<string, unknown>[]) {
  let el = document.getElementById('ld-json') as HTMLScriptElement | null;
  if (!data) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement('script');
    el.id = 'ld-json';
    el.type = 'application/ld+json';
    document.head.appendChild(el);
  }
  const payload = Array.isArray(data)
    ? { '@context': 'https://schema.org', '@graph': data }
    : { '@context': 'https://schema.org', ...data };
  el.textContent = JSON.stringify(payload);
}

export function websiteJsonLd(brand: Brand): Record<string, unknown> {
  return {
    '@type': 'WebSite',
    name: brand.name,
    url: `${brand.origin}/`,
    description: brand.description,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${brand.origin}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function useSeo(opts: SeoOptions) {
  const jsonLdStr = opts.jsonLd ? JSON.stringify(opts.jsonLd) : '';

  useEffect(() => {
    const brand = getBrand();
    const title = opts.title ?? brand.title;
    const description = opts.description ?? brand.description;
    const path = opts.path ?? window.location.pathname;
    const url = `${brand.origin}${path.startsWith('/') ? path : `/${path}`}`;
    const image = opts.image ?? `${brand.origin}/logo.svg`;
    const type = opts.type ?? 'website';
    const robots = opts.robots ?? 'index, follow';

    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'keywords', brand.keywords);
    upsertMeta('name', 'robots', robots);
    upsertCanonical(url);

    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', url);
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:site_name', brand.name);
    upsertMeta('property', 'og:image', image);

    upsertMeta('name', 'twitter:card', opts.image ? 'summary_large_image' : 'summary');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', image);

    upsertJsonLd(jsonLdStr ? (JSON.parse(jsonLdStr) as Record<string, unknown> | Record<string, unknown>[]) : undefined);
  }, [opts.title, opts.description, opts.path, opts.image, opts.type, opts.robots, jsonLdStr]);
}
