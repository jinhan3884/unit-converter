import type { CategoryId, FAQItem, Unit } from '@/types/units';
import { unitIdToSlug } from '@/data';
import { categoryMap } from '@/data/categories';

const SITE_URL = 'https://qconvert.app';

export function breadcrumb(category: CategoryId, pairPath?: string) {
  const cat = categoryMap[category];
  const itemList: Array<{ name: string; url: string }> = [
    { name: 'Home', url: SITE_URL + '/' },
    { name: cat.name, url: `${SITE_URL}/${cat.slug}/` },
  ];
  if (pairPath) itemList.push({ name: pairPath, url: SITE_URL + pairPath });

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: itemList.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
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
  return JSON.stringify(obj);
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

export function categoryHref(u: Unit): string {
  return `/categories#${u.category}`;
}
