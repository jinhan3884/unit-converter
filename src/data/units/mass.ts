import type { Unit } from '@/types/units';

// Base unit: kilogram (kg). toBase = kilograms per 1 unit.
export const massUnits: Unit[] = [
  { id: 'ug', name: 'Microgram', plural: 'Micrograms', symbol: 'µg', category: 'mass', toBase: 1e-9 },
  { id: 'mg', name: 'Milligram', plural: 'Milligrams', symbol: 'mg', category: 'mass', toBase: 1e-6 },
  { id: 'g', name: 'Gram', plural: 'Grams', symbol: 'g', category: 'mass', toBase: 1e-3 },
  { id: 'kg', name: 'Kilogram', plural: 'Kilograms', symbol: 'kg', category: 'mass', toBase: 1 },
  { id: 't', name: 'Metric Ton (Tonne)', plural: 'Metric Tons (Tonnes)', symbol: 't', category: 'mass', toBase: 1000 },
  { id: 'oz', name: 'Ounce', plural: 'Ounces', symbol: 'oz', category: 'mass', toBase: 28.349523125e-3 },
  { id: 'lb', name: 'Pound', plural: 'Pounds', symbol: 'lb', category: 'mass', toBase: 0.45359237 },
  { id: 'st', name: 'Stone', plural: 'Stones', symbol: 'st', category: 'mass', toBase: 6.35029318 },
  { id: 'ton-us', name: 'US Short Ton', plural: 'US Short Tons', symbol: 'ton (US)', category: 'mass', toBase: 907.18474 },
  { id: 'ton-uk', name: 'UK Long Ton', plural: 'UK Long Tons', symbol: 'ton (UK)', category: 'mass', toBase: 1016.0469088 },
  { id: 'ct', name: 'Carat', plural: 'Carats', symbol: 'ct', category: 'mass', toBase: 200e-6 },
];

export const massSlugMap: Record<string, string> = {
  ug: 'ug',
  mg: 'mg',
  g: 'g',
  kg: 'kg',
  t: 'tonne',
  oz: 'oz',
  lb: 'lb',
  st: 'st',
  'ton-us': 'ton-us',
  'ton-uk': 'ton-uk',
  ct: 'ct',
};
