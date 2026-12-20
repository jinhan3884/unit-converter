---
title: "Radians vs Degrees: When to Use Each"
description: "What a radian is, why calculus and software use radians, how to convert, and common errors with calculators, spreadsheets, and slopes."
author: "Coding-is"
datePublished: 2026-12-20
dateModified: 2026-12-20
categories: ["angle"]
relatedUnits: ["angle:deg", "angle:rad"]
relatedPairs: ["angle:deg__rad", "angle:rad__deg"]
draft: false
---
Degrees divide a circle into 360 parts. Radians measure an angle by the arc it cuts on a circle, in units of the radius. Both are correct; the trouble starts when software expects one and receives the other.

## What a radian is

An angle of one radian subtends an arc equal to the radius. A full circle has a circumference of 2π radii, so a full turn is 2π rad, and:

- 180° = π rad
- 1 rad = 180/π ≈ 57.296°
- 1° = π/180 ≈ 0.017 453 rad

## Why mathematics prefers radians

With radians, many formulas become simple:

- arc length s = r θ
- sector area A = ½ r² θ
- for small angles, sin θ ≈ tan θ ≈ θ
- the derivative of sin x is cos x

In degrees, each of these picks up a factor of π/180. That is why programming languages and spreadsheets use radians for trigonometric functions.

## Software and calculators

- **Excel and Google Sheets**: SIN, COS, and TAN take radians. Use RADIANS() and DEGREES() to convert.
- **Python, JavaScript, C**: math.sin and similar functions take radians.
- **Calculators**: check the DEG/RAD indicator. sin(30) is 0.5 in degree mode but −0.988 in radian mode.

## Engineering angles

Engineers usually think in degrees: slope angles, friction angles of soil (φ′ = 30° to 40° for sands), bearing directions, and rotations in structural analysis output. Analysis software may report rotations in radians, which are small numbers — a rotation of 0.002 rad is 0.115°.

## Slopes are not angles

A slope of 1:2 (vertical:horizontal) is a gradient of 50% and an angle of 26.57°. A 100% grade is 45°, not 90°. Converting between grade and angle uses arctangent: angle = arctan(grade). This is a trigonometric conversion, not a unit conversion, so it is not a single factor.

## Degrees, minutes, seconds

Surveying and geographic coordinates may use degrees, minutes, and seconds (DMS). 30.5° is 30° 30′, not 30° 50′. Convert DMS to decimal degrees before converting to radians.
