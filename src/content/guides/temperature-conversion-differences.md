---
title: "Why Temperature Conversion Isn't Just Multiplication"
description: "How offset temperature scales work, the difference between converting a temperature and a temperature change, and when you must use kelvin."
author: "Coding-is"
datePublished: 2026-12-20
dateModified: 2026-12-20
categories: ["temperature"]
relatedUnits: ["temperature:celsius", "temperature:fahrenheit", "temperature:kelvin"]
relatedPairs: ["temperature:celsius__fahrenheit", "temperature:fahrenheit__celsius", "temperature:celsius__kelvin", "temperature:kelvin__celsius"]
draft: false
---
Most unit conversions are a single multiplication. Temperature is different, because the common scales do not start at the same zero.

## Two things change between scales

1. **The size of a degree.** A Fahrenheit degree is 5/9 of a Celsius degree. A kelvin is the same size as a Celsius degree.
2. **The position of zero.** 0 °C is the freezing point of water, 0 °F is 32 Fahrenheit degrees below it, and 0 K is absolute zero, 273.15 K below 0 °C.

That is why the formulas include an offset:

- °F = °C × 9/5 + 32
- °C = (°F − 32) × 5/9
- K = °C + 273.15

## Temperatures vs temperature differences

A temperature reading and a temperature change are converted differently.

- A reading of 20 °C is 68 °F (20 × 1.8 + 32).
- A **rise** of 20 °C is a rise of 36 °F (20 × 1.8, with no offset).

Engineering data often involve differences: thermal expansion coefficients (per °C or per °F), temperature ranges, heating rates, and the ΔT in heat transfer equations. Adding 32 to a temperature difference is a classic error. A coefficient of thermal expansion of 12 × 10⁻⁶ per °C is 6.67 × 10⁻⁶ per °F — divided by 1.8, with no offset.

## When kelvin is required

Equations that involve ratios or products of temperature need an **absolute** scale (kelvin or Rankine):

- the ideal gas law, pV = nRT
- radiation heat transfer (proportional to T⁴)
- reaction rates (Arrhenius equation)

Using Celsius in these equations gives wrong answers, and dividing by 0 °C would be undefined. Doubling a temperature from 10 °C to 20 °C does not double anything physical; in kelvin it is a change from 283.15 K to 293.15 K, about 3.5%.

## Handy reference points

| Situation | °C | °F | K |
|---|---|---|---|
| Absolute zero | −273.15 | −459.67 | 0 |
| Scales cross | −40 | −40 | 233.15 |
| Water freezes | 0 | 32 | 273.15 |
| Room temperature | 20 | 68 | 293.15 |
| Body temperature | 37 | 98.6 | 310.15 |
| Water boils (1 atm) | 100 | 212 | 373.15 |
