#!/usr/bin/env node
/**
 * Content readiness report based only on source content files (no build artifact required).
 * Usage: npm run readiness
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const configFile = path.join(root, 'release.config.json');
if (!existsSync(configFile)) {
  console.error('readiness: release.config.json not found');
  process.exit(1);
}
const config = JSON.parse(readFileSync(configFile, 'utf8'));

function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return {};
  }
}

function loadJsonDir(dir) {
  if (!existsSync(dir)) return {};
  const merged = {};
  for (const name of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
    const data = readJson(path.join(dir, name));
    for (const [key, value] of Object.entries(data)) {
      merged[`${name.replace(/\.json$/, '')}:${key}`] = value;
    }
  }
  return merged;
}

function parseMarkdown(file) {
  if (!existsSync(file)) return { frontmatter: {}, body: '' };
  const raw = readFileSync(file, 'utf8');
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { frontmatter: {}, body: raw };
  const frontmatter = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) continue;
    const key = kv[1];
    const rawVal = kv[2].trim().replace(/^["']|["']$/g, '');
    if (rawVal === 'true') frontmatter[key] = true;
    else if (rawVal === 'false') frontmatter[key] = false;
    else frontmatter[key] = rawVal;
  }
  return { frontmatter, body: m[2] };
}

const categories = readJson(path.join(root, 'src/data/content/categories.json'));
const units = loadJsonDir(path.join(root, 'src/data/content/units'));
const pairs = loadJsonDir(path.join(root, 'src/data/content/pairs'));

const reviewedCategories = Object.values(categories).filter((c) => c && c.reviewed === true).length;
const reviewedUnits = Object.values(units).filter((u) => u && u.reviewed === true).length;
const reviewedPairs = Object.values(pairs).filter((p) => p && p.reviewed === true).length;

const guidesDir = path.join(root, 'src/content/guides');
const guideFiles = existsSync(guidesDir) ? readdirSync(guidesDir).filter((f) => f.endsWith('.md')) : [];
let publishedGuides = 0;
for (const file of guideFiles) {
  const { frontmatter } = parseMarkdown(path.join(guidesDir, file));
  if (frontmatter.draft !== true) publishedGuides++;
}

const staticResults = [];
for (const slug of config.requiredStaticPages ?? []) {
  const { frontmatter, body } = parseMarkdown(path.join(root, `src/content/pages/${slug}.md`));
  const chars = body.replace(/\s/g, '').length;
  const ok = frontmatter.reviewed === true && chars >= 200;
  staticResults.push({ slug, reviewed: frontmatter.reviewed === true, chars, ok });
}
const passedStatic = staticResults.filter((p) => p.ok).length;
const requiredStatic = staticResults.length;

const rows = [
  { label: 'minReviewedCategories', current: reviewedCategories, required: config.minReviewedCategories },
  { label: 'minPublishedUnits', current: reviewedUnits, required: config.minPublishedUnits },
  { label: 'minPublishedPairs', current: reviewedPairs, required: config.minPublishedPairs },
  { label: 'minPublishedGuides', current: publishedGuides, required: config.minPublishedGuides },
  { label: 'requiredStaticPages', current: passedStatic, required: requiredStatic },
];
for (const r of rows) r.ok = r.current >= r.required;
const ready = rows.every((r) => r.ok);

console.log('=== QConvert content readiness (source files only) ===');
console.log('');
console.log('| 항목 | 현재 | 기준 | 상태 |');
console.log('|---|---:|---:|---|');
for (const r of rows) {
  console.log(`| ${r.label} | ${r.current} | ${r.required} | ${r.ok ? 'OK' : 'MISSING'} |`);
}
console.log('');
console.log('| 정적 페이지 | reviewed | 본문 글자(공백 제외) | 상태 |');
console.log('|---|---:|---:|---|');
for (const p of staticResults) {
  console.log(`| ${p.slug} | ${p.reviewed} | ${p.chars} | ${p.ok ? 'OK' : 'MISSING'} |`);
}
console.log('');
console.log(`OVERALL: ${ready ? 'READY' : 'NOT READY'}`);
