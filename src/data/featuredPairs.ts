import type { CategoryId } from '../types/units';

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
 * Initial candidate seeds only. Content fields are intentionally empty.
 * Each seed expands to both directions (from -> to and to -> from).
 * Final selection is confirmed by the operator.
 */
const pairSeeds: PairSeed[] = [
  // angle
  ['angle', 'deg', 'rad'],
  ['angle', 'deg', 'gon'],
  ['angle', 'deg', 'arcmin'],
  ['angle', 'deg', 'arcsec'],

  // area
  ['area', 'mm2', 'cm2'],
  ['area', 'mm2', 'm2'],
  ['area', 'mm2', 'km2'],
  ['area', 'mm2', 'ha'],
  ['area', 'mm2', 'in2'],
  ['area', 'mm2', 'ft2'],

  // density
  ['density', 'kgm3', 'gcm3'],
  ['density', 'kgm3', 'gml'],
  ['density', 'kgm3', 'tm3'],
  ['density', 'kgm3', 'lbft3'],
  ['density', 'kgm3', 'lbin3'],
  ['density', 'kgm3', 'pcf'],
  ['density', 'kgm3', 'knm3'],
  ['density', 'knm3', 'tfm3'],

  // energy
  ['energy', 'j', 'kj'],
  ['energy', 'j', 'mj'],
  ['energy', 'j', 'gj'],
  ['energy', 'j', 'cal'],
  ['energy', 'j', 'kcal'],
  ['energy', 'j', 'wh'],
  ['energy', 'btu', 'kwh'],
  ['energy', 'kcal', 'btu'],

  // flow
  ['flow', 'm3s', 'm3h'],
  ['flow', 'm3s', 'ls'],
  ['flow', 'm3s', 'lmin'],
  ['flow', 'm3s', 'lh'],
  ['flow', 'm3s', 'ft3s'],
  ['flow', 'm3s', 'cfm'],
  ['flow', 'lmin', 'gpm'],

  // force
  ['force', 'n', 'kn'],
  ['force', 'n', 'mn'],
  ['force', 'n', 'dyn'],
  ['force', 'n', 'lbf'],
  ['force', 'n', 'kip'],
  ['force', 'n', 'kgf'],
  ['force', 'kn', 'lbf'],

  // length
  ['length', 'mm', 'cm'],
  ['length', 'mm', 'dm'],
  ['length', 'mm', 'm'],
  ['length', 'mm', 'km'],
  ['length', 'mm', 'inches'],
  ['length', 'mm', 'ft'],
  ['length', 'cm', 'inches'],
  ['length', 'mi', 'km'],
  ['length', 'm', 'ft'],

  // mass
  ['mass', 'ug', 'mg'],
  ['mass', 'ug', 'g'],
  ['mass', 'ug', 'kg'],
  ['mass', 'ug', 't'],
  ['mass', 'ug', 'oz'],
  ['mass', 'ug', 'lb'],
  ['mass', 'kg', 'lb'],
  ['mass', 'g', 'oz'],

  // power
  ['power', 'w', 'kw'],
  ['power', 'w', 'mw'],
  ['power', 'w', 'gw'],
  ['power', 'w', 'hp-mech'],
  ['power', 'w', 'hp-metric'],
  ['power', 'w', 'hp-electric'],
  ['power', 'kw', 'hp-mech'],

  // pressure
  ['pressure', 'pa', 'hpa'],
  ['pressure', 'pa', 'kpa'],
  ['pressure', 'pa', 'mpa'],
  ['pressure', 'pa', 'gpa'],
  ['pressure', 'pa', 'bar'],
  ['pressure', 'pa', 'mbar'],
  ['pressure', 'kpa', 'psi'],
  ['pressure', 'mpa', 'psi'],
  ['pressure', 'bar', 'psi'],

  // speed
  ['speed', 'mps', 'kmh'],
  ['speed', 'mps', 'kms'],
  ['speed', 'mps', 'fts'],
  ['speed', 'mps', 'mph'],
  ['speed', 'mps', 'kn'],
  ['speed', 'kmh', 'mph'],

  // temperature
  ['temperature', 'celsius', 'fahrenheit'],
  ['temperature', 'celsius', 'kelvin'],
  ['temperature', 'celsius', 'rankine'],
  ['temperature', 'fahrenheit', 'kelvin'],
  ['temperature', 'fahrenheit', 'rankine'],
  ['temperature', 'kelvin', 'rankine'],

  // torque
  ['torque', 'nm', 'knm'],
  ['torque', 'nm', 'mnm'],
  ['torque', 'nm', 'lbfft'],
  ['torque', 'nm', 'lbfin'],
  ['torque', 'nm', 'kgfm'],
  ['torque', 'nm', 'kgfcm'],

  // volume
  ['volume', 'ml', 'cl'],
  ['volume', 'ml', 'dl'],
  ['volume', 'ml', 'l'],
  ['volume', 'ml', 'cm3'],
  ['volume', 'ml', 'm3'],
  ['volume', 'ml', 'tsp-us'],
  ['volume', 'l', 'gal-us'],
  ['volume', 'gal-us', 'gal-uk'],
  ['volume', 'floz-us', 'cup-us'],
];

/** 200 directed candidate pairs (100 seeds x 2 directions). Content fields empty. */
export const featuredPairs: FeaturedPair[] = pairSeeds.flatMap(([category, from, to]) => [
  { category, from, to },
  { category, from: to, to: from },
]);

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
