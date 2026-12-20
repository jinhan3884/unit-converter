---
title: "Stress Units in Structural Design: MPa, ksi, kgf/cm² and N/mm²"
description: "How stress units from SI, US, and older metric practice compare, with conversion rules for concrete and steel strengths."
author: "Coding-is"
datePublished: 2026-12-20
dateModified: 2026-12-20
categories: ["pressure"]
relatedUnits: ["pressure:mpa", "pressure:ksi", "pressure:psi", "pressure:kgfcm2"]
relatedPairs: ["pressure:mpa__psi", "pressure:psi__mpa", "pressure:ksi__mpa", "pressure:mpa__ksi", "pressure:kgfcm2__mpa", "pressure:mpa__kgfcm2"]
draft: false
---
Stress is force per area, the same dimension as pressure. Structural design uses stress to describe material strength and the demand on members. Depending on the code and the age of the documents, the same concrete or steel may be described in MPa, N/mm², psi, ksi, or kgf/cm².

## Conversion table

| Unit | In MPa | Typical use |
|---|---|---|
| MPa = N/mm² | 1 | SI codes: Eurocode, current Korean and Japanese standards |
| psi | 0.006 895 | US concrete strength (e.g., 4 000 psi) |
| ksi = 1 000 psi | 6.895 | US steel strength (e.g., 50 ksi) |
| kgf/cm² | 0.098 066 5 | Older Korean and Japanese drawings and test reports |

Quick checks: 1 MPa ≈ 145 psi ≈ 10.2 kgf/cm².

## Concrete

Older Korean and Japanese drawings specify concrete strengths such as 210, 240, or 270 kgf/cm². The exact SI equivalents are 20.6, 23.5, and 26.5 MPa. When codes changed to SI, nominal classes were rounded, so a 240 kgf/cm² mix is commonly treated as 24 MPa — about 2% higher than the exact conversion. When checking an existing structure, use the exact conversion of the original specification, not the rounded class.

US specifications use psi: 3 000, 4 000, and 5 000 psi correspond to 20.7, 27.6, and 34.5 MPa.

## Steel

US steel grades are named by minimum yield strength in ksi. ASTM A36 has a minimum yield of 36 ksi (248 MPa); A572 Grade 50 has 50 ksi (345 MPa). European grades are named in MPa: S275 and S355 have nominal yield strengths of 275 and 355 MPa (for thinner sections).

## Modulus of elasticity

Stiffness uses the same units. Steel's elastic modulus is about 200 GPa (200 000 MPa), or 29 000 ksi in US practice. Older metric documents give 2.1 × 10⁶ kgf/cm² (about 206 GPa).

## Practical advice

- Convert using exact factors; round only the final result.
- Do not mix stress units with pressure references: stresses have no gauge or absolute distinction.
- When a document gives two units, identify which one governs the design.
