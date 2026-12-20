---
title: Sources & Methodology
description: The references, exact unit definitions, and rounding rules behind every QConvert conversion, plus a log of corrections.
updated: 2026-12-20
reviewed: true
---

## Primary references

QConvert's conversion factors come from the following references, listed in order of precedence:

1. **BIPM — _The International System of Units (SI Brochure)_, 9th edition (2019).** Defines the SI base units in terms of fixed constants of nature, following the 2018 revision of the SI adopted by the General Conference on Weights and Measures (CGPM).
2. **NIST Special Publication 811 — _Guide for the Use of the International System of Units (SI)_ (2008 edition)**, Appendix B, conversion factors for non-SI units.
3. **NIST Handbook 44, Appendix C — _General Tables of Units of Measurement_**, for US customary units of length, area, volume, and mass.
4. **ISO 80000 series — _Quantities and units_**, for names, symbols, and the distinction between quantities such as mass and force.

Where a unit has more than one definition in use, the page for that unit states which definition QConvert uses.

## Exact definitions used on this site

These relationships are exact by definition. QConvert derives every other factor from them.

| Unit | Definition | Basis |
|---|---|---|
| inch (in) | 25.4 mm | International yard and pound agreement (1959) |
| foot (ft) | 0.3048 m | 12 in |
| mile (mi) | 1 609.344 m | 5 280 ft |
| nautical mile (nmi) | 1 852 m | International definition (1929) |
| pound (lb) | 0.453 592 37 kg | International yard and pound agreement (1959) |
| ounce (oz, avoirdupois) | 28.349 523 125 g | 1/16 lb |
| US gallon | 3.785 411 784 L | 231 in³ |
| UK (imperial) gallon | 4.546 09 L | UK Weights and Measures Act 1985 |
| standard gravity (gₙ) | 9.806 65 m/s² | 3rd CGPM (1901) |
| kilogram-force (kgf) | 9.806 65 N | 1 kg × gₙ |
| pound-force (lbf) | 4.448 221 615 260 5 N | 1 lb × gₙ |
| standard atmosphere (atm) | 101 325 Pa | 10th CGPM (1954) |
| bar | 100 000 Pa | — |
| pound-force per square inch (psi) | 6 894.757 293 168… Pa (exact ratio, shown rounded) | 1 lbf / 1 in² |
| pound-force per square foot (psf) | 47.880 258 980 335… Pa (exact ratio, shown rounded) | 1 lbf / 1 ft² |
| millimeter of mercury (mmHg) | 133.322 387 415 Pa | Conventional value, NIST SP 811 |
| calorie (cal, thermochemical) | 4.184 J | — |
| British thermal unit (BTU, International Table) | 1 055.055 852 62 J | — |
| kilowatt-hour (kWh) | 3.6 MJ | — |
| horsepower, mechanical (hp) | 745.699 871 582 270 22 W | 550 ft·lbf/s |
| horsepower, metric (PS) | 735.498 75 W | 75 kgf·m/s |
| horsepower, electric | 746 W | — |
| degree Fahrenheit | t(°F) = t(°C) × 9/5 + 32 | — |
| kelvin | T(K) = t(°C) + 273.15 | — |

## How results are calculated and rounded

- Every conversion goes through the SI base unit of its category: a value is multiplied into SI units, then divided into the target unit. Temperature scales, which have offsets, use their defining formulas instead.
- Calculations use double-precision floating-point arithmetic (about 15–16 significant digits). Results are rounded for display, so the last digit shown may differ slightly from a hand calculation done with a rounded factor.
- Results are displayed with 8 to 10 significant digits depending on magnitude, with trailing zeros removed. Values smaller than 10⁻⁷ or at least 10¹⁵ are shown in scientific notation. Conversion factors are displayed with 10 significant digits.
- Displayed precision does not tell you how precise your input was. See the [Disclaimer](/disclaimer/).

## Editorial process

Explanatory text on category, unit, conversion, and guide pages is drafted with AI assistance and checked against the references above. Conversion results and reference tables are calculated by the site from the exact definitions listed on this page. Stated conversions in the text that follow a standard pattern (such as "1 kgf = 9.806 65 N") are recalculated automatically each time the site is built, and a build with any mismatch is not published; quick-estimate rules are deliberately approximate and are not part of that check. Reader reports of errors are reviewed and corrected. Each page shows the date of its last update.

## Corrections log

| Date | Page | Correction |
|---|---|---|
| — | — | No corrections recorded yet. |

To report an error, use the [Contact](/contact/) page.
