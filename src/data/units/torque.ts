import type { Unit } from '@/types/units';

// Base unit: newton-meter (N·m).
export const torqueUnits: Unit[] = [
  { id: 'nm', name: 'Newton-meter', plural: 'Newton-meters', symbol: 'N·m', category: 'torque', toBase: 1 },
  { id: 'knm', name: 'Kilonewton-meter', plural: 'Kilonewton-meters', symbol: 'kN·m', category: 'torque', toBase: 1000 },
  { id: 'mnm', name: 'Meganewton-meter', plural: 'Meganewton-meters', symbol: 'MN·m', category: 'torque', toBase: 1e6 },
  { id: 'lbfft', name: 'Pound-force Foot', plural: 'Pounds-force Foot', symbol: 'lbf·ft', category: 'torque', toBase: 1.3558179483314 },
  { id: 'lbfin', name: 'Pound-force Inch', plural: 'Pounds-force Inch', symbol: 'lbf·in', category: 'torque', toBase: 0.112984829027617 },
  { id: 'kgfm', name: 'Kilogram-force Meter', plural: 'Kilograms-force Meter', symbol: 'kgf·m', category: 'torque', toBase: 9.80665 },
  { id: 'kgfcm', name: 'Kilogram-force Centimeter', plural: 'Kilograms-force Centimeter', symbol: 'kgf·cm', category: 'torque', toBase: 9.80665e-2 },
  { id: 'tfm', name: 'Ton-force Meter', plural: 'Tons-force Meter', symbol: 'tf·m', category: 'torque', toBase: 9806.65 },
];

export const torqueSlugMap: Record<string, string> = {
  nm: 'nm', knm: 'knm', mnm: 'mnm',
  lbfft: 'lb-ft', lbfin: 'lb-in',
  kgfm: 'kgf-m', kgfcm: 'kgf-cm', tfm: 'tf-m',
};
