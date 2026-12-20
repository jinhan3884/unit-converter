#!/usr/bin/env node
/**
 * Build verification for QConvert (plain Node, Node 20 compatible).
 * Invoked from the Astro integration (`astro:build:done`), so `astro build` alone is gated.
 *
 * Environment flags:
 *   QCONVERT_DRAFT=1      draft build: reviewed/draft gates are not enforced
 *   QCONVERT_ALLOW_GAPS=1 report content gaps (placeholders / short static pages) without failing
 */
import { existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { runNumcheck } from './numcheck.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const SITE = 'https://qconvert.app';

const DRAFT = process.env.QCONVERT_DRAFT === '1';
const ALLOW_CONTENT_GAPS = process.env.QCONVERT_ALLOW_GAPS === '1';

const STATIC_PAGES = new Set(['about', 'privacy', 'contact', 'terms', 'disclaimer', 'sources']);
const CONTENT_REQUIRED = ['contact', 'terms', 'disclaimer', 'sources', 'privacy'];

const failures = [];
const contentGaps = [];
const fail = (msg) => failures.push(msg);
const contentIssue = (msg) => (ALLOW_CONTENT_GAPS ? contentGaps.push(msg) : failures.push(msg));

// ---------- manifest ----------
const manifestFile = path.join(DIST, 'verify-manifest.json');
if (!existsSync(manifestFile)) {
  console.error('verify-build: missing dist/verify-manifest.json; run astro build first.');
  process.exit(1);
}
const manifest = JSON.parse(readFileSync(manifestFile, 'utf8'));
// Verify always removes the build-only manifest so it can never be deployed.
rmSync(manifestFile, { force: true });

const releaseConfigFile = path.join(ROOT, 'release.config.json');
if (!existsSync(releaseConfigFile)) {
  console.error('verify-build: release.config.json not found');
  process.exit(1);
}
const releaseConfig = JSON.parse(readFileSync(releaseConfigFile, 'utf8'));

const categorySlugs = new Set(manifest.categories);
const unitByPath = new Map(manifest.units.map((u) => [u.path, u]));
const pairByPath = new Map(manifest.pairs.map((p) => [p.path, p]));
const guideByPath = new Map(manifest.guides.map((g) => [g.path, g]));

if (manifest.draft && !DRAFT) {
  fail('dist contains a draft build (verify-manifest.draft=true) but QCONVERT_DRAFT=1 was not set');
}
if (!manifest.draft && DRAFT) {
  fail('QCONVERT_DRAFT=1 was set but dist is not a draft build');
}

// ---------- collect dist html ----------
function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) out.push(...walk(full));
    else if (name.endsWith('.html')) out.push(full);
  }
  return out;
}

function urlForFile(file) {
  const rel = path.relative(DIST, file).split(path.sep).join('/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html') return '/404.html';
  if (rel.endsWith('/index.html')) return `/${rel.slice(0, -'index.html'.length)}`;
  return `/${rel}`;
}

function typeForUrl(url) {
  if (url === '/') return 'home';
  if (url === '/404.html') return '404';
  const seg = url.split('/').filter(Boolean);
  if (seg[0] === 'guides') return seg.length === 1 ? 'guide-index' : 'guide';
  if (STATIC_PAGES.has(seg[0]) && seg.length === 1) return 'static';
  if (categorySlugs.has(seg[0])) {
    if (seg.length === 1) return 'category';
    if (seg[1] === 'units' && seg.length === 3) return 'unit';
    if (seg.length === 2) return 'pair';
  }
  return 'other';
}

const htmlFiles = existsSync(DIST) ? walk(DIST) : [];
const pages = new Map();
for (const file of htmlFiles) {
  const url = urlForFile(file);
  const raw = readFileSync(file, 'utf8');
  pages.set(url, { url, file, raw, type: typeForUrl(url) });
}

// ---------- helpers ----------
function decodeEntities(s) {
  return s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/gi, "'");
}

function visibleText(html) {
  let s = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  s = decodeEntities(s);
  return s.replace(/\s+/g, ' ').trim();
}

function mainText(html) {
  const m = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  if (!m) return '';
  let s = m[1]
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<nav\b[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  return decodeEntities(s).replace(/\s+/g, ' ').trim();
}

function extractAttr(tag, name) {
  const re = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i');
  const m = tag.match(re);
  return m ? decodeEntities(m[1] ?? m[2] ?? '') : null;
}

function extractTags(html, tag) {
  const re = new RegExp(`<${tag}\\b[^>]*>`, 'gi');
  return html.match(re) ?? [];
}

function resolveInternal(href, baseUrl) {
  if (!href) return null;
  const h = href.trim();
  if (!h || h.startsWith('#')) return null;
  if (/^(mailto:|tel:|javascript:|data:)/i.test(h)) return null;
  if (h.startsWith('//')) return null;
  let urlStr = h;
  if (/^https?:\/\//i.test(h)) {
    try {
      const u = new URL(h);
      if (u.origin !== SITE) return null;
      urlStr = u.pathname + u.search + u.hash;
    } catch {
      return null;
    }
  }
  try {
    const u = new URL(urlStr, `${SITE}${baseUrl}`);
    if (u.origin !== SITE) return null;
    let pathname = decodeURIComponent(u.pathname);
    if (!pathname.startsWith('/')) pathname = `/${pathname}`;
    return pathname;
  } catch {
    return null;
  }
}

function fileForPath(pathname) {
  if (pathname === '/') {
    const rootIndex = path.join(DIST, 'index.html');
    return existsSync(rootIndex) ? rootIndex : null;
  }
  const clean = pathname.replace(/^\/+/, '');
  if (pathname.endsWith('/')) {
    const indexed = path.join(DIST, clean, 'index.html');
    return existsSync(indexed) ? indexed : null;
  }
  const direct = path.join(DIST, clean);
  if (existsSync(direct) && statSync(direct).isFile()) return direct;
  const indexed = path.join(DIST, clean, 'index.html');
  if (existsSync(indexed) && statSync(indexed).isFile()) return indexed;
  return null;
}

function jsonLdBlocks(html) {
  const blocks = [];
  const re = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html))) blocks.push(m[1]);
  return blocks;
}

function countBreadcrumbLd(html) {
  let count = 0;
  for (const block of jsonLdBlocks(html)) {
    try {
      const data = JSON.parse(block);
      const objs = Array.isArray(data) ? data : [data];
      for (const obj of objs) {
        if (obj && obj['@type'] === 'BreadcrumbList') count++;
      }
    } catch {
      // invalid JSON-LD is reported separately if needed
    }
  }
  return count;
}

// ---------- Cloudflare Pages _redirects & legacy coverage ----------
const legacyPairs = manifest.legacyPairs ?? [];
if (legacyPairs.length === 0) fail('manifest legacyPairs is empty');

const redirectsFile = path.join(DIST, '_redirects');
const redirectSources = new Map();
if (!existsSync(redirectsFile)) {
  fail('dist/_redirects is missing');
} else {
  const lines = readFileSync(redirectsFile, 'utf8').split(/\r?\n/);
  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) return;
    const parts = trimmed.split(/\s+/);
    if (parts.length < 3) {
      fail(`_redirects line ${idx + 1}: invalid format`);
      return;
    }
    const [source, target, status] = parts;
    if (redirectSources.has(source)) {
      fail(`_redirects: duplicate source ${source}`);
    }
    redirectSources.set(source, { target, status });
  });
}
const redirectRowCount = redirectSources.size;
if (redirectRowCount > 2000) {
  fail(`_redirects rows ${redirectRowCount} exceeds limit 2000`);
}

const legacyPathSet = new Set(legacyPairs.map((p) => p.path));
for (const [source, row] of redirectSources) {
  if (pages.has(source)) {
    fail(`_redirects source conflicts with published page: ${source}`);
  }
  if (!legacyPathSet.has(source)) {
    fail(`_redirects source is not a legacy conversion URL: ${source}`);
  }
  const seg = source.split('/').filter(Boolean);
  if (seg.length === 2 && row.target !== `/${seg[0]}/`) {
    fail(`_redirects target invalid for ${source}: ${row.target}`);
  }
  if (row.status !== '301') {
    fail(`_redirects status invalid for ${source}: ${row.status}`);
  }
}

for (const pair of legacyPairs) {
  const isPublished = pages.has(pair.path);
  const hasRedirect = redirectSources.has(pair.path);
  if (isPublished && hasRedirect) {
    fail(`${pair.path}: both published page and _redirects row`);
  } else if (!isPublished && !hasRedirect) {
    fail(`${pair.path}: legacy URL has neither published page nor _redirects row`);
  }
}

// ---------- checks on real pages ----------
const placeholderPatterns = [
  { label: 'TODO|lorem|PLACEHOLDER', re: /\b(TODO|lorem|PLACEHOLDER)\b/i },
  { label: '[[', re: /\[\[/ },
  { label: ']]', re: /\]\]/ },
  { label: '{{', re: /\{\{/ },
  { label: '}}', re: /\}\}/ },
  { label: '운영자 기입', re: /운영자 기입/ },
  { label: '확인:', re: /확인:/ },
];

function findBareUndefinedToken(raw) {
  const stripped = raw
    .replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
  for (const segment of stripped.split(/<[^>]+>/)) {
    const text = decodeEntities(segment).replace(/\s+/g, ' ').trim();
    if (!/\b(undefined|null)\b/i.test(text)) continue;
    const letters = text.replace(/[^A-Za-z]/g, '').toLowerCase();
    if (letters === 'undefined' || letters === 'null' || /:\s*(undefined|null)$/i.test(text)) {
      return (text.match(/\b(undefined|null)\b/i) ?? [])[0];
    }
  }
  return null;
}

for (const page of pages.values()) {
  // 1. placeholder text / unfinished markers
  const text = visibleText(page.raw);
  for (const pattern of placeholderPatterns) {
    if (pattern.re.test(text)) {
      contentIssue(`${page.url}: placeholder-like text "${pattern.label}" in rendered text`);
    }
  }
  const bareToken = findBareUndefinedToken(page.raw);
  if (bareToken) {
    contentIssue(`${page.url}: placeholder-like bare token "${bareToken}" in rendered text`);
  }

  // 2. reviewed gating (production only)
  if (!DRAFT) {
    if (page.type === 'unit') {
      const u = unitByPath.get(page.url);
      if (!u) fail(`${page.url}: unknown unit page not in manifest`);
      else if (u.published !== true) fail(`${page.url}: unit page exists while reviewed !== true`);
    }
    if (page.type === 'pair') {
      const p = pairByPath.get(page.url);
      if (!p) fail(`${page.url}: pair page is not in featuredPairs or unknown`);
      else if (p.published !== true) fail(`${page.url}: pair page exists while reviewed !== true`);
    }
    if (page.type === 'guide') {
      const g = guideByPath.get(page.url);
      if (!g) fail(`${page.url}: unknown guide page not in manifest`);
      else if (g.published !== true) fail(`${page.url}: draft guide page exists in production build`);
    }
  }

  // 3. canonical
  const canonicalTags = extractTags(page.raw, 'link').filter((t) => /\brel\s*=\s*["']canonical["']/i.test(t));
  const canonHref = canonicalTags.length > 0 ? extractAttr(canonicalTags[0], 'href') : null;
  if (page.type === '404') {
    if (canonicalTags.length > 0) fail(`${page.url}: 404 page must not output canonical`);
  } else {
    const expected = `${SITE}${page.url}`;
    if (!canonHref) fail(`${page.url}: missing canonical (expected ${expected})`);
    else if (canonHref !== expected) fail(`${page.url}: canonical ${canonHref} != ${expected}`);
  }

  // 4. duplicate BreadcrumbList
  const bc = countBreadcrumbLd(page.raw);
  if (bc >= 2) fail(`${page.url}: ${bc} BreadcrumbList JSON-LD blocks (duplicate)`);
}

// 5. static content minimums
for (const slug of CONTENT_REQUIRED) {
  const url = `/${slug}/`;
  const page = pages.get(url);
  if (!page) {
    fail(`${url}: required page missing`);
    continue;
  }
  const chars = mainText(page.raw).replace(/\s/g, '').length;
  if (chars < 200) {
    contentIssue(`${url}: main content ${chars} chars < 200`);
  }
}

// 6. broken internal links + adjacency
const adj = new Map();
const broken = [];
const internalRefCount = { anchors: 0, assets: 0 };
for (const page of pages.values()) {
  adj.set(page.url, new Set());
  const refs = [];
  for (const tag of extractTags(page.raw, 'a')) {
    const href = extractAttr(tag, 'href');
    if (href != null) refs.push({ href, kind: 'anchor' });
  }
  for (const tag of [...extractTags(page.raw, 'img'), ...extractTags(page.raw, 'script')]) {
    const src = extractAttr(tag, 'src');
    if (src != null) refs.push({ href: src, kind: 'asset' });
  }
  for (const tag of extractTags(page.raw, 'link')) {
    const rel = extractAttr(tag, 'rel') ?? '';
    if (/\b(stylesheet|icon|preload|modulepreload)\b/i.test(rel)) {
      const href = extractAttr(tag, 'href');
      if (href != null) refs.push({ href, kind: 'asset' });
    }
  }
  for (const ref of refs) {
    const p = resolveInternal(ref.href, page.url);
    if (!p) continue;
    if (ref.kind === 'anchor') internalRefCount.anchors++;
    else internalRefCount.assets++;
    const target = fileForPath(p);
    if (!target) {
      if (redirectSources.has(p)) continue; // 301 handled by _redirects
      broken.push(`${page.url} -> ${ref.href}`);
      continue;
    }
    if (ref.kind === 'anchor' && p.endsWith('/') && pages.has(p)) {
      adj.get(page.url).add(p);
    }
  }
}
if (broken.length > 0) {
  fail(`broken internal links: ${broken.length}`);
  for (const b of broken.slice(0, 20)) fail(`  broken: ${b}`);
}

// 7. BFS click depth from home (real pages only)
const depth = new Map([['/', 0]]);
const queue = ['/'];
while (queue.length > 0) {
  const cur = queue.shift();
  for (const next of adj.get(cur) ?? []) {
    if (!depth.has(next)) {
      depth.set(next, depth.get(cur) + 1);
      queue.push(next);
    }
  }
}
const depthDist = { 0: 0, 1: 0, 2: 0, 3: 0, over3: 0, unreachable: 0 };
for (const page of pages.values()) {
  const isNoindex = /<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(page.raw);
  if (page.type === '404' || isNoindex) continue;
  const d = depth.get(page.url);
  if (d === undefined) {
    depthDist.unreachable++;
    fail(`${page.url}: unreachable from home`);
  } else if (d > 3) {
    depthDist.over3++;
    fail(`${page.url}: click depth ${d} > 3`);
  } else {
    depthDist[d]++;
  }
}

// ---------- output ----------
const typeCounts = {
  home: 0,
  category: 0,
  unit: 0,
  pair: 0,
  'guide-index': 0,
  guide: 0,
  static: 0,
  '404': 0,
  other: 0,
};
for (const page of pages.values()) typeCounts[page.type] = (typeCounts[page.type] ?? 0) + 1;

const templateCount = typeCounts.pair;
const narrativeCount =
  typeCounts.home +
  typeCounts.category +
  typeCounts.unit +
  typeCounts.guide +
  typeCounts.static;
const ratio = narrativeCount > 0 ? (templateCount / narrativeCount).toFixed(2) : 'n/a';

console.log('=== QConvert build verification ===');
console.log(`mode: ${manifest.draft ? 'draft' : 'production'}${ALLOW_CONTENT_GAPS ? ' (allow-content-gaps)' : ''}`);
console.log(`pages total: ${pages.size}`);
console.log(`_redirects rows: ${redirectRowCount}`);
console.log('page types:');
for (const [k, v] of Object.entries(typeCounts)) console.log(`  ${k}: ${v}`);
console.log(`template pages (pair): ${templateCount}`);
console.log(`narrative pages (home+category+unit+guide+static): ${narrativeCount}`);
console.log(`template:narrative ratio: ${ratio} : 1`);
console.log(`click depth distribution (indexable): 0=${depthDist[0]} 1=${depthDist[1]} 2=${depthDist[2]} 3=${depthDist[3]} >3=${depthDist.over3} unreachable=${depthDist.unreachable}`);
console.log(`internal references checked: anchors=${internalRefCount.anchors} assets=${internalRefCount.assets}`);
console.log(`broken internal links: ${broken.length}`);
const publishedLegacy = legacyPairs.filter((p) => pages.has(p.path)).length;
console.log(`legacy pair coverage: ${legacyPairs.length} URLs (${publishedLegacy} published, ${redirectRowCount} _redirects)`);

// ---------- numeric statement check ----------
const numcheck = runNumcheck({ root: ROOT, units: manifest.units });
console.log(`numcheck: checked ${numcheck.checked} statements, excluded ${numcheck.excluded}, errors ${numcheck.errors.length}`);
const excludedSummary = Object.entries(numcheck.excludedReasons).map(([k, v]) => `${k}=${v}`).join(', ');
if (excludedSummary) console.log(`numcheck excluded: ${excludedSummary}`);
for (const err of numcheck.errors) {
  console.log(
    `  NUMCHECK FAIL ${err.file} [${err.field}]: '${err.sentence}' expected ${err.expected.toPrecision(8)} got ${err.actual} (off ${err.percent.toFixed(3)}%)`,
  );
  failures.push(`numcheck: ${err.file}: '${err.sentence}'`);
}

// ---------- content readiness gate ----------
const strictMode = !DRAFT && !ALLOW_CONTENT_GAPS;
const reviewedCategories = (manifest.reviewedCategories ?? []).length;
const reviewedUnits = manifest.units.filter((u) => u.reviewed === true).length;
const reviewedPairs = manifest.pairs.filter((p) => p.reviewed === true).length;
const publishedGuides = manifest.guides.filter((g) => g.published === true).length;
const requiredStatic = releaseConfig.requiredStaticPages ?? [];
const staticChecks = requiredStatic.map((slug) => {
  const meta = (manifest.staticPages ?? []).find((p) => p.slug === slug);
  const page = pages.get(`/${slug}/`);
  const chars = page ? mainText(page.raw).replace(/\s/g, '').length : 0;
  return {
    slug,
    reviewed: meta?.reviewed === true,
    chars,
    ok: meta?.reviewed === true && Boolean(page) && chars >= 200,
  };
});
const passedStatic = staticChecks.filter((s) => s.ok).length;
const readinessRows = [
  { label: 'minReviewedCategories', current: reviewedCategories, required: releaseConfig.minReviewedCategories },
  { label: 'minPublishedUnits', current: reviewedUnits, required: releaseConfig.minPublishedUnits },
  { label: 'minPublishedPairs', current: reviewedPairs, required: releaseConfig.minPublishedPairs },
  { label: 'minPublishedGuides', current: publishedGuides, required: releaseConfig.minPublishedGuides },
  { label: 'requiredStaticPages', current: passedStatic, required: requiredStatic.length },
];
for (const row of readinessRows) row.ok = row.current >= row.required;
const readinessOk = readinessRows.every((r) => r.ok);

console.log('');
if (strictMode) {
  if (readinessOk) {
    console.log('READINESS PASS');
  } else {
    console.log('READINESS FAIL');
    for (const row of readinessRows) {
      console.log(`  ${row.label}: ${row.current}/${row.required}${row.ok ? ' (OK)' : ' (MISSING)'}`);
    }
    for (const s of staticChecks.filter((x) => !x.ok)) {
      console.log(`  static ${s.slug}: reviewed=${s.reviewed} chars=${s.chars} (required: reviewed=true, chars>=200)`);
    }
  }
} else {
  console.log('READINESS (report only)');
  for (const row of readinessRows) {
    console.log(`  ${row.label}: ${row.current}/${row.required}${row.ok ? ' (OK)' : ' (MISSING)'}`);
  }
  for (const s of staticChecks.filter((x) => !x.ok)) {
    console.log(`  static ${s.slug}: reviewed=${s.reviewed} chars=${s.chars} (required: reviewed=true, chars>=200)`);
  }
}

if (contentGaps.length > 0) {
  console.log(`CONTENT GAPS (${ALLOW_CONTENT_GAPS ? 'reported, allowed' : 'FAILING'}): ${contentGaps.length}`);
  for (const g of contentGaps) console.log(`  GAP: ${g}`);
}
if (failures.length > 0) {
  console.log(`FAILURES: ${failures.length}`);
  for (const f of failures) console.log(`  FAIL: ${f}`);
}
// When ALLOW_CONTENT_GAPS=1 content issues are routed to contentGaps (not failures).
const exitFail = failures.length > 0 || (strictMode && !readinessOk);
console.log(exitFail ? 'RESULT: FAIL' : 'RESULT: PASS');
process.exit(exitFail ? 1 : 0);
