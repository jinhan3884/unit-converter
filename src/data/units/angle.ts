import type { Unit } from '@/types/units';

// Base unit: radian (rad).
export const angleUnits: Unit[] = [
  { id: 'deg', name: 'Degree', plural: 'Degrees', symbol: '°', category: 'angle', toBase: Math.PI / 180 },
  { id: 'rad', name: 'Radian', plural: 'Radians', symbol: 'rad', category: 'angle', toBase: 1 },
  { id: 'gon', name: 'Gon (Grad)', plural: 'Gons (Grads)', symbol: 'gon', category: 'angle', toBase: Math.PI / 200 },
  { id: 'arcmin', name: 'Arcminute', plural: 'Arcminutes', symbol: '′', category: 'angle', toBase: Math.PI / (180 * 60) },
  { id: 'arcsec', name: 'Arcsecond', plural: 'Arcseconds', symbol: '″', category: 'angle', toBase: Math.PI / (180 * 3600) },
];

export const angleSlugMap: Record<string, string> = {
  deg: 'degree', rad: 'radian', gon: 'gon', arcmin: 'arcmin', arcsec: 'arcsec',
};
