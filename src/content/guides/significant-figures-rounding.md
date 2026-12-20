---
title: "Significant Figures and Rounding in Unit Conversion"
description: "How many digits to keep after converting a measurement, why converters show long decimals, and how to avoid false precision."
author: "Coding-is"
datePublished: 2026-12-20
dateModified: 2026-12-20
categories: ["length", "pressure"]
relatedUnits: ["length:inches", "length:mm", "pressure:psi", "pressure:kpa"]
relatedPairs: ["length:inches__mm", "pressure:psi__kpa"]
draft: false
---
Unit converters, including QConvert, show results with eight to ten significant digits. That precision belongs to the conversion factor, not to your measurement. Deciding how many digits to keep is part of doing the conversion correctly.

## Exact factors vs measured values

Many conversion factors are exact by definition: 1 in = 25.4 mm, 1 lb = 0.453 592 37 kg, 1 kgf = 9.806 65 N. They introduce no uncertainty. The uncertainty in a converted value comes almost entirely from the original measurement.

A tape measure reading of 12 ft is not 3.657 600 0 m. It is about 3.66 m — or 3.7 m if the reading was approximate.

## A simple rule

Keep the same number of **significant figures** in the result as in the input — and, if the input was rounded to a convenient value, keep one fewer.

| Input | Converted | Sensible result |
|---|---|---|
| 100 psi (gauge reading) | 689.475 729 kPa | 689 kPa or 690 kPa |
| 3/8 in (exact design size) | 9.525 mm | 9.525 mm |
| about 5 miles | 8.046 72 km | about 8 km |
| 18 kN/m³ (assumed design value) | 114.588 pcf | 115 pcf |

## Don't round in the middle

In multi-step calculations, carry full precision through every step and round only the final answer. Rounding each intermediate result can accumulate errors larger than the precision you report.

## Watch for false precision in reports

Converting a design value like 30 MPa to 4 351.13 psi suggests a precision nobody intended. Specifications often round converted values to sensible steps — for example, 30 MPa concrete is commonly matched with 4 000 or 4 500 psi classes, not with an exact conversion. When a document gives both units, check which one is the controlling value; the other is often rounded.

## Rounding the 9.806 65

Replacing standard gravity with 10 is a 2% change in the conversion factor, larger than the precision of most engineering inputs. Replacing it with 9.81 is a 0.03% change and is usually fine. The issue is not how many digits you keep at the end, but which factor you use along the way.
