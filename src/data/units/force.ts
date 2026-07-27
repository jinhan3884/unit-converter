import type { Unit } from '@/types/units';

// Base unit: newton (N).
export const forceUnits: Unit[] = [
  { id: 'n', name: 'Newton', plural: 'Newtons', symbol: 'N', category: 'force', toBase: 1 },
  { id: 'kn', name: 'Kilonewton', plural: 'Kilonewtons', symbol: 'kN', category: 'force', toBase: 1000 },
  { id: 'mn', name: 'Meganewton', plural: 'Meganewtons', symbol: 'MN', category: 'force', toBase: 1e6 },
  { id: 'dyn', name: 'Dyne', plural: 'Dynes', symbol: 'dyn', category: 'force', toBase: 1e-5 },
  { id: 'lbf', name: 'Pound-force', plural: 'Pounds-force', symbol: 'lbf', category: 'force', toBase: 4.4482216152605 },
  { id: 'kip', name: 'Kip', plural: 'Kips', symbol: 'kip', category: 'force', toBase: 4448.2216152605 },
  { id: 'kgf', name: 'Kilogram-force', plural: 'Kilograms-force', symbol: 'kgf', category: 'force', toBase: 9.80665 },
  { id: 'tf', name: 'Ton-force', plural: 'Tons-force', symbol: 'tf', category: 'force', toBase: 9806.65 },
];

export const forceSlugMap: Record<string, string> = {
  n: 'n', kn: 'kn', mn: 'mn', dyn: 'dyn', lbf: 'lbf', kip: 'kip', kgf: 'kgf', tf: 'tf',
};
