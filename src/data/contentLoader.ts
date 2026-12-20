import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import type { Category, CategoryContent, CategoryId, Unit, UnitContent } from '@/types/units';

const CONTENT_ROOT = path.resolve(process.cwd(), 'src/data/content');

const sourceSchema = z
  .object({
    title: z.string().min(1),
    url: z.url().optional(),
  })
  .strict();

const faqSchema = z
  .object({
    q: z.string().min(1),
    a: z.string().min(1),
  })
  .strict();

const unitContentSchema = z
  .object({
    definition: z.string().min(80, 'definition must be at least 80 characters').optional(),
    history: z.string().optional(),
    usage: z.string().optional(),
    sources: z.array(sourceSchema).optional(),
    reviewed: z.boolean().optional(),
  })
  .strict();

const categoryContentSchema = z
  .object({
    whatIs: z.string().optional(),
    siBase: z.string().optional(),
    systems: z.string().optional(),
    whereUsed: z.union([z.string(), z.array(z.string())]).optional(),
    mistakes: z.union([z.string(), z.array(z.string())]).optional(),
    faq: z.array(faqSchema).optional(),
    sources: z.array(sourceSchema).optional(),
    reviewed: z.boolean().optional(),
  })
  .strict();

const pairContentSchema = z
  .object({
    context: z.string().min(100, 'context must be at least 100 characters').optional(),
    example: z
      .object({
        scenario: z.string(),
        value: z.number(),
      })
      .strict()
      .optional(),
    shortcut: z.string().optional(),
    pitfall: z.string().optional(),
    tableValues: z.array(z.number()).optional(),
    faq: z.array(faqSchema).optional(),
    reviewed: z.boolean().optional(),
  })
  .strict();

const categoryContentFileSchema = z.record(z.string(), categoryContentSchema);
const unitContentFileSchema = z.record(z.string(), unitContentSchema);
const pairContentFileSchema = z.record(z.string(), pairContentSchema);

function readJson(file: string): unknown {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    throw new Error(`[content] failed to parse ${file}: ${(error as Error).message}`);
  }
}

function parseWith<T>(schema: z.ZodType<T>, value: unknown, label: string): T {
  const result = schema.safeParse(value);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`)
      .join('; ');
    throw new Error(`[content] ${label} failed validation: ${details}`);
  }
  return result.data;
}

export function applyCategoryContent(categories: Category[]): void {
  const file = path.join(CONTENT_ROOT, 'categories.json');
  if (!existsSync(file)) return;
  const data = parseWith(categoryContentFileSchema, readJson(file), 'categories.json');
  const categoryIds = new Set(categories.map((c) => c.id));
  for (const [categoryId, content] of Object.entries(data)) {
    if (!categoryIds.has(categoryId as CategoryId)) {
      throw new Error(`[content] categories.json: unknown categoryId "${categoryId}"`);
    }
    const category = categories.find((c) => c.id === categoryId)!;
    category.content = content as CategoryContent;
  }
}

export function applyUnitContent(unitsByCategory: Record<string, Unit[]>): void {
  const dir = path.join(CONTENT_ROOT, 'units');
  if (!existsSync(dir)) return;
  const categoryIds = new Set(Object.keys(unitsByCategory));
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    const categoryId = file.replace(/\.json$/, '');
    if (!categoryIds.has(categoryId)) {
      throw new Error(`[content] units/${file}: unknown categoryId "${categoryId}"`);
    }
    const data = parseWith(unitContentFileSchema, readJson(path.join(dir, file)), `units/${file}`);
    const units = unitsByCategory[categoryId];
    const unitMap = new Map(units.map((u) => [u.id, u]));
    for (const [unitId, content] of Object.entries(data)) {
      const unit = unitMap.get(unitId);
      if (!unit) {
        throw new Error(`[content] units/${file}: unknown unitId "${unitId}" in category "${categoryId}"`);
      }
      unit.content = content as UnitContent;
    }
  }
}

interface PairLike {
  category: string;
  from: string;
  to: string;
}

export function applyPairContent<T extends PairLike>(pairs: T[]): T[] {
  const dir = path.join(CONTENT_ROOT, 'pairs');
  if (!existsSync(dir)) return pairs;
  const categoryIds = new Set(pairs.map((p) => p.category));
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    const categoryId = file.replace(/\.json$/, '');
    if (!categoryIds.has(categoryId)) {
      throw new Error(`[content] pairs/${file}: unknown categoryId "${categoryId}"`);
    }
    const data = parseWith(pairContentFileSchema, readJson(path.join(dir, file)), `pairs/${file}`);
    for (const [key, content] of Object.entries(data)) {
      const parts = key.split('__');
      if (parts.length !== 2 || !parts[0] || !parts[1]) {
        throw new Error(`[content] pairs/${file}: invalid key "${key}" (expected <fromId>__<toId>)`);
      }
      const [fromId, toId] = parts;
      const pair = pairs.find(
        (p) => p.category === categoryId && p.from === fromId && p.to === toId,
      );
      if (!pair) {
        throw new Error(
          `[content] pairs/${file}: unknown pair "${key}" in category "${categoryId}"`,
        );
      }
      Object.assign(pair, content);
    }
  }
  return pairs;
}
