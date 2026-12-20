import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const pages = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/pages' }),
  schema: z
    .object({
      title: z.string(),
      description: z.string(),
      updated: z.coerce.date(),
      reviewed: z.boolean().default(false),
    })
    .strict(),
});

const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    title: z.string(),
    description: z.string().default(''),
    author: z.string().default('QConvert Editorial Team'),
    datePublished: z.coerce.date().default(new Date('2026-12-20')),
    dateModified: z.coerce.date().optional(),
    categories: z.array(z.string()).default([]),
    relatedUnits: z.array(z.string()).default([]),
    relatedPairs: z.array(z.string()).default([]),
    draft: z.boolean().default(true),
  }),
});

export const collections = { guides, pages };
