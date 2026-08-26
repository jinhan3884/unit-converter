import type { CategoryId, ConversionPageParams, FAQItem, PairSpec, Unit } from '@/types/units';
import { getUnits, unitIdToSlug } from '@/data';
import { categoryMap } from '@/data/categories';
import { convert, convertTemperature, isTemperatureCategory, unitFactor } from './convert';
import { formatFactor, formatNumber } from './format';

const SITE_URL = 'https://qconvert.app';

export interface PageContext {
  category: CategoryId;
  categorySlug: string;
  categoryName: string;
  categoryDescription: string;
  from: Unit;
  to: Unit;
  pairSlug: string;
  pairPath: string;
  canonical: string;
  fromSlug: string;
  toSlug: string;
  /** factor 1 from -> to (linear categories only) */
  factor: number | null;
  /** result of converting 1 from-unit to to-unit */
  oneResult: number;
  /** human-friendly answer sentence */
  answer: string;
  /** numeric table rows (input, output) for quick reference */
  tableRows: Array<{ input: number; output: number }>;
  /** descriptive formula string */
  formula: string;
  /** how-to steps */
  steps: string[];
  /** related conversions (unit ids within category) */
  related: Unit[];
  /** reverse unit */
  reverse: Unit;
  reversePath: string;
  faq: FAQItem[];
}

/** Generate ALL from->to ordered pairs for a category (both directions). */
export function generatePairs(category: CategoryId): PairSpec[] {
  const units = getUnits(category);
  const pairs: PairSpec[] = [];
  for (const f of units) {
    for (const t of units) {
      if (f.id === t.id) continue;
      pairs.push({ category, from: f.id, to: t.id });
    }
  }
  return pairs;
}

/** Build pair slug like "cm-to-inches" using friendly URL slugs. */
export function buildPairSlug(category: CategoryId, fromId: string, toId: string): string {
  const fromSlug = unitIdToSlug(category, fromId);
  const toSlug = unitIdToSlug(category, toId);
  return `${fromSlug}-to-${toSlug}`;
}

export function buildPairPath(category: CategoryId, pairSlug: string): string {
  return `/${category}/${pairSlug}/`;
}

/** Generate ConversionPageParams for all pairs of a category. */
export function buildCategoryPageParams(category: CategoryId): ConversionPageParams[] {
  const pairs = generatePairs(category);
  return pairs.map((p) => {
    const pairSlug = buildPairSlug(category, p.from, p.to);
    return {
      category,
      categorySlug: category,
      from: p.from,
      to: p.to,
      pairSlug,
      pairPath: buildPairPath(category, pairSlug),
    };
  });
}

export function buildPageContext(
  category: CategoryId,
  fromId: string,
  toId: string,
): PageContext {
  const cat = categoryMap[category];
  const units = getUnits(category);
  const from = units.find((u) => u.id === fromId)!;
  const to = units.find((u) => u.id === toId)!;
  if (!from || !to) throw new Error('Unit not found');

  const pairSlug = buildPairSlug(category, fromId, toId);
  const pairPath = buildPairPath(category, pairSlug);

  const reverse = to;
  const reverseSlug = buildPairSlug(category, to.id, from.id);
  const reversePath = buildPairPath(category, reverseSlug);

  const isTemp = isTemperatureCategory(category);
  const oneResult = isTemp
    ? convertTemperature(1, from.id as never, to.id as never)
    : convert(1, from, to);
  const factor = isTemp ? null : unitFactor(from, to);
  const factorStr = factor === null ? '' : formatFactor(factor);

  const answer = buildAnswer(category, from, to, oneResult, factorStr, isTemp);

  const tableInputs = pickTableInputs(from);
  const tableRows = tableInputs.map((input) => ({
    input,
    output: isTemp
      ? convertTemperature(input, from.id as never, to.id as never)
      : convert(input, from, to),
  }));

  const formula = buildFormula(category, from, to, factorStr, isTemp);
  const steps = buildSteps(category, from, to, oneResult, factorStr, isTemp);

  const related = pickRelated(units, from, to);
  const faq = buildFaq(category, from, to, unitLeft(from), oneResult, factorStr, isTemp);

  return {
    category,
    categorySlug: cat.slug,
    categoryName: cat.name,
    categoryDescription: cat.description,
    from,
    to,
    pairSlug,
    pairPath,
    canonical: `${SITE_URL}${pairPath}`,
    fromSlug: unitIdToSlug(category, fromId),
    toSlug: unitIdToSlug(category, toId),
    factor,
    oneResult,
    answer,
    tableRows,
    formula,
    steps,
    related,
    reverse,
    reversePath,
    faq,
  };
}

function pickTableInputs(from: Unit): number[] {
  // Reasonable common reference values. We pick a spread.
  return [1, 2, 5, 10, 20, 50, 100, 250, 500, 1000];
}

function pickRelated(units: Unit[], from: Unit, to: Unit): Unit[] {
  // Up to 8 related conversion targets (units besides from & to).
  return units.filter((u) => u.id !== from.id && u.id !== to.id).slice(0, 8);
}

function unitLeft(u: Unit): string {
  // Plural for >=1, singular phrasing for the sentence subject
  return u.plural.toLowerCase();
}

function buildAnswer(
  _category: CategoryId,
  from: Unit,
  to: Unit,
  oneResult: number,
  factorStr: string,
  isTemp: boolean,
): string {
  const fromOneText = from.name.toLowerCase();
  const fromPluralLower = from.plural.toLowerCase();
  const toPluralLower = to.plural.toLowerCase();
  const fromSym = from.symbol;
  const toSym = to.symbol;
  const one = formatNumber(oneResult);

  if (isTemp) {
    return `1 ${fromOneText} (°${fromSym.replace(/[°℉℃]/g, '').trim() || fromSym}) equals ${one} ${toPluralLower}. ${from.name} to ${to.name} uses an offset formula, not a single multiplier.`.trim();
  }
  return `1 ${fromOneText} = ${factorStr} ${toPluralLower}. To convert ${fromSym} to ${toSym}, multiply by ${factorStr}.`.trim();
}

function buildFormula(
  _category: CategoryId,
  from: Unit,
  to: Unit,
  factorStr: string,
  isTemp: boolean,
): string {
  if (isTemp) {
    switch (`${from.id}->${to.id}`) {
      case 'celsius->fahrenheit': return '°F = °C × 9/5 + 32';
      case 'fahrenheit->celsius': return '°C = (°F − 32) × 5/9';
      case 'celsius->kelvin': return 'K = °C + 273.15';
      case 'kelvin->celsius': return '°C = K − 273.15';
      case 'celsius->rankine': return '°R = (°C + 273.15) × 9/5';
      case 'rankine->celsius': return '°C = °R × 5/9 − 273.15';
      case 'fahrenheit->kelvin': return 'K = (°F − 32) × 5/9 + 273.15';
      case 'kelvin->fahrenheit': return '°F = (K − 273.15) × 9/5 + 32';
      case 'fahrenheit->rankine': return '°R = °F + 459.67';
      case 'rankine->fahrenheit': return '°F = °R − 459.67';
      case 'kelvin->rankine': return '°R = K × 9/5';
      case 'rankine->kelvin': return 'K = °R × 5/9';
      default: return `${from.symbol} → ${to.symbol}`;
    }
  }
  return `${to.symbol} = ${from.symbol} × ${factorStr}`;
}

function buildSteps(
  _category: CategoryId,
  from: Unit,
  to: Unit,
  oneResult: number,
  factorStr: string,
  isTemp: boolean,
): string[] {
  const oneFmt = formatNumber(oneResult);
  if (isTemp) {
    return [
      `Take the temperature value in ${from.name.toLowerCase()} (${from.symbol}).`,
      `Apply the ${from.name} to ${to.name} formula shown above.`,
      `The result is your temperature in ${to.name.toLowerCase()} (${to.symbol}).`,
      `Example: 1 ${from.symbol} = ${oneFmt} ${to.symbol}.`,
    ];
  }
  return [
    `Take the value in ${from.plural.toLowerCase()} (${from.symbol}).`,
    `Multiply it by ${factorStr} (the conversion factor from ${from.symbol} to ${to.symbol}).`,
    `The result is the equivalent value in ${to.plural.toLowerCase()} (${to.symbol}).`,
    `Example: 1 ${from.symbol} = ${oneFmt} ${to.symbol}.`,
  ];
}

function buildFaq(
  _category: CategoryId,
  from: Unit,
  to: Unit,
  fromLabel: string,
  oneResult: number,
  factorStr: string,
  isTemp: boolean,
): FAQItem[] {
  const one = formatNumber(oneResult);
  const qa: FAQItem[] = [];

  qa.push({
    q: `How many ${to.plural.toLowerCase()} are in 1 ${from.name.toLowerCase()}?`,
    a: isTemp
      ? `1 ${from.name} equals ${one} ${to.plural.toLowerCase()}. ${from.name} to ${to.name} requires an offset formula rather than a simple multiplication.`
      : `1 ${from.name} equals ${one} ${to.plural.toLowerCase()}. Multiply by ${factorStr} to convert ${from.symbol} to ${to.symbol}.`,
  });

  qa.push({
    q: `What is the formula to convert ${from.name.toLowerCase()} to ${to.name.toLowerCase()}?`,
    a: isTemp
      ? `${from.name} to ${to.name} uses an offset-based temperature formula (see the Formula section). For example, Celsius to Fahrenheit is °F = °C × 9/5 + 32.`
      : `Multiply the value in ${from.plural.toLowerCase()} by ${factorStr} to get ${to.plural.toLowerCase()}. Formula: ${to.symbol} = ${from.symbol} × ${factorStr}.`,
  });

  qa.push({
    q: `How do I convert ${from.plural.toLowerCase()} to ${to.plural.toLowerCase()} easily?`,
    a: `Enter your value in the converter at the top of this page — the ${to.plural.toLowerCase()} result updates live as you type. You can also multiply by ${isTemp ? 'the formula' : factorStr} directly.`,
  });

  return qa;
}
