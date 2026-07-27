import type { Unit } from '@/types/units';

// Base unit: cubic meter per second (m³/s).
export const flowUnits: Unit[] = [
  { id: 'm3s', name: 'Cubic Meter per Second', plural: 'Cubic Meters per Second', symbol: 'm³/s', category: 'flow', toBase: 1 },
  { id: 'm3h', name: 'Cubic Meter per Hour', plural: 'Cubic Meters per Hour', symbol: 'm³/h', category: 'flow', toBase: 1 / 3600 },
  { id: 'ls', name: 'Liter per Second', plural: 'Liters per Second', symbol: 'L/s', category: 'flow', toBase: 1e-3 },
  { id: 'lmin', name: 'Liter per Minute', plural: 'Liters per Minute', symbol: 'L/min', category: 'flow', toBase: 1e-3 / 60 },
  { id: 'lh', name: 'Liter per Hour', plural: 'Liters per Hour', symbol: 'L/h', category: 'flow', toBase: 1e-3 / 3600 },
  { id: 'ft3s', name: 'Cubic Foot per Second', plural: 'Cubic Feet per Second', symbol: 'ft³/s', category: 'flow', toBase: 0.028316846592 },
  { id: 'cfm', name: 'Cubic Foot per Minute (cfm)', plural: 'Cubic Feet per Minute (cfm)', symbol: 'cfm', category: 'flow', toBase: 0.028316846592 / 60 },
  { id: 'gpm', name: 'Gallon per Minute (US)', plural: 'Gallons per Minute (US)', symbol: 'gpm', category: 'flow', toBase: 3.785411784e-3 / 60 },
  { id: 'gph', name: 'Gallon per Hour (US)', plural: 'Gallons per Hour (US)', symbol: 'gph', category: 'flow', toBase: 3.785411784e-3 / 3600 },
];

export const flowSlugMap: Record<string, string> = {
  m3s: 'm3-s', m3h: 'm3-h', ls: 'l-s', lmin: 'l-min', lh: 'l-h',
  ft3s: 'ft3-s', cfm: 'cfm', gpm: 'gpm', gph: 'gph',
};
