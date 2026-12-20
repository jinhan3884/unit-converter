#!/usr/bin/env node
/**
 * Generates a Cloudflare Bulk Redirects CSV for legacy conversion-pair URLs
 * that are not in the featured candidate list.
 *
 * Requires Node with TypeScript type stripping (Node 22.6+ / 24) because it
 * imports the project's data modules directly.
 */
import { readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://qconvert.app';

const { categories } = await import(pathToFileURL(path.join(root, 'src/data/categories.ts')).href);
const { featuredPairs } = await import(pathToFileURL(path.join(root, 'src/data/featuredPairs.ts')).href);

const unitsDir = path.join(root, 'src/data/units');
const unitsByCategory = {};
const slugsByCategory = {};
for (const file of readdirSync(unitsDir).filter((f) => f.endsWith('.ts')).sort()) {
  const mod = await import(pathToFileURL(path.join(unitsDir, file)).href);
  const cat = file.replace(/\.ts$/, '');
  const unitsExport = Object.keys(mod).find((k) => k.endsWith('Units'));
  const slugsExport = Object.keys(mod).find((k) => k.endsWith('SlugMap'));
  if (!unitsExport || !slugsExport) throw new Error(`Unexpected exports in ${file}`);
  unitsByCategory[cat] = mod[unitsExport];
  slugsByCategory[cat] = mod[slugsExport];
}

const featured = new Set(featuredPairs.map((p) => `${p.category}:${p.from}:${p.to}`));

const rows = [];
let totalLegacy = 0;
let kept = 0;
for (const cat of categories) {
  const units = unitsByCategory[cat.id];
  const slugMap = slugsByCategory[cat.id];
  if (!units || !slugMap) throw new Error(`Missing unit data for ${cat.id}`);
  for (const from of units) {
    for (const to of units) {
      if (from.id === to.id) continue;
      totalLegacy++;
      if (featured.has(`${cat.id}:${from.id}:${to.id}`)) {
        kept++;
        continue;
      }
      const fromSlug = slugMap[from.id] ?? from.id;
      const toSlug = slugMap[to.id] ?? to.id;
      rows.push([
        `${SITE}/${cat.slug}/${fromSlug}-to-${toSlug}/`,
        `${SITE}/${cat.slug}/`,
        301,
        true,
        false,
        false,
      ]);
    }
  }
}

// Cloudflare Bulk Redirects CSV format: no header row.
// <SOURCE_URL>,<TARGET_URL>,<STATUS_CODE>,<PRESERVE_QUERY_STRING>,<INCLUDE_SUBDOMAINS>,<SUBPATH_MATCHING>
const csv = rows.map((r) => r.join(',')).join('\n') + '\n';
const outFile = path.join(root, 'scripts/cloudflare-bulk-redirects.csv');
writeFileSync(outFile, csv, 'utf8');

console.log(`legacy pairs: ${totalLegacy}`);
console.log(`featured candidates kept: ${kept}`);
console.log(`redirect rows: ${rows.length}`);
console.log(`written: ${path.relative(root, outFile)}`);
