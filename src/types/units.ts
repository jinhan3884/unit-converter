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

export type CategoryDepth = 'high' | 'medium' | 'low';

export interface Category {
  id: CategoryId;
  name: string;
  slug: CategoryId;
  shortName: string;
  description: string;
  intro: string;
  baseUnitId: string;
  depth: CategoryDepth;
  /** Display order on homepage grid */
  order: number;
}

export interface Unit {
  id: string;
  name: string;
  plural: string;
  symbol: string;
  category: CategoryId;
  /** factor to convert TO the base unit: base = value * toBase */
  toBase?: number;
  /** offset before applying factor (used by temperature) */
  offset?: number;
  /** true when this category uses temperature-style logic */
  isTemperature?: boolean;
}

/** A precomputed from->to pair for page generation */
export interface PairSpec {
  category: CategoryId;
  from: string;
  to: string;
}

/** Generated conversion-route params */
export interface ConversionPageParams {
  category: CategoryId;
  categorySlug: string;
  from: string;
  to: string;
  /** slug used in [pair] dynamic route */
  pairSlug: string;
  pairPath: string;
}

/** FAQ entry (also used for JSON-LD FAQPage) */
export interface FAQItem {
  q: string;
  a: string;
}
