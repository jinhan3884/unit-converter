import type { CategoryId } from '../types/units';
import { applyPairContent } from './contentLoader';

export interface FeaturedPairExample {
  scenario: string;
  value: number;
}

export interface FeaturedPairFaq {
  q: string;
  a: string;
}

export interface FeaturedPair {
  category: CategoryId;
  from: string;
  to: string;
  /** Usage situation, 2-3 sentences (operator writes) */
  context?: string;
  example?: FeaturedPairExample;
  /** Mental-math approximation */
  shortcut?: string;
  /** Pitfall specific to this conversion */
  pitfall?: string;
  /** Practical table inputs; falls back to the default table when omitted */
  tableValues?: number[];
  faq?: FeaturedPairFaq[];
  reviewed?: boolean;
}

type PairSeed = readonly [CategoryId, string, string];

/**
 * Phase 1.1 featured candidate list (54 seeds x 2 directions = 108 directed pairs).
 * Unit names were mapped to existing registry IDs; no units were added.
 * Content fields are loaded from src/data/content/pairs/{category}.json.
 */
const pairSeeds: PairSeed[] = [
  // length (7)
  ['length', 'cm', 'inches'],
  ['length', 'mm', 'inches'],
  ['length', 'm', 'ft'],
  ['length', 'km', 'mi'],
  ['length', 'inches', 'ft'],
  ['length', 'm', 'yd'],
  ['length', 'nmi', 'km'],

  // mass (5)
  ['mass', 'kg', 'lb'],
  ['mass', 'g', 'oz'],
  ['mass', 'lb', 'oz'],
  ['mass', 'kg', 'g'],
  ['mass', 't', 'lb'],

  // temperature (2)
  ['temperature', 'celsius', 'fahrenheit'],
  ['temperature', 'celsius', 'kelvin'],

  // volume (7)
  ['volume', 'l', 'gal-us'],
  ['volume', 'gal-us', 'gal-uk'],
  ['volume', 'ml', 'floz-us'],
  ['volume', 'cup-us', 'ml'],
  ['volume', 'tbsp-us', 'ml'],
  ['volume', 'tsp-us', 'ml'],
  ['volume', 'm3', 'l'],

  // area (4)
  ['area', 'm2', 'ft2'],
  ['area', 'ac', 'ha'],
  ['area', 'ac', 'm2'],
  ['area', 'km2', 'mi2'],

  // speed (3)
  ['speed', 'kmh', 'mph'],
  ['speed', 'kn', 'kmh'],
  ['speed', 'mps', 'kmh'],

  // pressure (8)
  ['pressure', 'kpa', 'psi'],
  ['pressure', 'bar', 'psi'],
  ['pressure', 'mpa', 'psi'],
  ['pressure', 'atm', 'kpa'],
  ['pressure', 'mmhg', 'kpa'],
  ['pressure', 'kgfcm2', 'mpa'],
  ['pressure', 'ksi', 'mpa'],
  ['pressure', 'tfm2', 'kpa'],

  // force (3)
  ['force', 'n', 'lbf'],
  ['force', 'kgf', 'n'],
  ['force', 'kn', 'tf'],

  // torque (3)
  ['torque', 'nm', 'lbfft'],
  ['torque', 'nm', 'lbfin'],
  ['torque', 'nm', 'kgfm'],

  // density (3)
  ['density', 'knm3', 'lbft3'],
  ['density', 'kgm3', 'lbft3'],
  ['density', 'knm3', 'tfm3'],

  // flow (2)
  ['flow', 'm3h', 'gpm'],
  ['flow', 'cfm', 'm3h'],

  // energy (4)
  ['energy', 'kwh', 'btu'],
  ['energy', 'kcal', 'kj'],
  ['energy', 'kwh', 'mj'],
  ['energy', 'therm', 'kwh'],

  // power (2)
  ['power', 'kw', 'hp-mech'],
  ['power', 'btuh', 'w'],

  // angle (1)
  ['angle', 'deg', 'rad'],
];

/** 108 directed featured pairs. Pair content JSON is merged at load time. */
export const featuredPairs: FeaturedPair[] = applyPairContent(
  pairSeeds.flatMap(([category, from, to]) => [
    { category, from, to },
    { category, from: to, to: from },
  ]),
);

const featuredPairKeys = new Set(featuredPairs.map((p) => `${p.category}:${p.from}:${p.to}`));

export function featuredPairKey(category: string, from: string, to: string): string {
  return `${category}:${from}:${to}`;
}

export function isFeaturedPair(category: string, from: string, to: string): boolean {
  return featuredPairKeys.has(featuredPairKey(category, from, to));
}

export function getFeaturedPair(category: string, from: string, to: string): FeaturedPair | undefined {
  return featuredPairs.find((p) => p.category === category && p.from === from && p.to === to);
}
