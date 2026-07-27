import type { Unit } from '@/types/units';

// Base unit: celsius (°C). Temperature uses special conversions via convert.ts.
// isTemperature marks the category for offset handling.
export const temperatureUnits: Unit[] = [
  { id: 'celsius', name: 'Celsius', plural: 'Celsius', symbol: '°C', category: 'temperature', isTemperature: true, toBase: 1, offset: 0 },
  { id: 'fahrenheit', name: 'Fahrenheit', plural: 'Fahrenheit', symbol: '°F', category: 'temperature', isTemperature: true, toBase: 1, offset: 0 },
  { id: 'kelvin', name: 'Kelvin', plural: 'Kelvin', symbol: 'K', category: 'temperature', isTemperature: true, toBase: 1, offset: 0 },
  { id: 'rankine', name: 'Rankine', plural: 'Rankine', symbol: '°R', category: 'temperature', isTemperature: true, toBase: 1, offset: 0 },
];

export const temperatureSlugMap: Record<string, string> = {
  celsius: 'celsius',
  fahrenheit: 'fahrenheit',
  kelvin: 'kelvin',
  rankine: 'rankine',
};
