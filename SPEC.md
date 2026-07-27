# Unit Converter Website — Project Specification

## 1. Project Overview

**Name:** Unit Converter (final name TBD)  
**Goal:** Passive income site via Google AdSense  
**Language:** English only  
**Scope:** Comprehensive unit conversion (everyday + engineering units)  
**Core Strategy:** Programmatic SEO + Answer-first content structure (AI Overview resilient)

### Key Principles
- Collectively exhaustive units within each category (practical units only)
- Content depth scales with search volume
- Ultra-fast performance (Core Web Vitals priority)
- Clean, professional, no-nonsense utility tool feel
- Minimal JavaScript (Astro static + SolidJS islands)

---

## 2. Tech Stack (Confirmed)

| Layer | Choice | Notes |
|-------|--------|-------|
| Framework | **Astro** | Static generation + Islands |
| Interactivity | **SolidJS** | Calculator component only |
| Styling | **Tailwind CSS** | Utility-first |
| Language | TypeScript | Strict mode preferred |
| Data | TS constants / JSON | Unit definitions + conversion factors |
| Deployment | Cloudflare Pages or Vercel | Static hosting |
| Schema | Manual JSON-LD | FAQPage, WebApplication, BreadcrumbList |

**Architecture pattern:**
- Astro generates all pages statically
- Only the converter widget is a SolidJS island
- Shared conversion logic in pure TypeScript utilities

---

## 3. URL Structure

```
/{category}/{from-unit}-to-{to-unit}
```

Examples:
- `/length/cm-to-inches`
- `/pressure/kpa-to-psi`
- `/torque/nm-to-lbf-ft`
- `/temperature/celsius-to-fahrenheit`

Category hubs:
- `/length`
- `/mass`
- `/pressure`
- etc.

Rules:
- All lowercase
- Hyphen-separated
- Use common abbreviations (cm, inches, kpa, psi, nm, lbf-ft)
- Both directions get their own page (`cm-to-inches` and `inches-to-cm`)

---

## 4. Categories & Units

### 4.1 Length
- Metric: mm, cm, dm, m, km
- Imperial: in, ft, yd, mi
- Other: nmi, mil (thou)

### 4.2 Mass / Weight
- Metric: µg, mg, g, kg, t (tonne)
- Imperial: oz, lb, st, ton (US short), ton (UK long)
- Other: ct (carat)

### 4.3 Temperature
- °C, °F, K, °R

### 4.4 Volume
- Metric: ml, cl, dl, L, cm³, m³
- US: tsp, tbsp, fl oz, cup, pt, qt, gal
- UK: fl oz, pt, qt, gal
- Other: in³, ft³, yd³

### 4.5 Area
- Metric: mm², cm², m², km², ha
- Imperial: in², ft², yd², ac, mi²

### 4.6 Speed
- m/s, km/h, km/s, ft/s, mph, kn

### 4.7 Pressure / Stress
- SI: Pa, hPa, kPa, MPa, GPa, bar, mbar
- Other: atm, torr, mmHg, inHg
- Imperial: psi, psf, ksi
- Engineering: kgf/cm², kgf/m², tsf, t/m², tf/m²

### 4.8 Force
- N, kN, MN, dyn, lbf, kip, kgf, tf

### 4.9 Torque / Moment
- N·m, kN·m, MN·m, lbf·ft, lbf·in, kgf·m, kgf·cm, tf·m

### 4.10 Density / Unit Weight
- kg/m³, g/cm³, g/ml, t/m³, lb/ft³, lb/in³, pcf, kN/m³, tf/m³

### 4.11 Flow Rate
- m³/s, m³/h, L/s, L/min, L/h, ft³/s, ft³/min (cfm), gal/min (gpm), gal/h

### 4.12 Energy
- J, kJ, MJ, GJ, cal, kcal, Wh, kWh, MWh, BTU, therm, eV

### 4.13 Power
- W, kW, MW, GW, hp (metric/mechanical/electric), BTU/h, ft·lbf/s

### 4.14 Angle
- degree (°), radian, gon, arcmin, arcsec

---

## 5. Page Templates

### 5.1 Individual Conversion Page

**Required section order:**

1. **H1** — `{From Unit} to {To Unit} Converter`
2. **Interactive Converter** (SolidJS island, top of page)
   - Input field + live result
   - Swap button
   - Mobile-optimized
3. **Answer Block** (critical for AI Overview)
   - Short, complete sentence
   - Example: `1 centimeter = 0.393701 inches. To convert cm to inches, multiply by 0.393701.`
4. **Quick Reference Table** — 10–20 common values
5. **Conversion Formula** + brief explanation
6. **How to Convert** — 3–4 clear steps
7. **Related Conversions** — 8–12 internal links
8. **FAQ** — 2–5 questions (with FAQPage schema)

**Content depth by search volume:**
- High (Length, Mass, Temperature, Volume): Full template + richer explanations + more FAQs
- Medium (Area, Speed, Pressure): Standard template
- Lower (Torque, Flow, Density, etc.): Converter + Answer + Formula + Table + 2 FAQs

### 5.2 Category Hub Page (`/{category}`)

- H1: `{Category} Converter`
- Short intro
- Popular conversions grid
- Full list of units in category
- Links to related categories

### 5.3 Homepage

1. Header (logo + minimal nav)
2. **Hero** (search-focused)
   - Large title: “Free Unit Converter”
   - One-line description
   - **Prominent search box** (primary focus)
   - Placeholder examples: “Try cm to inches, kg to lbs, kpa to psi…”
3. Popular Conversions (8–12 high-volume links)
4. All Categories grid
5. Short value props (Fast · Accurate · Engineering units)
6. Footer

---

## 6. SEO & Metadata Rules

### Title tags
- Conversion page: `{from} to {to} | Convert {From Unit} to {To Unit}`
- Category: `{Category} Converter | Convert {Category} Units`
- Home: `Free Unit Converter | Length, Weight, Temperature, Pressure & More`

### Meta Description
- Include the key conversion factor
- Mention “free online converter”

### Schema (JSON-LD)
- `WebApplication` on conversion pages
- `FAQPage` on pages with FAQ
- `BreadcrumbList` site-wide
- Optional: `HowTo` for the “How to Convert” section

### Other
- Canonical URLs on every page
- `lang="en"`
- Basic Open Graph tags

---

## 7. Internal Linking Rules

- Every conversion page must have a **Related Conversions** section
- Always link the reverse direction
- Link back to the category hub
- Homepage links to popular conversions + category hubs
- Anchor text should be natural and keyword-containing
- Avoid excessive links (keep Related to ~8–12)

---

## 8. Design / UI Direction

**Tone:** Clean, fast, reliable, professional, no-nonsense utility

**Colors:**
- Primary: Trustworthy blue (e.g. `#2563eb`)
- Background: White + very light gray
- Text: Dark gray / near-black
- Accent: Used sparingly on results

**Typography:**
- Clean sans-serif (Inter / Geist / system stack)
- Results numbers slightly larger and bolder

**Layout principles:**
- Converter always at the top, large touch targets
- Mobile-first
- Generous whitespace
- Tables easy to scan
- Ads must not obstruct the converter or primary content

**Homepage search box:**
- Visually dominant
- Clear placeholder with examples
- Instant suggestions recommended

---

## 9. Data & Conversion Logic

- Store all units and factors in a central TypeScript module
- Use exact SI / internationally defined factors where possible
- Temperature requires special handling (offset formulas)
- Support high precision (display smart rounding)
- Swap functionality must work bidirectionally

---

## 10. Non-Functional Requirements

- Excellent Core Web Vitals
- Works well on mobile
- Accessible (labels, keyboard, contrast)
- Privacy Policy + About pages required
- Ready for AdSense (clean structure, no aggressive overlays)

---

## 11. Out of Scope (for v1)

- User accounts
- Saved conversions / history
- Currency conversion
- Heavy CMS or database
- Multi-language
- Native mobile apps

---

## 12. Success Metrics (later)

- Organic traffic growth
- Rankings for head terms (cm to inches, kg to lbs, etc.)
- AdSense RPM / revenue
- Core Web Vitals scores
