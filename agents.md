# agents.md — Coding Standards & Agent Behavior

This file guides AI coding agents (Opencode, Aider, Cursor, etc.) working on the Unit Converter project.

## Project Context

- Static-first Astro site
- SolidJS used **only** for interactive converter islands
- Goal: maximum performance + strong SEO
- Passive income / AdSense oriented

## Coding Principles

1. **Performance first**
   - Prefer static HTML
   - Hydrate only what is necessary (converter)
   - Avoid large client-side bundles

2. **Type safety**
   - Use TypeScript strictly
   - Define clear interfaces for units, categories, and conversion pairs

3. **DRY data**
   - Single source of truth for units and conversion factors
   - Never hard-code factors in multiple places

4. **SEO awareness**
   - Every conversion page must have a strong Answer Block
   - Internal links are mandatory
   - Schema must be present

5. **Simplicity**
   - No over-engineering
   - No unnecessary libraries
   - Prefer plain functions over complex abstractions

## File & Naming Conventions

- Use kebab-case for URLs and most filenames
- Components: PascalCase
- Utilities: camelCase
- Types/Interfaces: PascalCase

## SolidJS Island Rules

- The converter must be a self-contained island
- Pass initial `fromUnit`, `toUnit`, and category as props
- Keep the island as small as possible
- Do not pull large dependencies into the island

## Conversion Logic Rules

- Store factors relative to a base SI unit where possible
- Temperature is special (use proper formulas, not simple factors)
- Display: show enough precision but avoid ugly long decimals (smart rounding)
- Support very large and very small numbers gracefully

## Content Rules

- Answer Block must be a complete, quotable sentence
- FAQ questions should target real user queries
- Related links must include the reverse conversion

## What NOT to do

- Do not add user accounts, auth, or databases in v1
- Do not use React or other heavy UI libraries
- Do not put the entire page logic into the client
- Do not ignore mobile layout
- Do not place ads above or covering the converter

## When adding a new category

1. Add units + factors to the central data file
2. Generate the conversion pairs
3. Ensure the template works
4. Add the category to the homepage grid and navigation
5. Create the category hub page

## Testing Expectations

- Converter produces correct results for common cases
- Swap works correctly
- Pages render without layout shift
- Lighthouse / Core Web Vitals should be excellent
