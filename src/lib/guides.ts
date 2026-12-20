import { getCollection, type CollectionEntry } from 'astro:content';

export type GuideEntry = CollectionEntry<'guides'>;

export const FEATURED_GUIDE_SLUGS = [
  'gauge-vs-absolute-pressure',
  'mass-vs-weight-kg-kgf-newton',
  'unit-weight-vs-density-geotechnical',
  'stress-units-structural-design',
  'us-gallon-vs-imperial-gallon',
  'temperature-conversion-differences',
] as const;

export async function getPublishedGuides(): Promise<GuideEntry[]> {
  return await getCollection('guides', ({ data }) => data.draft !== true);
}

export function guideUpdatedDate(guide: GuideEntry): Date {
  return guide.data.dateModified ?? guide.data.datePublished;
}

export function guidesForCategory(guides: GuideEntry[], categorySlug: string): GuideEntry[] {
  return guides.filter((g) => g.data.categories.includes(categorySlug));
}

export function guidesForUnit(guides: GuideEntry[], category: string, unitId: string): GuideEntry[] {
  const key = `${category}:${unitId}`;
  return guides.filter((g) => g.data.relatedUnits.includes(key));
}

export function guidesForPair(
  guides: GuideEntry[],
  category: string,
  fromId: string,
  toId: string,
): GuideEntry[] {
  const key = `${category}:${fromId}__${toId}`;
  return guides.filter((g) => g.data.relatedPairs.includes(key));
}

export function pickFeaturedGuides(guides: GuideEntry[]): GuideEntry[] {
  const byId = new Map(guides.map((g) => [g.id, g]));
  const picked: GuideEntry[] = [];
  for (const slug of FEATURED_GUIDE_SLUGS) {
    const guide = byId.get(slug);
    if (guide) picked.push(guide);
    if (picked.length >= 6) return picked;
  }
  const pickedIds = new Set(picked.map((g) => g.id));
  const rest = guides
    .filter((g) => !pickedIds.has(g.id))
    .slice()
    .sort((a, b) => guideUpdatedDate(b).getTime() - guideUpdatedDate(a).getTime());
  for (const guide of rest) {
    if (picked.length >= 6) break;
    picked.push(guide);
  }
  return picked;
}
