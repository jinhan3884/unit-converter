---
title: "kWh, BTU and Therm: Reading Energy Bills"
description: "How to compare electricity and gas use across kWh, BTU, therms, and MJ, and why heating efficiency matters as much as the units."
author: "Coding-is"
datePublished: 2026-12-20
dateModified: 2026-12-20
categories: ["energy", "power"]
relatedUnits: ["energy:kwh", "energy:btu", "energy:therm", "energy:mj", "power:btuh"]
relatedPairs: ["energy:kwh__btu", "energy:btu__kwh", "energy:therm__kwh", "energy:kwh__therm", "energy:kwh__mj"]
draft: false
---
Electricity is billed in kilowatt-hours. Natural gas is billed in therms in the United States, in kWh in most of Europe, and in cubic meters or MJ elsewhere. To compare costs or energy use, everything has to be brought into one unit.

## The units

| Unit | Exact or defined value |
|---|---|
| kilowatt-hour (kWh) | 3.6 MJ |
| British thermal unit (BTU, International Table) | 1 055.055 852 62 J |
| US therm | 105 480 400 J ≈ 100 000 BTU ≈ 29.3 kWh |
| megajoule (MJ) | 0.277 78 kWh |

So 1 kWh ≈ 3 412 BTU, and 1 therm ≈ 29.3 kWh.

## Comparing an electricity bill with a gas bill

Suppose a household uses 60 therms of gas in a winter month. That is about 1 758 kWh of fuel energy. To compare the cost with electric heating:

1. Convert both to kWh.
2. Divide each price by the energy per unit: gas price per therm ÷ 29.3 gives the price per kWh of gas.
3. Adjust for efficiency (below).

## Efficiency changes the answer

A gas furnace turns perhaps 80 to 95% of the fuel energy into heat in the house. A resistance heater turns about 100% of the electricity into heat. A heat pump moves heat from outside and delivers two to four units of heat per unit of electricity, depending on the outdoor temperature. Comparing raw kWh of gas with raw kWh of electricity ignores this, so compare delivered heat, not purchased energy.

## Power vs energy

- **kW** and **BTU/h** are power — the rate of energy use. An air conditioner rated at 12 000 BTU/h has a cooling capacity of about 3.52 kW.
- **kWh** and **BTU** are energy — power multiplied by time. That 3.52 kW unit running for 5 hours at full capacity delivers about 17.6 kWh of cooling.

Billing is mainly for energy, although some tariffs also add a demand or capacity charge based on peak or contracted power.

## Gas volume units

Gas meters measure volume, not energy. Utilities convert volume to energy using the gas's heating value, typically around 38 MJ/m³ for natural gas, which varies with gas composition. The conversion factor is usually printed on the bill or published by the utility; QConvert cannot know it, so convert volume to energy using the utility's own factor.
