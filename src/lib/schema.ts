import type { CategoryId, FAQItem, Unit } from '@/types/units';
import { unitIdToSlug } from '@/data';
import { categoryMap } from '@/data/categories';
import { SITE_URL } from './buildMode';

export interface BreadcrumbItem {
  name: string;
  url: string;
}

function absoluteUrl(url: string): string {
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${SITE_URL}${url.startsWith('/') ? url : `/${url}`}`;
}

export function breadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.url),
    })),
  };
}

/** Kept for existing callers: Home -> Category (-> Pair). */
export function breadcrumb(category: CategoryId, pairPath?: string, pairName?: string) {
  const cat = categoryMap[category];
  const items: BreadcrumbItem[] = [
    { name: 'Home', url: '/' },
    { name: cat.name, url: `/${cat.slug}/` },
  ];
  if (pairPath) items.push({ name: pairName ?? pairPath, url: pairPath });
  return breadcrumbSchema(items);
}

export function organizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'QConvert',
    url: `${SITE_URL}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/favicon.svg`,
    },
  };
}

/**
 * WebSite schema. SearchAction is only included when a real search URL exists.
 * QConvert's homepage search is client-side, so no SearchAction is emitted.
 */
export function webSiteSchema(searchUrl?: string) {
  const base = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'QConvert',
    url: `${SITE_URL}/`,
  };
  if (!searchUrl) return base;
  return {
    ...base,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${absoluteUrl(searchUrl)}{search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };
}

export function articleSchema(input: {
  headline: string;
  description?: string;
  author: string;
  datePublished: Date | string;
  dateModified?: Date | string;
  url: string;
}) {
  const pub = input.datePublished instanceof Date ? input.datePublished.toISOString() : input.datePublished;
  const modSrc = input.dateModified ?? input.datePublished;
  const mod = modSrc instanceof Date ? modSrc.toISOString() : modSrc;
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: input.headline,
    author: { '@type': 'Organization', name: input.author },
    datePublished: pub,
    dateModified: mod,
    mainEntityOfPage: absoluteUrl(input.url),
  };
  if (input.description) schema.description = input.description;
  return schema;
}

export function faqPage(faq: FAQItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a,
      },
    })),
  };
}

export function webApplication(pairPath: string, name: string, description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name,
    url: SITE_URL + pairPath,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'All',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    description,
    isAccessibleForFree: true,
  };
}

export function schemaToString(obj: unknown): string {
  // Escape '<' to keep script injection impossible when serializing content.
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

/** Internal category-link URL helper used by astro templates. */
export function categoryUrl(category: CategoryId): string {
  return `/${category}/`;
}

export function pairUrl(category: CategoryId, fromId: string, toId: string): string {
  const fromSlug = unitIdToSlug(category, fromId);
  const toSlug = unitIdToSlug(category, toId);
  return `/${category}/${fromSlug}-to-${toSlug}/`;
}

export function unitUrl(category: CategoryId, unitId: string): string {
  return `/${category}/units/${unitIdToSlug(category, unitId)}/`;
}

export function categoryHref(u: Unit): string {
  return `/categories#${u.category}`;
}
