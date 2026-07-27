import type { Unit } from '@/types/units';

// Base unit: meter (m). toBase = meters per 1 unit.
export const lengthUnits: Unit[] = [
  { id: 'mm', name: 'Millimeter', plural: 'Millimeters', symbol: 'mm', category: 'length', toBase: 1e-3 },
  { id: 'cm', name: 'Centimeter', plural: 'Centimeters', symbol: 'cm', category: 'length', toBase: 1e-2 },
  { id: 'dm', name: 'Decimeter', plural: 'Decimeters', symbol: 'dm', category: 'length', toBase: 1e-1 },
  { id: 'm', name: 'Meter', plural: 'Meters', symbol: 'm', category: 'length', toBase: 1 },
  { id: 'km', name: 'Kilometer', plural: 'Kilometers', symbol: 'km', category: 'length', toBase: 1000 },
  { id: 'inches', name: 'Inch', plural: 'Inches', symbol: 'in', category: 'length', toBase: 0.0254 },
  { id: 'ft', name: 'Foot', plural: 'Feet', symbol: 'ft', category: 'length', toBase: 0.3048 },
  { id: 'yd', name: 'Yard', plural: 'Yards', symbol: 'yd', category: 'length', toBase: 0.9144 },
  { id: 'mi', name: 'Mile', plural: 'Miles', symbol: 'mi', category: 'length', toBase: 1609.344 },
  { id: 'nmi', name: 'Nautical Mile', plural: 'Nautical Miles', symbol: 'nmi', category: 'length', toBase: 1852 },
  { id: 'mil', name: 'Mil (Thou)', plural: 'Mils (Thou)', symbol: 'mil', category: 'length', toBase: 25.4e-6 },
];

// slugs for friendly URLs
export const lengthSlugMap: Record<string, string> = {
  mm: 'mm',
  cm: 'cm',
  dm: 'dm',
  m: 'm',
  km: 'km',
  inches: 'inches',
  ft: 'ft',
  yd: 'yd',
  mi: 'mi',
  nmi: 'nautical-miles',
  mil: 'mil',
};
