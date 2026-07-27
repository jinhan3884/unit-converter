# Data Model Recommendation

## Core Types

```ts
// types/units.ts

export type CategoryId =
  | 'length'
  | 'mass'
  | 'temperature'
  | 'volume'
  | 'area'
  | 'speed'
  | 'pressure'
  | 'force'
  | 'torque'
  | 'density'
  | 'flow'
  | 'energy'
  | 'power'
  | 'angle';

export interface Unit {
  id: string;          // e.g. "cm", "inches", "kpa"
  name: string;        // e.g. "Centimeter", "Inch"
  symbol: string;      // e.g. "cm", "in"
  category: CategoryId;
  // For most categories: factor to convert TO the base unit
  // Temperature is handled separately
  toBase?: number;
}

export interface Category {
  id: CategoryId;
  name: string;        // "Length", "Pressure / Stress"
  slug: string;        // "length", "pressure"
  description: string;
  baseUnitId: string;  // e.g. "m" for length
}

export interface ConversionPair {
  category: CategoryId;
  from: string;        // unit id
  to: string;          // unit id
  // Precomputed or calculated on the fly
}
```

## Conversion Approach

### Linear units (most categories)
Store `toBase` factor (how many base units = 1 of this unit).

```ts
// value_in_base = input * from.toBase
// result = value_in_base / to.toBase
```

### Temperature (special case)
Use dedicated functions:

```ts
function celsiusToFahrenheit(c: number): number {
  return c * 9/5 + 32;
}
// ... and reverse + Kelvin + Rankine
```

### Suggested Base Units
- Length → meter (m)
- Mass → kilogram (kg)
- Volume → cubic meter (m³) or liter (decide and stay consistent)
- Area → square meter (m²)
- Speed → m/s
- Pressure → pascal (Pa)
- Force → newton (N)
- Torque → N·m
- Energy → joule (J)
- Power → watt (W)
- Angle → radian

## File Organization Suggestion

```
src/
  data/
    categories.ts
    units/
      length.ts
      mass.ts
      temperature.ts
      ...
    index.ts          // re-exports everything
  lib/
    convert.ts        // pure conversion functions
    format.ts         // smart number formatting
  components/
    Converter.tsx     // SolidJS island
```

## Generating Pages

In Astro, use `getStaticPaths()` to generate all valid `from-to` combinations within each category.

Only generate pairs that make sense (same category).  
Optionally limit extremely obscure pairs if the total count becomes excessive, but prefer being comprehensive.
