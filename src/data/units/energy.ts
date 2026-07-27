import type { Unit } from '@/types/units';

// Base unit: joule (J).
// thermochemical calorie = 4.184 J exactly.
export const energyUnits: Unit[] = [
  { id: 'j', name: 'Joule', plural: 'Joules', symbol: 'J', category: 'energy', toBase: 1 },
  { id: 'kj', name: 'Kilojoule', plural: 'Kilojoules', symbol: 'kJ', category: 'energy', toBase: 1000 },
  { id: 'mj', name: 'Megajoule', plural: 'Megajoules', symbol: 'MJ', category: 'energy', toBase: 1e6 },
  { id: 'gj', name: 'Gigajoule', plural: 'Gigajoules', symbol: 'GJ', category: 'energy', toBase: 1e9 },
  { id: 'cal', name: 'Calorie (thermochemical)', plural: 'Calories (thermochemical)', symbol: 'cal', category: 'energy', toBase: 4.184 },
  { id: 'kcal', name: 'Kilocalorie', plural: 'Kilocalories', symbol: 'kcal', category: 'energy', toBase: 4184 },
  { id: 'wh', name: 'Watt-hour', plural: 'Watt-hours', symbol: 'Wh', category: 'energy', toBase: 3600 },
  { id: 'kwh', name: 'Kilowatt-hour', plural: 'Kilowatt-hours', symbol: 'kWh', category: 'energy', toBase: 3.6e6 },
  { id: 'mwh', name: 'Megawatt-hour', plural: 'Megawatt-hours', symbol: 'MWh', category: 'energy', toBase: 3.6e9 },
  { id: 'btu', name: 'British Thermal Unit (IT)', plural: 'British Thermal Units (IT)', symbol: 'BTU', category: 'energy', toBase: 1055.05585262 },
  { id: 'therm', name: 'Therm (US)', plural: 'Therms (US)', symbol: 'therm', category: 'energy', toBase: 105.4804e6 },
  { id: 'ev', name: 'Electronvolt', plural: 'Electronvolts', symbol: 'eV', category: 'energy', toBase: 1.602176634e-19 },
];

export const energySlugMap: Record<string, string> = {
  j: 'j', kj: 'kj', mj: 'mj', gj: 'gj', cal: 'cal', kcal: 'kcal',
  wh: 'wh', kwh: 'kwh', mwh: 'mwh', btu: 'btu', therm: 'therm', ev: 'ev',
};
