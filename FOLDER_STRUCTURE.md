# Recommended Folder Structure

```
unit-converter/
├── public/
│   ├── favicon.svg
│   └── robots.txt
├── src/
│   ├── components/
│   │   ├── Converter.tsx          # SolidJS island
│   │   ├── SearchBox.tsx          # Homepage search (SolidJS)
│   │   ├── RelatedConversions.astro
│   │   ├── FAQ.astro
│   │   ├── QuickTable.astro
│   │   └── ui/                    # small reusable pieces
│   ├── data/
│   │   ├── categories.ts
│   │   ├── units/
│   │   │   ├── length.ts
│   │   │   ├── mass.ts
│   │   │   ├── temperature.ts
│   │   │   ├── volume.ts
│   │   │   ├── area.ts
│   │   │   ├── speed.ts
│   │   │   ├── pressure.ts
│   │   │   ├── force.ts
│   │   │   ├── torque.ts
│   │   │   ├── density.ts
│   │   │   ├── flow.ts
│   │   │   ├── energy.ts
│   │   │   ├── power.ts
│   │   │   └── angle.ts
│   │   └── index.ts
│   ├── layouts/
│   │   ├── BaseLayout.astro
│   │   └── ConversionLayout.astro
│   ├── lib/
│   │   ├── convert.ts
│   │   ├── format.ts
│   │   └── schema.ts              # JSON-LD helpers
│   ├── pages/
│   │   ├── index.astro            # Homepage
│   │   ├── about.astro
│   │   ├── privacy.astro
│   │   ├── [category]/
│   │   │   ├── index.astro        # Category hub
│   │   │   └── [pair].astro       # /length/cm-to-inches
│   │   └── 404.astro
│   ├── styles/
│   │   └── global.css
│   └── env.d.ts
├── astro.config.mjs
├── tailwind.config.mjs
├── tsconfig.json
├── package.json
├── SPEC.md                        # (copied from handoff)
├── agents.md
└── README.md
```

## Key Points

- `[pair].astro` uses `getStaticPaths()` to generate all conversion pages
- Converter and SearchBox are the only SolidJS islands
- All content rendering stays in Astro for maximum static output
- Data is co-located and easy to extend when adding new units
