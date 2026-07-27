import type { Unit } from '@/types/units';

// Base unit: watt (W).
// metric horsepower (PS) = 735.49875 W
// mechanical (imperial) hp = 745.6998715822702 W
// electric hp = 746 W
export const powerUnits: Unit[] = [
  { id: 'w', name: 'Watt', plural: 'Watts', symbol: 'W', category: 'power', toBase: 1 },
  { id: 'kw', name: 'Kilowatt', plural: 'Kilowatts', symbol: 'kW', category: 'power', toBase: 1000 },
  { id: 'mw', name: 'Megawatt', plural: 'Megawatts', symbol: 'MW', category: 'power', toBase: 1e6 },
  { id: 'gw', name: 'Gigawatt', plural: 'Gigawatts', symbol: 'GW', category: 'power', toBase: 1e9 },
  { id: 'hp-mech', name: 'Mechanical Horsepower', plural: 'Mechanical Horsepower', symbol: 'hp', category: 'power', toBase: 745.6998715822702 },
  { id: 'hp-metric', name: 'Metric Horsepower', plural: 'Metric Horsepower', symbol: 'hp (metric)', category: 'power', toBase: 735.49875 },
  { id: 'hp-electric', name: 'Electric Horsepower', plural: 'Electric Horsepower', symbol: 'hp (electric)', category: 'power', toBase: 746 },
  { id: 'btuh', name: 'BTU per Hour', plural: 'BTU per Hour', symbol: 'BTU/h', category: 'power', toBase: 1055.05585262 / 3600 },
  { id: 'ftlbfs', name: 'Foot-pound-force per Second', plural: 'Foot-pounds-force per Second', symbol: 'ft·lbf/s', category: 'power', toBase: 1.3558179483314004 },
];

export const powerSlugMap: Record<string, string> = {
  w: 'w', kw: 'kw', mw: 'mw', gw: 'gw',
  'hp-mech': 'hp', 'hp-metric': 'hp-metric', 'hp-electric': 'hp-electric',
  btuh: 'btuh', ftlbfs: 'ft-lbf-s',
};
