import type { Unit } from '@/types/units';

// Base unit: pascal (Pa). 1 Pa = 1 N/m².
export const pressureUnits: Unit[] = [
  { id: 'pa', name: 'Pascal', plural: 'Pascals', symbol: 'Pa', category: 'pressure', toBase: 1 },
  { id: 'hpa', name: 'Hectopascal', plural: 'Hectopascals', symbol: 'hPa', category: 'pressure', toBase: 100 },
  { id: 'kpa', name: 'Kilopascal', plural: 'Kilopascals', symbol: 'kPa', category: 'pressure', toBase: 1000 },
  { id: 'mpa', name: 'Megapascal', plural: 'Megapascals', symbol: 'MPa', category: 'pressure', toBase: 1e6 },
  { id: 'gpa', name: 'Gigapascal', plural: 'Gigapascals', symbol: 'GPa', category: 'pressure', toBase: 1e9 },
  { id: 'bar', name: 'Bar', plural: 'Bars', symbol: 'bar', category: 'pressure', toBase: 1e5 },
  { id: 'mbar', name: 'Millibar', plural: 'Millibars', symbol: 'mbar', category: 'pressure', toBase: 100 },
  { id: 'atm', name: 'Standard Atmosphere', plural: 'Standard Atmospheres', symbol: 'atm', category: 'pressure', toBase: 101325 },
  { id: 'torr', name: 'Torr', plural: 'Torrs', symbol: 'Torr', category: 'pressure', toBase: 101325 / 760 },
  { id: 'mmhg', name: 'Millimeter of Mercury', plural: 'Millimeters of Mercury', symbol: 'mmHg', category: 'pressure', toBase: 133.322387415 },
  { id: 'inhg', name: 'Inch of Mercury', plural: 'Inches of Mercury', symbol: 'inHg', category: 'pressure', toBase: 3386.389 },
  { id: 'psi', name: 'Pound per Square Inch', plural: 'Pounds per Square Inch', symbol: 'psi', category: 'pressure', toBase: 6894.757293168361 },
  { id: 'psf', name: 'Pound per Square Foot', plural: 'Pounds per Square Foot', symbol: 'psf', category: 'pressure', toBase: 47.88025898033584 },
  { id: 'ksi', name: 'Kilopound per Square Inch', plural: 'Kilopounds per Square Inch', symbol: 'ksi', category: 'pressure', toBase: 6894757.293168361 },
  { id: 'kgfcm2', name: 'Kilogram-force per cm²', plural: 'Kilograms-force per cm²', symbol: 'kgf/cm²', category: 'pressure', toBase: 98066.5 },
  { id: 'kgfm2', name: 'Kilogram-force per m²', plural: 'Kilograms-force per m²', symbol: 'kgf/m²', category: 'pressure', toBase: 9.80665 },
  { id: 'tsf', name: 'Ton per Square Foot', plural: 'Tons per Square Foot', symbol: 'tsf', category: 'pressure', toBase: 95760.51796067168 },
  { id: 'tm2', name: 'Ton per Square Meter', plural: 'Tons per Square Meter', symbol: 't/m²', category: 'pressure', toBase: 9806.65 },
  { id: 'tfm2', name: 'Ton-force per m²', plural: 'Ton-force per m²', symbol: 'tf/m²', category: 'pressure', toBase: 9806.65 },
];

export const pressureSlugMap: Record<string, string> = {
  pa: 'pa', hpa: 'hpa', kpa: 'kpa', mpa: 'mpa', gpa: 'gpa',
  bar: 'bar', mbar: 'mbar', atm: 'atm', torr: 'torr', mmhg: 'mmhg', inhg: 'inhg',
  psi: 'psi', psf: 'psf', ksi: 'ksi',
  kgfcm2: 'kgf-cm2', kgfm2: 'kgf-m2', tsf: 'tsf', tm2: 't-m2', tfm2: 'tf-m2',
};
