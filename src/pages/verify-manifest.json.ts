import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { categories, getUnits, unitIdToSlug } from '@/data';
import { featuredPairs } from '@/data/featuredPairs';
import { isUnitPublished, isPairPublished } from '@/lib/publish';
import { isDraftBuild } from '@/lib/buildMode';

export const GET: APIRoute = async () => {
  const units = [];
  for (const cat of categories) {
    for (const unit of getUnits(cat.id)) {
      units.push({
        category: cat.id,
        id: unit.id,
        slug: unitIdToSlug(cat.id, unit.id),
        published: isUnitPublished(unit),
        path: `/${cat.slug}/units/${unitIdToSlug(cat.id, unit.id)}/`,
      });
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

  return new Response(
    JSON.stringify({
      draft: isDraftBuild,
      categories: categories.map((c) => c.slug),
      units,
      pairs,
      guides,
    }),
    { headers: { 'content-type': 'application/json; charset=utf-8' } },
  );
};
