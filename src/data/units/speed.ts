import type { Unit } from '@/types/units';

// Base unit: meter per second (m/s).
export const speedUnits: Unit[] = [
  { id: 'mps', name: 'Meter per Second', plural: 'Meters per Second', symbol: 'm/s', category: 'speed', toBase: 1 },
  { id: 'kmh', name: 'Kilometer per Hour', plural: 'Kilometers per Hour', symbol: 'km/h', category: 'speed', toBase: 1 / 3.6 },
  { id: 'kms', name: 'Kilometer per Second', plural: 'Kilometers per Second', symbol: 'km/s', category: 'speed', toBase: 1000 },
  { id: 'fts', name: 'Foot per Second', plural: 'Feet per Second', symbol: 'ft/s', category: 'speed', toBase: 0.3048 },
  { id: 'mph', name: 'Mile per Hour', plural: 'Miles per Hour', symbol: 'mph', category: 'speed', toBase: 1609.344 / 3600 },
  { id: 'kn', name: 'Knot', plural: 'Knots', symbol: 'kn', category: 'speed', toBase: 1852 / 3600 },
];

export const speedSlugMap: Record<string, string> = {
  mps: 'ms', kmh: 'kmh', kms: 'kms', fts: 'fts', mph: 'mph', kn: 'kn',
};
