---
title: "Torque Units Explained: N·m, lbf·ft, lbf·in and kgf·m"
description: "How torque units relate to each other, how to read wrench scales and manuals in different systems, and the conversion mistakes that over- or under-tighten bolts."
author: "Coding-is"
datePublished: 2026-12-20
dateModified: 2026-12-20
categories: ["torque"]
relatedUnits: ["torque:nm", "torque:lbfft", "torque:lbfin", "torque:kgfm"]
relatedPairs: ["torque:nm__lbfft", "torque:lbfft__nm", "torque:nm__lbfin", "torque:lbfin__nm", "torque:kgfm__nm"]
draft: false
---
Torque is a force multiplied by a lever arm. Every torque unit is therefore a force unit times a length unit, and converting between them means converting both parts.

## The common units

| Unit | Force × length | In N·m |
|---|---|---|
| newton meter (N·m) | 1 N × 1 m | 1 |
| pound-force foot (lbf·ft) | 1 lbf × 1 ft | 1.355 82 |
| pound-force inch (lbf·in) | 1 lbf × 1 in | 0.112 985 |
| kilogram-force meter (kgf·m) | 1 kgf × 1 m | 9.806 65 |
| kilogram-force centimeter (kgf·cm) | 1 kgf × 1 cm | 0.098 066 5 |

Useful relationships: 1 lbf·ft = 12 lbf·in, and 1 kgf·m = 100 kgf·cm.

## Reading manuals and wrenches

- **Metric manuals** give N·m. Older Asian manuals may give kgf·m or kgf·cm, sometimes with N·m in brackets.
- **US manuals** give lbf·ft for larger fasteners and lbf·in for small ones. In everyday use these appear as ft-lb, lb-ft, in-lb, or lb-in.
- **Dual-scale torque wrenches** show N·m and lbf·ft. Make sure you read the scale that matches the specification.

## Costly mistakes

**Inch-pounds read as foot-pounds.** Setting a wrench to 30 lbf·ft when the manual says 30 lbf·in applies twelve times the intended torque. Small bolts, sensor fittings, and aluminum threads fail this way.

**kgf·m read as N·m.** A value of 10 kgf·m is about 98 N·m. Entering 10 N·m gives a tenth of the required torque and a loose joint.

**N/m instead of N·m.** N/m is a stiffness (spring rate) or surface tension unit, not a torque.

## Torque is not clamp force

A specified torque is a convenient way to achieve a target bolt tension. The relationship depends on friction: lubrication, coatings, thread condition, and washers can change the resulting clamp force substantially for the same torque. Always use the specification that matches the actual fastener and lubrication condition, and follow the equipment manufacturer's procedure. Converting the units correctly is necessary but not sufficient.

## Why not joules?

N·m has the same dimensions as the joule, but torque is not energy. The SI reserves the joule for energy and work, and torque is always written in N·m.
