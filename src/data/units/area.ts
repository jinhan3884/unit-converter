import type { Unit } from '@/types/units';

// Base unit: square meter (m²).
export const areaUnits: Unit[] = [
  { id: 'mm2', name: 'Square Millimeter', plural: 'Square Millimeters', symbol: 'mm²', category: 'area', toBase: 1e-6 },
  { id: 'cm2', name: 'Square Centimeter', plural: 'Square Centimeters', symbol: 'cm²', category: 'area', toBase: 1e-4 },
  { id: 'm2', name: 'Square Meter', plural: 'Square Meters', symbol: 'm²', category: 'area', toBase: 1 },
  { id: 'km2', name: 'Square Kilometer', plural: 'Square Kilometers', symbol: 'km²', category: 'area', toBase: 1e6 },
  { id: 'ha', name: 'Hectare', plural: 'Hectares', symbol: 'ha', category: 'area', toBase: 10000 },
  { id: 'in2', name: 'Square Inch', plural: 'Square Inches', symbol: 'in²', category: 'area', toBase: 645.16e-6 },
  { id: 'ft2', name: 'Square Foot', plural: 'Square Feet', symbol: 'ft²', category: 'area', toBase: 0.09290304 },
  { id: 'yd2', name: 'Square Yard', plural: 'Square Yards', symbol: 'yd²', category: 'area', toBase: 0.83612736 },
  { id: 'ac', name: 'Acre', plural: 'Acres', symbol: 'ac', category: 'area', toBase: 4046.8564224 },
  { id: 'mi2', name: 'Square Mile', plural: 'Square Miles', symbol: 'mi²', category: 'area', toBase: 2.589988110336e6 },
];

export const areaSlugMap: Record<string, string> = {
  mm2: 'mm2', cm2: 'cm2', m2: 'm2', km2: 'km2', ha: 'ha',
  in2: 'in2', ft2: 'ft2', yd2: 'yd2', ac: 'acre', mi2: 'mi2',
};
