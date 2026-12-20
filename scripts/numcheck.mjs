/**
 * Numeric statement checker for QConvert content.
 *
 * Finds statements of the form: X {symbol} (=|≈|is|is about|is exactly|corresponds to) Y {symbol}
 * and checks them against registry toBase factors for same-category units.
 *
 * Exclusions (false-positive rules):
 *   - pair content `shortcut` field (approximation rules)
 *   - fraction denominators (e.g. `1/4 in = 6.35 mm`)
 *   - compound ft/in and lb/oz notations (e.g. `11 ft 6 in`, `7 lb 8 oz`)
 *   - comparisons of the same unit (e.g. `6.5 ft is 6 ft 6 in`)
 *
 * Tolerance: 1% when `≈` or "about" is present, otherwise 0.6%.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const SYM = {
  mm: ['length', 'mm'], cm: ['length', 'cm'], m: ['length', 'm'], km: ['length', 'km'],
  in: ['length', 'inches'], ft: ['length', 'ft'], yd: ['length', 'yd'], mi: ['length', 'mi'],
  mph: ['speed', 'mph'],
  kg: ['mass', 'kg'], g: ['mass', 'g'], lb: ['mass', 'lb'], oz: ['mass', 'oz'], t: ['mass', 't'],
  L: ['volume', 'l'], mL: ['volume', 'ml'],
  'm²': ['area', 'm2'], 'ft²': ['area', 'ft2'], ha: ['area', 'ha'], 'km²': ['area', 'km2'],
  'km/h': ['speed', 'kmh'], 'm/s': ['speed', 'mps'],
  kPa: ['pressure', 'kpa'], MPa: ['pressure', 'mpa'], psi: ['pressure', 'psi'],
  bar: ['pressure', 'bar'], ksi: ['pressure', 'ksi'], 'kgf/cm²': ['pressure', 'kgfcm2'],
  'tf/m²': ['pressure', 'tfm2'], GPa: ['pressure', 'gpa'], Pa: ['pressure', 'pa'],
  N: ['force', 'n'], kN: ['force', 'kn'], kgf: ['force', 'kgf'], tf: ['force', 'tf'], lbf: ['force', 'lbf'],
  'N·m': ['torque', 'nm'], 'lbf·ft': ['torque', 'lbfft'], 'lbf·in': ['torque', 'lbfin'],
  'kgf·m': ['torque', 'kgfm'], 'kgf·cm': ['torque', 'kgfcm'],
  'kN/m³': ['density', 'knm3'], 'kg/m³': ['density', 'kgm3'], pcf: ['density', 'lbft3'],
  'lb/ft³': ['density', 'lbft3'], 'tf/m³': ['density', 'tfm3'],
  'm³/h': ['flow', 'm3h'], 'L/s': ['flow', 'ls'], 'L/min': ['flow', 'lmin'],
  gpm: ['flow', 'gpm'], cfm: ['flow', 'cfm'],
  kWh: ['energy', 'kwh'], BTU: ['energy', 'btu'], kJ: ['energy', 'kj'],
  kcal: ['energy', 'kcal'], MJ: ['energy', 'mj'],
  kW: ['power', 'kw'], hp: ['power', 'hp-mech'], PS: ['power', 'hp-metric'],
  W: ['power', 'w'], 'BTU/h': ['power', 'btuh'],
};

const SYM_KEYS = Object.keys(SYM).sort((a, b) => b.length - a.length);
const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const SYM_PATTERN = SYM_KEYS.map(escapeRegExp).join('|');
const NUM_PATTERN = '(\\d[\\d ,]*(?:\\.\\d+)?|\\d*\\.\\d+)';
const STATEMENT_RE = new RegExp(
  `${NUM_PATTERN}\\s?(${SYM_PATTERN})(?![\\w/²³·])\\s*(?:=|≈|is about|is|corresponds to)\\s*(?:about |exactly |roughly )?${NUM_PATTERN}\\s?(${SYM_PATTERN})(?![\\w/²³·])`,
  'gu',
);

function parseNumber(raw) {
  return Number(raw.replace(/[ ,]/g, ''));
}

function collectStrings(value, field, file, out) {
  if (typeof value === 'string') {
    out.push({ file, field, text: value });
  } else if (Array.isArray(value)) {
    value.forEach((item, i) => collectStrings(item, `${field}[${i}]`, file, out));
  } else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      collectStrings(child, field ? `${field}.${key}` : key, file, out);
    }
  }
}

function stripFrontmatter(text) {
  const m = text.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/);
  return m ? text.slice(m[0].length) : text;
}

function isExcluded(text, match, sa, sb, field) {
  const whole = match[0];
  const before = text.slice(0, match.index);
  const after = text.slice(match.index + whole.length);
  if (/(^|\.)shortcut$/i.test(field)) return 'shortcut';
  if (/\/\s*$/.test(before)) return 'fraction';
  const A = SYM[sa];
  const B = SYM[sb];
  if (A[0] === B[0] && A[1] === B[1]) return 'same-unit';
  if (/(?:\d[\d.,]*)\s*(?:ft|in|lb|oz)\s+$/i.test(before)) return 'compound';
  if (/^\s+\d[\d.,]*\s*(?:ft|in|lb|oz)\b/i.test(after)) return 'compound';
  return null;
}

export function runNumcheck({ root, units }) {
  const toBase = new Map();
  for (const unit of units ?? []) {
    toBase.set(`${unit.category}:${unit.id}`, unit.toBase);
  }

  const targets = [];
  const contentDir = path.join(root, 'src/data/content');
  const categoriesFile = path.join(contentDir, 'categories.json');
  if (existsSync(categoriesFile)) {
    collectStrings(JSON.parse(readFileSync(categoriesFile, 'utf8')), '', 'categories.json', targets);
  }
  for (const dirName of ['units', 'pairs']) {
    const dir = path.join(contentDir, dirName);
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
      const data = JSON.parse(readFileSync(path.join(dir, file), 'utf8'));
      collectStrings(data, '', `${dirName}/${file}`, targets);
    }
  }
  for (const [dirName, kind] of [['guides', 'guides'], ['pages', 'pages']]) {
    const dir = path.join(root, `src/content/${dirName}`);
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.md')).sort()) {
      const raw = readFileSync(path.join(dir, file), 'utf8');
      targets.push({ file: `${kind}/${file}`, field: 'body', text: stripFrontmatter(raw) });
    }
  }

  let checked = 0;
  let excluded = 0;
  const errors = [];
  const excludedReasons = {};

  for (const target of targets) {
    STATEMENT_RE.lastIndex = 0;
    let match;
    while ((match = STATEMENT_RE.exec(target.text))) {
      const [whole, rawA, sa, rawB, sb] = match;
      const A = SYM[sa];
      const B = SYM[sb];
      if (!A || !B || A[0] !== B[0]) continue;
      const reason = isExcluded(target.text, match, sa, sb, target.field);
      if (reason) {
        excluded++;
        excludedReasons[reason] = (excludedReasons[reason] ?? 0) + 1;
        continue;
      }
      const a = parseNumber(rawA);
      const b = parseNumber(rawB);
      const tbA = toBase.get(`${A[0]}:${A[1]}`);
      const tbB = toBase.get(`${B[0]}:${B[1]}`);
      if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(tbA) || !Number.isFinite(tbB)) {
        continue;
      }
      checked++;
      const expected = (a * tbA) / tbB;
      const rel = expected === 0 ? 0 : Math.abs(b - expected) / Math.abs(expected);
      const approx = whole.includes('≈') || /\babout\b/i.test(whole);
      const tolerance = approx ? 0.01 : 0.006;
      if (rel > tolerance) {
        errors.push({
          file: target.file,
          field: target.field,
          sentence: whole,
          expected,
          actual: b,
          percent: rel * 100,
        });
      }
    }
  }

  return { checked, excluded, errors, excludedReasons };
}

// Optional standalone CLI (uses unit files for toBase if invoked directly).
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'))) {
  console.log('Run numcheck through the build verification integration.');
}
