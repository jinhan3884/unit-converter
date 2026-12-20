---
title: "Unit Weight vs Density in Geotechnical Engineering"
description: "How density (kg/m³) and unit weight (kN/m³) differ, how to convert between them, and the values engineers use for soil, rock, water, and concrete."
author: "Coding-is"
datePublished: 2026-12-20
dateModified: 2026-12-20
categories: ["density"]
relatedUnits: ["density:knm3", "density:kgm3", "density:tfm3", "density:lbft3"]
relatedPairs: ["density:knm3__lbft3", "density:lbft3__knm3", "density:knm3__tfm3", "density:tfm3__knm3", "density:kgm3__lbft3"]
draft: false
---
Material testing laboratories often report **density** in kg/m³ or g/cm³. Geotechnical and structural design uses **unit weight** in kN/m³. The two are related by gravity, and confusing them is one of the most common unit errors in soil mechanics.

## Definitions

- **Density** ρ is mass per unit volume, in kg/m³.
- **Unit weight** γ is weight per unit volume, in kN/m³: γ = ρ × g.

With standard gravity, a density of 1 000 kg/m³ corresponds to a unit weight of 9.806 65 kN/m³. A density of 1 800 kg/m³ gives 17.65 kN/m³.

## Older and US units

- **tf/m³** (metric technical units): numerically equal to the density in t/m³. A soil described as 1.8 tf/m³ has a unit weight of 17.65 kN/m³.
- **pcf** (lb/ft³): US practice uses pcf for unit weight. 1 kN/m³ ≈ 6.366 pcf, so 18 kN/m³ ≈ 114.6 pcf. Water is about 62.4 pcf.

## Typical values

| Material | Unit weight (kN/m³) | pcf (approx.) |
|---|---|---|
| Water | 9.81 | 62.4 |
| Seawater | about 10.0 to 10.1 | 64 |
| Loose sand, dry | 14 to 16 | 90 to 100 |
| Dense sand, saturated | 19 to 21 | 120 to 135 |
| Soft clay, saturated | 15 to 18 | 95 to 115 |
| Concrete, plain | about 24 | 150 |
| Concrete, reinforced | about 25 | 160 |

These are typical ranges for preliminary work. Design values should come from site investigation and laboratory tests.

## Several unit weights for one soil

A single soil has several unit weights, and the right one depends on the calculation:

- **Dry unit weight** γd: solids only, used for compaction control.
- **Bulk (total) unit weight** γ: soil with its natural water content, used above the water table.
- **Saturated unit weight** γsat: all voids filled with water.
- **Submerged (effective) unit weight** γ′ = γsat − γw: used below the water table for effective stress, because buoyancy reduces the weight of the soil skeleton.

Offshore, all soil below the seabed is submerged, so the submerged unit weight — often only 6 to 10 kN/m³ — governs vertical effective stress. Using total unit weight by mistake roughly doubles the calculated effective stress.

## Which gravity value?

Codes and reports use 9.81, 9.807, or even 10 for g. When converting a laboratory density to a design unit weight, state the value you used, and keep it consistent with the unit weight of water in the same calculation.
