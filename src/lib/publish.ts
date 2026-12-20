import type { CategoryId, Unit } from '@/types/units';
import { getUnits } from '@/data';
import { featuredPairs, type FeaturedPair } from '@/data/featuredPairs';
import { isDraftBuild } from './buildMode';

export function isUnitPublished(unit: Unit): boolean {
  return isDraftBuild || unit.content?.reviewed === true;
}

export function getPublishedUnits(category: CategoryId): Unit[] {
  return getUnits(category).filter(isUnitPublished);
}

type PublishedPair = FeaturedPair & { reviewed?: boolean };

const featuredMap = new Map(
  featuredPairs.map((p) => [`${p.category}:${p.from}:${p.to}`, p]),
);

export function isPairPublished(category: string, from: string, to: string): boolean {
  const pair = featuredMap.get(`${category}:${from}:${to}`);
  if (!pair) return false;
  return isDraftBuild || pair.reviewed === true;
}

export function getPublishedFeaturedPairs(category?: CategoryId): PublishedPair[] {
  return featuredPairs.filter(
    (p) =>
      (!category || p.category === category) &&
      (isDraftBuild || p.reviewed === true),
  );
}
