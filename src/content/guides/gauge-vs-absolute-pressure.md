---
title: "Gauge vs Absolute Pressure: psig, psia, kPa(g) and kPa(a)"
description: "Why a pressure reading depends on its reference point, how to convert between gauge and absolute pressure, and where mixing them up causes real errors."
author: "Coding-is"
datePublished: 2026-12-20
dateModified: 2026-12-20
categories: ["pressure"]
relatedUnits: ["pressure:kpa", "pressure:psi", "pressure:bar", "pressure:atm"]
relatedPairs: ["pressure:kpa__psi", "pressure:psi__kpa", "pressure:atm__kpa", "pressure:bar__psi"]
draft: false
---
Every pressure value is measured relative to something. **Absolute pressure** is measured from a perfect vacuum. **Gauge pressure** is measured from the pressure of the surrounding atmosphere. The same tire can therefore be described as 220 kPa or about 321 kPa, depending on the reference. Both are correct, but only one is what the tire placard means.

## The relationship

Absolute pressure = gauge pressure + atmospheric pressure

At sea level, atmospheric pressure is close to the standard atmosphere: 101.325 kPa, 1.013 25 bar, or about 14.696 psi. Actual atmospheric pressure changes with weather and falls with altitude — at 1 500 m it is roughly 85 kPa — so precise work uses the measured local value rather than the standard one.

## How units show the reference

- **psig / psia**: US practice adds g (gauge) or a (absolute) to psi.
- **barg / bara** and **kPa(g) / kPa(a)**: the same idea in metric units.
- **No suffix**: you have to infer the reference from context. Tire pressures, hydraulic pressures, and most pressure gauges read gauge pressure. Barometric pressure, vapor pressure, and gas law calculations use absolute pressure.

A unit converter changes the number, not the reference. Converting 30 psig with QConvert gives 206.8 kPa — still a gauge value.

## Where the difference matters

**Gas law calculations.** The ideal gas law and the equations for gas compression need absolute pressure. Using a gauge value can produce errors of 50% or more at low pressures.

**Vacuum.** A vacuum is a negative gauge pressure, but absolute pressure is never negative. A vacuum of −80 kPa(g) at sea level is about 21 kPa absolute.

**Pore water pressure.** Geotechnical engineers normally express pore water pressure relative to atmospheric pressure, so the water table is where pore pressure is zero. Suction and negative pore pressures above the water table are gauge values below zero, not absolute values.

**Suction bucket installation.** Offshore suction buckets are installed by pumping water out of the bucket. The installation is controlled by the pressure difference between inside and outside the bucket — a differential pressure — so neither gauge nor absolute readings can be used without stating what they are measured against.

## A quick checklist

1. Find out whether the instrument reads gauge, absolute, or differential pressure.
2. Write the reference with the unit (kPa(g), psia).
3. Convert units first, then add or subtract atmospheric pressure in the same unit.
4. Use the local atmospheric pressure when accuracy matters.
