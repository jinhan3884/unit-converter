# Opencode Prompt — Unit Converter Website

Copy and paste the following (or adapt) when starting the project in Opencode.

---

## Project Prompt

You are building a high-performance English unit conversion website for passive income (AdSense).

### Tech Stack (mandatory)
- **Astro** (static site generation + Islands architecture)
- **SolidJS** (only for the interactive converter component)
- **Tailwind CSS**
- **TypeScript**
- Deployment target: Cloudflare Pages or Vercel (static)

### Core Requirements

1. **URL Structure**
   ```
   /{category}/{from-unit}-to-{to-unit}
   ```
   Examples: `/length/cm-to-inches`, `/pressure/kpa-to-psi`

2. **Page Types**
   - Individual conversion pages (programmatically generated)
   - Category hub pages
   - Homepage (search-focused)

3. **Converter Component (SolidJS Island)**
   - Live conversion as user types
   - Swap button
   - Clean, large, mobile-friendly inputs
   - High precision with smart display rounding

4. **Content Structure (every conversion page)**
   - H1
   - Converter (top)
   - Answer Block (short, complete, citable sentence — critical for AI Overview)
   - Quick Reference Table
   - Formula
   - How to Convert (steps)
   - Related Conversions (internal links)
   - FAQ (with FAQPage schema)

5. **SEO**
   - Programmatic generation of thousands of pages
   - Proper title/description patterns
   - JSON-LD: WebApplication + FAQPage + BreadcrumbList
   - Excellent Core Web Vitals

6. **Design**
   - Clean, professional utility tool
   - Primary color: blue (`#2563eb` or similar)
   - Converter is the hero on every page
   - Homepage search box is visually dominant

### Categories to implement
Length, Mass/Weight, Temperature, Volume, Area, Speed, Pressure/Stress, Force, Torque/Moment, Density/Unit Weight, Flow Rate, Energy, Power, Angle

(See SPEC.md for full unit lists)

### Implementation Priorities
1. Project scaffolding (Astro + SolidJS + Tailwind + TypeScript)
2. Central unit & conversion factor data model
3. SolidJS Converter island
4. Conversion page template + programmatic generation
5. Category hubs
6. Homepage with search
7. Schema + metadata
8. Internal linking
9. Basic pages (About, Privacy)

### Important Constraints
- Keep JavaScript minimal (only the converter island should hydrate)
- Use exact conversion factors (SI / BIPM where applicable)
- Temperature needs special offset handling
- No database or heavy CMS
- Mobile-first

### Reference Documents
- `SPEC.md` — full project specification
- `agents.md` — agent behavior and coding standards
- `DATA_MODEL.md` — recommended data structures
- `FOLDER_STRUCTURE.md` — suggested project layout

Start by scaffolding the Astro project with SolidJS integration and Tailwind, then implement the data model and Converter component.
