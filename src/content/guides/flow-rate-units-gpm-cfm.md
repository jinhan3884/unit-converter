---
title: "Flow Rate Units in Practice: m³/h, L/s, gpm and cfm"
description: "How water and air flow rates are expressed in different systems, quick conversions for pumps and fans, and the volume-vs-mass trap."
author: "Coding-is"
datePublished: 2026-12-20
dateModified: 2026-12-20
categories: ["flow"]
relatedUnits: ["flow:m3h", "flow:gpm", "flow:cfm"]
relatedPairs: ["flow:m3h__gpm", "flow:gpm__m3h", "flow:cfm__m3h", "flow:m3h__cfm"]
draft: false
---
Flow rate is volume per unit time. The volume unit and the time unit can both vary, so the same pump might be rated at 100 m³/h, 27.8 L/s, 1 667 L/min, or 440 US gpm.

## Water: pumps, dewatering, supply

| Unit | Equivalent |
|---|---|
| 1 m³/h | 0.2778 L/s = 16.67 L/min = 4.403 US gpm |
| 1 L/s | 3.6 m³/h = 15.85 US gpm |
| 1 US gpm | 0.2271 m³/h = 3.785 L/min |

Quick rules: divide m³/h by 3.6 for L/s; multiply m³/h by 4.4 for US gpm.

## Air: fans, ventilation, compressors

| Unit | Equivalent |
|---|---|
| 1 cfm | 1.699 m³/h = 0.4719 L/s |
| 1 m³/h | 0.5886 cfm |

Ventilation requirements are often given per person or per area; convert the total flow, not the per-unit rate, unless both quantities use the same basis.

## The time unit

Mixing per-second, per-minute, and per-hour values is the most common error. A factor of 60 or 3 600 is easy to spot when the result is unreasonable, but a factor of 60 can look plausible for pumps. Always write the time unit explicitly (m³/h, not m³).

## Volume is not mass

Flow meters, pumps, and fans usually report volumetric flow. Process calculations may need mass flow (kg/s). For water, 1 m³/h is close to 1 000 kg/h. For air and gases, volume changes with pressure and temperature, so gas flows are often stated at standard conditions (Nm³/h, scfm). Converting scfm to actual flow requires the operating pressure and temperature, which no unit converter can supply.

## US vs imperial gallons

Older British pump data may use imperial gallons per minute. One imperial gpm is about 1.2 US gpm. If a catalog does not say which gallon it uses, check before comparing pumps.
