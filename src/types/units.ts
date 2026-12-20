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

export interface ContentSource {
  title: string;
  url?: string;
}

export interface CategoryContent {
  whatIs?: string;
  siBase?: string;
  systems?: string;
  whereUsed?: string[] | string;
  mistakes?: string[] | string;
  faq?: FAQItem[];
  sources?: ContentSource[];
  reviewed?: boolean;
}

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
  /** Editorial content slots (filled and reviewed by the operator) */
  content?: CategoryContent;
}

export interface UnitContent {
  /** Exact definition of the unit */
  definition?: string;
  /** History/origin, 2-4 sentences */
  history?: string;
  /** Typical usage */
  usage?: string;
  sources?: ContentSource[];
  /** True only after operator review */
  reviewed?: boolean;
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
  /** Editorial content slots (filled and reviewed by the operator) */
  content?: UnitContent;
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
