---
title: "Mass vs Weight: kg, kgf, N, lb and lbf Explained"
description: "The difference between mass and force units, why 1 kgf is not 1 kg, and how to avoid the 2% error that comes from rounding gravity."
author: "Coding-is"
datePublished: 2026-12-20
dateModified: 2026-12-20
categories: ["mass", "force"]
relatedUnits: ["mass:kg", "mass:lb", "force:n", "force:kgf", "force:lbf", "force:tf"]
relatedPairs: ["force:kgf__n", "force:n__kgf", "force:n__lbf", "force:kn__tf", "mass:kg__lb"]
draft: false
---
In everyday language, weight means how heavy something is, and it is measured in kilograms or pounds. In physics and engineering, **mass** and **weight** are different quantities, and they have different units.

## Mass

Mass is the amount of matter in an object. It does not change with location. The SI unit is the kilogram (kg); the pound (lb) is exactly 0.453 592 37 kg.

## Weight is a force

Weight is the force of gravity on a mass: W = m × g. Force is measured in newtons (N). A 1 kg mass on the Earth's surface weighs about 9.81 N. On the Moon, the same mass weighs about 1.62 N.

## Gravitational force units

Before the SI, engineers used units that defined force as the weight of a unit mass under **standard gravity**, gₙ = 9.806 65 m/s² exactly:

| Unit | Definition | In newtons |
|---|---|---|
| kilogram-force (kgf) | weight of 1 kg | 9.806 65 N |
| metric ton-force (tf) | weight of 1 t | 9 806.65 N |
| pound-force (lbf) | weight of 1 lb | 4.448 22 N |
| kip | 1 000 lbf | 4 448.22 N |

These units are convenient because a 1 kg mass weighs 1 kgf. They are still common on older drawings, crane and jack ratings, and test machines in Korea and Japan, and lbf and kip remain standard in US practice.

## The 2% trap

It is tempting to convert kgf or tf to SI by multiplying by 10. The error is 1.97%. That may be acceptable for a rough estimate, but in a bearing capacity check, a pile load test, or a factor of safety that is close to its limit, a 2% bias is not negligible. Use 9.806 65 when converting units; save rounding for the final result.

## Local gravity

Actual gravity varies with latitude and elevation, from about 9.780 m/s² at the equator to 9.832 m/s² at the poles — roughly ±0.3%. Unit conversions always use standard gravity. Calculations of real weights, such as calibrating a load cell with test masses, may need the local value.

## pound vs pound-force

In US documents, lb is often used for both mass and force. Engineering calculations should write lbf for force and lb (or lbm) for mass. Mixing them in equations such as F = m × a introduces a hidden factor of 32.174 (the value of standard gravity in ft/s²).

## Summary

- kg and lb measure mass; N, kgf, tf, lbf, and kip measure force.
- 1 kgf = 9.806 65 N exactly — not 10 N.
- A converter changes units; it cannot turn a mass into a force without assuming gravity.
