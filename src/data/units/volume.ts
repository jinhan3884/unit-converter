import type { Unit } from '@/types/units';

// Base unit: cubic meter (m³). 1 L = 1e-3 m³.
export const volumeUnits: Unit[] = [
  { id: 'ml', name: 'Milliliter', plural: 'Milliliters', symbol: 'mL', category: 'volume', toBase: 1e-6 },
  { id: 'cl', name: 'Centiliter', plural: 'Centiliters', symbol: 'cL', category: 'volume', toBase: 1e-5 },
  { id: 'dl', name: 'Deciliter', plural: 'Deciliters', symbol: 'dL', category: 'volume', toBase: 1e-4 },
  { id: 'l', name: 'Liter', plural: 'Liters', symbol: 'L', category: 'volume', toBase: 1e-3 },
  { id: 'cm3', name: 'Cubic Centimeter', plural: 'Cubic Centimeters', symbol: 'cm³', category: 'volume', toBase: 1e-6 },
  { id: 'm3', name: 'Cubic Meter', plural: 'Cubic Meters', symbol: 'm³', category: 'volume', toBase: 1 },
  // US customary
  { id: 'tsp-us', name: 'Teaspoon (US)', plural: 'Teaspoons (US)', symbol: 'tsp', category: 'volume', toBase: 4.92892159375e-6 },
  { id: 'tbsp-us', name: 'Tablespoon (US)', plural: 'Tablespoons (US)', symbol: 'tbsp', category: 'volume', toBase: 14.78676478125e-6 },
  { id: 'floz-us', name: 'Fluid Ounce (US)', plural: 'Fluid Ounces (US)', symbol: 'fl oz', category: 'volume', toBase: 29.5735295625e-6 },
  { id: 'cup-us', name: 'Cup (US)', plural: 'Cups (US)', symbol: 'cup', category: 'volume', toBase: 236.5882365e-6 },
  { id: 'pt-us', name: 'Pint (US)', plural: 'Pints (US)', symbol: 'pt', category: 'volume', toBase: 473.176473e-6 },
  { id: 'qt-us', name: 'Quart (US)', plural: 'Quarts (US)', symbol: 'qt', category: 'volume', toBase: 946.352946e-6 },
  { id: 'gal-us', name: 'Gallon (US)', plural: 'Gallons (US)', symbol: 'gal', category: 'volume', toBase: 3.785411784e-3 },
  // UK imperial
  { id: 'floz-uk', name: 'Fluid Ounce (UK)', plural: 'Fluid Ounces (UK)', symbol: 'fl oz (UK)', category: 'volume', toBase: 28.4130625e-6 },
  { id: 'pt-uk', name: 'Pint (UK)', plural: 'Pints (UK)', symbol: 'pt (UK)', category: 'volume', toBase: 568.26125e-6 },
  { id: 'qt-uk', name: 'Quart (UK)', plural: 'Quarts (UK)', symbol: 'qt (UK)', category: 'volume', toBase: 1.1365225e-3 },
  { id: 'gal-uk', name: 'Gallon (UK)', plural: 'Gallons (UK)', symbol: 'gal (UK)', category: 'volume', toBase: 4.54609e-3 },
  // other
  { id: 'in3', name: 'Cubic Inch', plural: 'Cubic Inches', symbol: 'in³', category: 'volume', toBase: 16.387064e-6 },
  { id: 'ft3', name: 'Cubic Foot', plural: 'Cubic Feet', symbol: 'ft³', category: 'volume', toBase: 0.028316846592 },
  { id: 'yd3', name: 'Cubic Yard', plural: 'Cubic Yards', symbol: 'yd³', category: 'volume', toBase: 0.764554857984 },
];

export const volumeSlugMap: Record<string, string> = {
  ml: 'ml',
  cl: 'cl',
  dl: 'dl',
  l: 'l',
  cm3: 'cm3',
  m3: 'm3',
  'tsp-us': 'tsp',
  'tbsp-us': 'tbsp',
  'floz-us': 'floz',
  'cup-us': 'cup',
  'pt-us': 'pt-us',
  'qt-us': 'qt-us',
  'gal-us': 'gal-us',
  'floz-uk': 'floz-uk',
  'pt-uk': 'pt-uk',
  'qt-uk': 'qt-uk',
  'gal-uk': 'gal-uk',
  in3: 'in3',
  ft3: 'ft3',
  yd3: 'yd3',
};
