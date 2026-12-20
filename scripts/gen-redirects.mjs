#!/usr/bin/env node
/**
 * Optional Cloudflare Bulk Redirects CSV generator.
 * Reads the actual publish state saved by the build integration
 * (.astro/qconvert-build-manifest.json) and emits redirect rows only for
 * legacy conversion URLs that were generated as redirect stubs in that build.
 *
 * Cloudflare Bulk Redirects CSV format (no header row):
 * <SOURCE_URL>,<TARGET_URL>,<STATUS_CODE>,<PRESERVE_QUERY_STRING>,<INCLUDE_SUBDOMAINS>,<SUBPATH_MATCHING>
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://qconvert.app';
const manifestFile = path.join(root, '.astro/qconvert-build-manifest.json');

if (!existsSync(manifestFile)) {
  console.error('qconvert: .astro/qconvert-build-manifest.json not found. Run npm run build (or build:dev/build:draft) first.');
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(manifestFile, 'utf8'));
const legacyPairs = manifest.legacyPairs ?? [];
const rows = legacyPairs
  .filter((p) => p.status === 'stub')
  .map((p) => [
    `${SITE}${p.path}`,
    `${SITE}/${p.category}/`,
    301,
    true,
    false,
    false,
  ]);

const csv = rows.map((r) => r.join(',')).join('\n') + (rows.length > 0 ? '\n' : '');
const outFile = path.join(root, 'scripts/cloudflare-bulk-redirects.csv');
writeFileSync(outFile, csv, 'utf8');

console.log(`build manifest draft: ${manifest.draft}`);
console.log(`legacy pairs: ${legacyPairs.length}`);
console.log(`published pairs: ${manifest.publishedPairs}`);
console.log(`redirect rows (stub URLs): ${rows.length}`);
console.log(`written: ${path.relative(root, outFile)}`);
