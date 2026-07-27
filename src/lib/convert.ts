import type { CategoryId, Unit } from '@/types/units';
import { getUnit } from '@/data';

export interface ConversionResult {
  value: number;
}

export function isTemperatureCategory(category: CategoryId): boolean {
  return category === 'temperature';
}

/**
 * Convert a numeric value between two units of the same category.
 * For temperature, applies offset-based formulas. For all other categories
 * the standard base-unit transformation is used: base = from.toBase * value.
 */
export function convert(value: number, from: Unit, to: Unit): number {
  if (from.category !== to.category) {
    throw new Error(
      `Cannot convert between categories: ${from.category} -> ${to.category}`,
    );
  }

  if (isTemperatureCategory(from.category)) {
    return convertTemperature(value, from.id, to.id);
  }
  const fromBase = from.toBase;
  const toBase = to.toBase;
  if (fromBase === undefined || toBase === undefined) {
    throw new Error(`Unit missing toBase factor: ${from.id} or ${to.id}`);
  }
  if (toBase === 0) {
    throw new Error(`Inverse factor of zero for unit ${to.id}`);
  }
  return (value * fromBase) / toBase;
}

export function convertByIds(
  value: number,
  category: CategoryId,
  fromId: string,
  toId: string,
): number {
  const from = getUnit(category, fromId);
  const to = getUnit(category, toId);
  return convert(value, from, to);
}

/** Factor multiplier between two linear units (used to build answer sentences). */
export function unitFactor(from: Unit, to: Unit): number {
  if (from.category !== to.category) {
    throw new Error('Cross-category factor not allowed');
  }
  if (isTemperatureCategory(from.category)) {
    throw new Error('No scalar factor for temperature; use convert()');
  }
  const fromBase = from.toBase;
  const toBase = to.toBase;
  if (fromBase === undefined || toBase === undefined || toBase === 0) {
    throw new Error('Invalid factor inputs');
  }
  return fromBase / toBase;
}

// --- Temperature ----------------------------------------------------------

const C2F = (c: number): number => (c * 9) / 5 + 32;
const F2C = (f: number): number => ((f - 32) * 5) / 9;
const C2K = (c: number): number => c + 273.15;
const K2C = (k: number): number => k - 273.15;
const C2R = (c: number): number => (c + 273.15) * (9 / 5);
const R2C = (r: number): number => (r * 5) / 9 - 273.15;

type TempId = 'celsius' | 'fahrenheit' | 'kelvin' | 'rankine';

export function convertTemperature(
  value: number,
  from: TempId | string,
  to: TempId | string,
): number {
  if (from === to) return value;
  let celsius: number;
  switch (from as TempId) {
    case 'celsius': celsius = value; break;
    case 'fahrenheit': celsius = F2C(value); break;
    case 'kelvin': celsius = K2C(value); break;
    case 'rankine': celsius = R2C(value); break;
    default: throw new Error(`Unknown temperature unit: ${from}`);
  }
  switch (to as TempId) {
    case 'celsius': return celsius;
    case 'fahrenheit': return C2F(celsius);
    case 'kelvin': return C2K(celsius);
    case 'rankine': return C2R(celsius);
    default: throw new Error(`Unknown temperature unit: ${to}`);
  }
}
