import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { categories, getUnits, unitIdToSlug } from '@/data';
import { featuredPairs } from '@/data/featuredPairs';
import { isUnitPublished, isPairPublished } from '@/lib/publish';
import { isDraftBuild } from '@/lib/buildMode';

export const GET: APIRoute = async () => {
  const units = [];
  const legacyPairs = [];
  for (const cat of categories) {
    const categoryUnits = getUnits(cat.id);
    for (const unit of categoryUnits) {
      units.push({
        category: cat.id,
        id: unit.id,
        slug: unitIdToSlug(cat.id, unit.id),
        reviewed: unit.content?.reviewed === true,
        published: isUnitPublished(unit),
        symbol: unit.symbol,
        toBase: unit.toBase,
        path: `/${cat.slug}/units/${unitIdToSlug(cat.id, unit.id)}/`,
      });
    }
    for (const from of categoryUnits) {
      for (const to of categoryUnits) {
        if (from.id === to.id) continue;
        legacyPairs.push({
          category: cat.id,
          from: from.id,
          to: to.id,
          path: `/${cat.slug}/${unitIdToSlug(cat.id, from.id)}-to-${unitIdToSlug(cat.id, to.id)}/`,
        });
      }
    }
  }

  const pairs = featuredPairs.map((p) => ({
    category: p.category,
    from: p.from,
    to: p.to,
    reviewed: p.reviewed === true,
    published: isPairPublished(p.category, p.from, p.to),
    path: `/${p.category}/${unitIdToSlug(p.category, p.from)}-to-${unitIdToSlug(p.category, p.to)}/`,
  }));

  const guideEntries = await getCollection('guides');
  const guides = guideEntries.map((entry) => ({
    id: entry.id,
    draft: entry.data.draft === true,
    published: entry.data.draft !== true,
    path: `/guides/${entry.id}/`,
  }));

  const pageEntries = await getCollection('pages');
  const staticPages = pageEntries.map((entry) => ({
    slug: entry.id,
    reviewed: entry.data.reviewed === true,
  }));

  return new Response(
    JSON.stringify({
      draft: isDraftBuild,
      categories: categories.map((c) => c.slug),
      reviewedCategories: categories
        .filter((c) => c.content?.reviewed === true)
        .map((c) => c.slug),
      units,
      pairs,
      guides,
      staticPages,
      legacyPairs,
    }),
    { headers: { 'content-type': 'application/json; charset=utf-8' } },
  );
};
