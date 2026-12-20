import type { Category, CategoryId } from '@/types/units';
import { applyCategoryContent } from './contentLoader';

export const categories: Category[] = [
  {
    id: 'length',
    slug: 'length',
    name: 'Length',
    shortName: 'Length',
    description: 'Convert length and distance units including meters, feet, inches, miles, and kilometers.',
    intro:
      'Convert length and distance units between metric and imperial systems — meters, kilometers, feet, inches, miles, nautical miles, and more.',
    baseUnitId: 'm',
    depth: 'high',
    order: 1,
  },
  {
    id: 'mass',
    slug: 'mass',
    name: 'Mass / Weight',
    shortName: 'Mass',
    description: 'Convert mass and weight units including kilograms, pounds, ounces, grams, and tonnes.',
    intro:
      'Convert mass and weight units between metric and imperial systems — kilograms, grams, pounds, ounces, tonnes, carats, and more.',
    baseUnitId: 'kg',
    depth: 'high',
    order: 2,
  },
  {
    id: 'temperature',
    slug: 'temperature',
    name: 'Temperature',
    shortName: 'Temperature',
    description: 'Convert temperature units: Celsius, Fahrenheit, Kelvin, and Rankine.',
    intro:
      'Convert temperature between Celsius, Fahrenheit, Kelvin, and Rankine with exact offset-based formulas.',
    baseUnitId: 'celsius',
    depth: 'high',
    order: 3,
  },
  {
    id: 'volume',
    slug: 'volume',
    name: 'Volume',
    shortName: 'Volume',
    description: 'Convert volume units including liters, gallons, milliliters, cups, cubic meters, and pints.',
    intro:
      'Convert volume units between metric, US, UK imperial, and cubic measurements — liters, gallons, cups, pints, milliliters, and more.',
    baseUnitId: 'm3',
    depth: 'high',
    order: 4,
  },
  {
    id: 'area',
    slug: 'area',
    name: 'Area',
    shortName: 'Area',
    description: 'Convert area units including square meters, acres, hectares, square feet, and square miles.',
    intro:
      'Convert area units between metric and imperial — square meters, hectares, acres, square feet, square miles, and more.',
    baseUnitId: 'm2',
    depth: 'medium',
    order: 5,
  },
  {
    id: 'speed',
    slug: 'speed',
    name: 'Speed',
    shortName: 'Speed',
    description: 'Convert speed units including m/s, km/h, mph, knots, and ft/s.',
    intro:
      'Convert speed and velocity units — meters per second, kilometers per hour, miles per hour, knots, and feet per second.',
    baseUnitId: 'mps',
    depth: 'medium',
    order: 6,
  },
  {
    id: 'pressure',
    slug: 'pressure',
    name: 'Pressure / Stress',
    shortName: 'Pressure',
    description: 'Convert pressure and stress units: Pa, kPa, bar, psi, atm, mmHg, and engineering units.',
    intro:
      'Convert pressure and stress units — pascals, kPa, MPa, bar, psi, atmospheres, mmHg, kgf/cm² and engineering stress units.',
    baseUnitId: 'pa',
    depth: 'medium',
    order: 7,
  },
  {
    id: 'force',
    slug: 'force',
    name: 'Force',
    shortName: 'Force',
    description: 'Convert force units: newtons, kilonewtons, dynes, pound-force, kip, kgf, and ton-force.',
    intro:
      'Convert force units — newtons, kilonewtons, meganewtons, dyne, pound-force, kip, kilogram-force, and ton-force.',
    baseUnitId: 'n',
    depth: 'low',
    order: 8,
  },
  {
    id: 'torque',
    slug: 'torque',
    name: 'Torque / Moment',
    shortName: 'Torque',
    description: 'Convert torque units: N·m, kN·m, lbf·ft, lbf·in, kgf·m, kgf·cm, and tf·m.',
    intro:
      'Convert torque and moment units — newton-meters, kilonewton-meters, pound-foot, pound-inch, kilogram-force-meter, and ton-force-meter.',
    baseUnitId: 'nm',
    depth: 'low',
    order: 9,
  },
  {
    id: 'density',
    slug: 'density',
    name: 'Density / Unit Weight',
    shortName: 'Density',
    description: 'Convert density and unit weight units: kg/m³, g/cm³, lb/ft³, pcf, kN/m³, tf/m³.',
    intro:
      'Convert density and unit weight units — kg/m³, g/cm³, lb/ft³, lb/in³, pcf, kN/m³, and ton-force per cubic meter.',
    baseUnitId: 'kgm3',
    depth: 'low',
    order: 10,
  },
  {
    id: 'flow',
    slug: 'flow',
    name: 'Flow Rate',
    shortName: 'Flow Rate',
    description: 'Convert flow rate units: m³/s, m³/h, L/s, L/min, L/h, ft³/min (cfm), gal/min (gpm), gal/h.',
    intro:
      'Convert volumetric flow rate units — cubic meters per second, liters per minute, cubic feet per minute (cfm), gallons per minute (gpm), and more.',
    baseUnitId: 'm3s',
    depth: 'low',
    order: 11,
  },
  {
    id: 'energy',
    slug: 'energy',
    name: 'Energy',
    shortName: 'Energy',
    description: 'Convert energy units: J, kJ, MJ, cal, kcal, Wh, kWh, BTU, therm, and eV.',
    intro:
      'Convert energy units — joules, kilojoules, calories, kilocalories, watt-hours, kilowatt-hours, BTU, therm, and electronvolts.',
    baseUnitId: 'j',
    depth: 'low',
    order: 12,
  },
  {
    id: 'power',
    slug: 'power',
    name: 'Power',
    shortName: 'Power',
    description: 'Convert power units: W, kW, MW, hp, BTU/h, and ft·lbf/s.',
    intro:
      'Convert power units — watts, kilowatts, megawatts, horsepower (metric, mechanical, electric), BTU per hour, and foot-pound-force per second.',
    baseUnitId: 'w',
    depth: 'low',
    order: 13,
  },
  {
    id: 'angle',
    slug: 'angle',
    name: 'Angle',
    shortName: 'Angle',
    description: 'Convert angle units: degree, radian, gon (grad), arcminute, and arcsecond.',
    intro:
      'Convert angle units — degrees, radians, gon (gradian), arcminutes, and arcseconds.',
    baseUnitId: 'rad',
    depth: 'low',
    order: 14,
  },
];

applyCategoryContent(categories);

export const categoryMap: Record<CategoryId, Category> = Object.fromEntries(
  categories.map((c) => [c.id, c]),
) as Record<CategoryId, Category>;

export const categorySlugs: string[] = categories.map((c) => c.slug);

export function getCategory(id: CategoryId): Category {
  const c = categoryMap[id];
  if (!c) throw new Error(`Unknown category: ${id}`);
  return c;
}
