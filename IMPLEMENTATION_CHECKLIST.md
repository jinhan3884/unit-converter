# Implementation Checklist

Use this as a progressive task list for Opencode.

## Phase 1 — Foundation
- [ ] Scaffold Astro project
- [ ] Add SolidJS integration
- [ ] Add Tailwind CSS
- [ ] Configure TypeScript (strict)
- [ ] Set up basic BaseLayout
- [ ] Add global styles and color tokens

## Phase 2 — Data Layer
- [ ] Define Category and Unit types
- [ ] Create categories.ts
- [ ] Implement all unit files with accurate factors
- [ ] Write pure convert() utility
- [ ] Write smart number formatter
- [ ] Handle temperature as special case

## Phase 3 — Converter Island
- [ ] Build SolidJS Converter component
- [ ] Support controlled from/to units via props
- [ ] Live conversion on input
- [ ] Swap button
- [ ] Mobile-friendly layout
- [ ] Accessible labels

## Phase 4 — Conversion Pages
- [ ] Create ConversionLayout
- [ ] Implement [category]/[pair].astro with getStaticPaths
- [ ] Answer Block
- [ ] Quick Reference Table
- [ ] Formula section
- [ ] How to Convert steps
- [ ] Related Conversions
- [ ] FAQ section
- [ ] JSON-LD (WebApplication + FAQPage + Breadcrumb)

## Phase 5 — Category & Home
- [ ] Category hub pages
- [ ] Homepage with dominant search box
- [ ] Popular conversions section
- [ ] Categories grid
- [ ] Basic navigation + footer

## Phase 6 — Polish
- [ ] About page
- [ ] Privacy Policy page
- [ ] 404 page
- [ ] robots.txt + sitemap
- [ ] Open Graph tags
- [ ] Final mobile QA
- [ ] Lighthouse / Core Web Vitals check
- [ ] AdSense-ready structure (clean, no aggressive overlays)

## Nice-to-have (later)
- [ ] Instant search suggestions on homepage
- [ ] Copy result button
- [ ] More engineering context on pressure/torque pages
- [ ] Dark mode (optional)
