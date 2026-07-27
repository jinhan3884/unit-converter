import type { Unit } from '@/types/units';

// Base unit: kg/m³.
export const densityUnits: Unit[] = [
  { id: 'kgm3', name: 'Kilogram per Cubic Meter', plural: 'Kilograms per Cubic Meter', symbol: 'kg/m³', category: 'density', toBase: 1 },
  { id: 'gcm3', name: 'Gram per Cubic Centimeter', plural: 'Grams per Cubic Centimeter', symbol: 'g/cm³', category: 'density', toBase: 1000 },
  { id: 'gml', name: 'Gram per Milliliter', plural: 'Grams per Milliliter', symbol: 'g/mL', category: 'density', toBase: 1000 },
  { id: 'tm3', name: 'Metric Ton per Cubic Meter', plural: 'Metric Tons per Cubic Meter', symbol: 't/m³', category: 'density', toBase: 1000 },
  { id: 'lbft3', name: 'Pound per Cubic Foot', plural: 'Pounds per Cubic Foot', symbol: 'lb/ft³', category: 'density', toBase: 16.01846337396 },
  { id: 'lbin3', name: 'Pound per Cubic Inch', plural: 'Pounds per Cubic Inch', symbol: 'lb/in³', category: 'density', toBase: 27679.904710203 },
  { id: 'pcf', name: 'Pound per Cubic Foot (pcf)', plural: 'Pounds per Cubic Foot (pcf)', symbol: 'pcf', category: 'density', toBase: 16.01846337396 },
  { id: 'knm3', name: 'Kilonewton per Cubic Meter', plural: 'Kilonewtons per Cubic Meter', symbol: 'kN/m³', category: 'density', toBase: 101.9716212977928235 },
  { id: 'tfm3', name: 'Ton-force per Cubic Meter', plural: 'Tons-force per Cubic Meter', symbol: 'tf/m³', category: 'density', toBase: 1000 },
];

export const densitySlugMap: Record<string, string> = {
  kgm3: 'kg-m3', gcm3: 'g-cm3', gml: 'g-ml', tm3: 't-m3',
  lbft3: 'lb-ft3', lbin3: 'lb-in3', pcf: 'pcf', knm3: 'kn-m3', tfm3: 'tf-m3',
};
