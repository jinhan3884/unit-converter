# Unit Converter — Handoff Package for Opencode

## Deploy (local direct upload)

1. First time only: `npx wrangler login`
2. Dry-run gate: `npm run deploy:check`
3. Deploy to production: `npm run deploy`


This folder contains everything needed to hand the project to an AI coding agent (Opencode, etc.).

## Files

| File | Purpose |
|------|---------|
| `SPEC.md` | Full project specification (source of truth) |
| `OPENCODE_PROMPT.md` | Ready-to-use prompt for starting the agent |
| `agents.md` | Coding standards and agent behavior rules |
| `DATA_MODEL.md` | Recommended TypeScript data structures |
| `FOLDER_STRUCTURE.md` | Suggested project layout |
| `README.md` | This file |

## How to Use with Opencode

1. Create a new project / repository
2. Copy the contents of this handoff folder into the repo (or keep them as reference)
3. Start Opencode with the prompt from `OPENCODE_PROMPT.md`
4. Point the agent at `SPEC.md` and `agents.md` as the governing documents

## Confirmed Decisions (Summary)

- **Stack:** Astro + SolidJS (islands) + Tailwind CSS + TypeScript
- **URL:** `/{category}/{from}-to-{to}`
- **Content:** Answer-first + FAQ + Related links on every conversion page
- **Units:** Collectively exhaustive practical + engineering units
- **Homepage:** Search box is the dominant element
- **Goal:** Passive income via AdSense, strong SEO, excellent performance

## Next Actions for the Agent

1. Scaffold Astro project with SolidJS + Tailwind
2. Implement unit data model
3. Build Converter SolidJS component
4. Create conversion page template + static path generation
5. Build category hubs and homepage
6. Add schema and metadata
7. Polish mobile experience and Core Web Vitals

---

Last updated: 2026-07-26
