import type { CategoryId, Unit } from '@/types/units';
import { categories, categoryMap } from './categories';
import { lengthUnits, lengthSlugMap } from './units/length';
import { massUnits, massSlugMap } from './units/mass';
import { temperatureUnits, temperatureSlugMap } from './units/temperature';
import { volumeUnits, volumeSlugMap } from './units/volume';
import { areaUnits, areaSlugMap } from './units/area';
import { speedUnits, speedSlugMap } from './units/speed';
import { pressureUnits, pressureSlugMap } from './units/pressure';
import { forceUnits, forceSlugMap } from './units/force';
import { torqueUnits, torqueSlugMap } from './units/torque';
import { densityUnits, densitySlugMap } from './units/density';
import { flowUnits, flowSlugMap } from './units/flow';
import { energyUnits, energySlugMap } from './units/energy';
import { powerUnits, powerSlugMap } from './units/power';
import { angleUnits, angleSlugMap } from './units/angle';
import { applyUnitContent } from './contentLoader';

export * from './categories';

export interface UnitRegistry {
  units: Unit[];
  slugMap: Record<string, string>;
}

const registry: Record<CategoryId, UnitRegistry> = {
  length: { units: lengthUnits, slugMap: lengthSlugMap },
  mass: { units: massUnits, slugMap: massSlugMap },
  temperature: { units: temperatureUnits, slugMap: temperatureSlugMap },
  volume: { units: volumeUnits, slugMap: volumeSlugMap },
  area: { units: areaUnits, slugMap: areaSlugMap },
  speed: { units: speedUnits, slugMap: speedSlugMap },
  pressure: { units: pressureUnits, slugMap: pressureSlugMap },
  force: { units: forceUnits, slugMap: forceSlugMap },
  torque: { units: torqueUnits, slugMap: torqueSlugMap },
  density: { units: densityUnits, slugMap: densitySlugMap },
  flow: { units: flowUnits, slugMap: flowSlugMap },
  energy: { units: energyUnits, slugMap: energySlugMap },
  power: { units: powerUnits, slugMap: powerSlugMap },
  angle: { units: angleUnits, slugMap: angleSlugMap },
};

applyUnitContent(
  Object.fromEntries(
    (Object.keys(registry) as CategoryId[]).map((id) => [id, registry[id].units]),
  ),
);

export function getUnits(category: CategoryId): Unit[] {
  return registry[category].units;
}

export function getUnitMap(category: CategoryId): Record<string, Unit> {
  const map: Record<string, Unit> = {};
  for (const u of registry[category].units) map[u.id] = u;
  return map;
}

export function getUnit(category: CategoryId, unitId: string): Unit {
  const u = getUnitMap(category)[unitId];
  if (!u) throw new Error(`Unknown unit ${unitId} in category ${category}`);
  return u;
}

export function getUnitBySlug(category: CategoryId, slug: string): Unit | null {
  const { units, slugMap } = registry[category];
  const id = Object.keys(slugMap).find((k) => slugMap[k] === slug);
  if (id) {
    const u = units.find((x) => x.id === id);
    if (u) return u;
  }
  return units.find((x) => x.id === slug) ?? null;
}

export function unitIdToSlug(category: CategoryId, unitId: string): string {
  const { slugMap } = registry[category];
  return slugMap[unitId] ?? unitId;
}

export function getAllCategories() {
  return categories;
}

export { categoryMap };
