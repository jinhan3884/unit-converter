# QConvert Phase 1.7 작업 보고서 (1차: 콘텐츠 확정 배치 + numcheck 자동검증)

- **작성일**: 2026-12-20
- **브랜치**: `feat/adsense-restructure` (master 머지·push 금지)
- **작업지시서**: `2026-12-20_QConvert_Phase1.7_omp_콘텐츠확정_자동검증_작업지시서.md`
- **원칙**: 실제 배포·master 머지 없음, 비밀값 기록 없음, 부수 파일 없음, 보고서는 이 파일 1개만 사용(4단계 결과는 이어서 누적).
- **상태**: 1~3단계 완료. 4단계(Claude Code 검수 반영)는 `REVIEW_claudecode_2026-12-20.md` 수령 후 진행 예정 — 작성 시점에 해당 파일 없음.

---

## 1. 콘텐츠 일괄 배치

`2026-12-20_QConvert_reviewed_content.zip`을 저장소 루트 기준으로 압축 해제하여 아래 파일을 덮어썼다.

| 경로 | 내용 | 확인 |
|---|---|---|
| `src/data/content/categories.json` | 14개 카테고리, 전부 `reviewed: true` | 14/14 |
| `src/data/content/units/*.json` | 14파일, 73개 단위, 전부 `reviewed: true` | 73/73 |
| `src/data/content/pairs/*.json` | 14파일, 108쌍, 전부 `reviewed: true` | 108/108 |
| `src/content/guides/*.md` | 15편, 전부 `draft: false`, 본문 원문 유지 | 기존 draft stub 9개 삭제 후 15편만 존재 |
| `src/content/pages/about.md` | 편집 방침 수정본(AI 초안 작성 + 자동 수치검증 문구) | 반영 |
| `src/content/pages/sources.md` | 편집 방침 수정본 | 반영 |
| `numcheck_reference.py` | 참고 구현 — **커밋하지 않고 삭제** | 저장소에 없음 |

- Phase 1.6은 별도로 적용되지 않은 상태였으므로, 전달된 가이드 15편의 frontmatter(`categories`, `relatedUnits: ["category:unitId"]`, `relatedPairs: ["category:fromId__toId"]`)를 그대로 수용했다.
  - `src/pages/guides/[slug].astro`: `relatedPairs` 파서를 전달 형식(`category:fromId__toId`)으로 수정하고, 게시된 단위/쌍만 링크(`isUnitPublished`/`isPairPublished`)하도록 필터링했다.
  - 기존 `draft: true` 빈 stub 9개(`energy-units-kwh-btu-therm.md`, `flow-rate-gpm-cfm-m3h.md`, `horsepower-mechanical-metric-electrical.md`, `land-area-acre-hectare-pyeong.md`, `mass-vs-weight.md`, `speed-knots-mph-kmh.md`, `temperature-not-multiplication.md`, `unit-weight-vs-density.md`, `us-vs-imperial-gallon.md`)는 삭제했다.
- `about.md`/`sources.md`는 전달본 그대로 배치(본문 수정 없음).

## 2. 본문 수치 자동검증 (`scripts/numcheck.mjs`)

### 2-1. 구현
- `scripts/verify-build.mjs`에서 `runNumcheck({ root, units: manifest.units })`를 호출하여 `astro:build:done`의 verify 단계에서 실행한다.
- `verify-manifest.json`의 `units[]`에 `toBase`, `symbol`을 추가해 레지스트리 계수를 사용한다.
- 대상:
  - `src/data/content/categories.json`, `units/*.json`, `pairs/*.json`의 모든 문자열 필드
  - `src/content/guides/*.md` 본문(frontmatter 제외)
  - `src/content/pages/*.md` 본문(frontmatter 제외)
- 문장 패턴: `X {기호} (=|≈|is|is about|is exactly|corresponds to) Y {기호}` (선택적 `about|exactly|roughly` 수식어 포함)
- 같은 카테고리 단위 쌍이면 레지스트리 `toBase`로 `X`를 환산해 `Y`와 비교.
- 허용오차: `≈` 또는 `about`이 붙으면 1%, 그 외 표시 자릿수 기준 0.6%.
- 오탐 제외 규칙:
  - 분수 앞 숫자: 직전 문맥이 `/`로 끝나면 제외 (예: `1/4 in = ...`의 `4 in`)
  - 피트·인치 / 파운드·온스 복합 표기: 전후 문맥이 `숫자 ft|in|lb|oz + 숫자...` 복합이면 제외 (`11 ft 6 in`, `7 lb 8 oz`)
  - 같은 단위끼리 비교: 기호가 같은 카테고리·같은 단위면 제외 (`6.5 ft is 6 ft 6 in`)
  - 쌍 콘텐츠 `shortcut` 필드: 근사 규칙이므로 제외
- 실패 시 파일·필드·문장·기대값·실제값·오차를 출력하고 `failures`에 추가해 strict·dev·draft 모두 exit 1.

### 2-2. 실행 결과
1차 빌드(검수 반영 전):
```text
numcheck: checked 56 statements, excluded 16, errors 0
numcheck excluded: fraction=1, shortcut=11, compound=1, same-unit=3
```
검수 반영 후 최종 빌드: `numcheck: checked 57 statements, excluded 16, errors 0` (M-02 문구의 예시 `1 in = 25.4 mm`가 매칭에 추가됨; 제외 내역 동일).
- 1차 전체 매칭 72문장(참고 구현 기준과 동일) = 검사 56 + 제외 16. 최종 매칭 73문장 = 검사 57 + 제외 16.
- 참고 구현에서 실오류 0 / 오탐 8로 잡혔던 문장은 모두 제외 규칙에 걸려 **오탐 0**:

| 참고 구현 오탐 문장 | 실제 유발 규칙 | 처리 |
|---|---|---|
| `1/4 in = 6.35 mm` → `4 in = 6.35 mm` | 분수 | fraction 제외 |
| `138 in = 11 ft` | shortcut/compound | 제외 |
| `13 km ≈ 8 mi` | shortcut | 제외 |
| `75 in = 6 ft` | compound (ft+in) | 제외 |
| `6.5 ft is 6 ft` | same-unit | 제외 |
| `7.5 lb = 7 lb` | same-unit | 제외 |
| `168 oz = 10 lb` | shortcut/compound | 제외 |
| `1.5 lb is 1 lb` | same-unit | 제외 |

- 그 외 정상 근사 문장(`8 km ≈ 5 mi`, `0.25 ft = 3 in` 등 shortcut/compound good 문장)도 제외 목록에 포함되어 검사 56문장은 모두 오류 0.

## 3. 1차 검증

### 3-1. `npm run readiness`
```text
=== QConvert content readiness (source files only) ===

| 항목 | 현재 | 기준 | 상태 |
|---|---:|---:|---|
| minReviewedCategories | 14 | 14 | OK |
| minPublishedUnits | 73 | 60 | OK |
| minPublishedPairs | 108 | 60 | OK |
| minPublishedGuides | 15 | 10 | OK |
| requiredStaticPages | 6 | 6 | OK |

| 정적 페이지 | reviewed | 본문 글자(공백 제외) | 상태 |
|---|---:|---:|---|
| about | true | 2161 | OK |
| contact | true | 1142 | OK |
| privacy | true | 1453 | OK |
| terms | true | 2428 | OK |
| disclaimer | true | 2352 | OK |
| sources | true | 3252 | OK |

OVERALL: READY
```

### 3-2. `npm run build` (strict, 1차 · 검수 반영 전)
- **PASS (exit 0)** — numcheck error 0, readiness PASS, broken link 0. (검수 반영 후 최종 결과는 섹션 4 참조)

```text
mode: production
pages total: 219
_redirects rows: 1446
page types:
  404: 1
  home: 1
  category: 14
  unit: 73
  pair: 108
  guide-index: 1
  guide: 15
  static: 6
  other: 0
template pages (pair): 108
narrative pages (home+category+unit+guide+static): 109
template:narrative ratio: 0.99 : 1
click depth distribution (indexable): 0=1 1=29 2=188 3=0 >3=0 unreachable=0
internal references checked: anchors=14652 assets=657
broken internal links: 0
legacy pair coverage: 1554 URLs (108 published, 1446 _redirects)
numcheck: checked 56 statements, excluded 16, errors 0
numcheck excluded: fraction=1, shortcut=11, compound=1, same-unit=3

READINESS PASS
RESULT: PASS
```

### 3-3. placeholder 검사 보정 메모
- 실제 가이드 본문 `src/content/guides/temperature-conversion-differences.md`에 수학적 의미의 `undefined`("dividing by 0 °C would be undefined")가 있어 기존 placeholder 검사가 이를 오탐으로 잡았다.
- `scripts/verify-build.mjs`의 `undefined`/`null` 검사를 "텍스트 노드가 해당 토큰 단독이거나 `: undefined`/`: null`로 끝나는 경우"만 잡도록 세분화했다. `TODO`, `lorem`, `PLACEHOLDER`, `[[`, `]]`, `{{`, `}}`, `운영자 기입`, `확인:` 검사는 그대로 유지. (strict PASS에 필요)

---

## 4. 검수 반영 (Claude Code 보고서 수령 후)

- **검수 보고서**: `REVIEW_claudecode_2026-12-20.md` (기준 커밋 `e69c0a0` 작업 트리)
- **우선순위 문서**: `2026-12-20_QConvert_Phase1.7_4단계_검수반영범위.md` (등급별 기본 규칙보다 이 문서 우선)
- **대상 문장 불일치**: 없음 — 반영 결정된 모든 항목의 대상 파일·필드/문장이 보고서 내용과 일치함.
- **S-02 조건부 판정**: 수정 전 `src/content/pages/terms.md`에 `operated by Coding-is`가 없어 **반영**. Phase 1.4 배치본(루트 `terms.md` = `e69c0a0` 이전 커밋본)과 수정 전 현재 파일은 `cmp`/diff 결과 **동일**했으며 둘 다 Coding-is 표기가 없었다(차이 없음). 이번 S-02로 현재 파일에만 `operated by Coding-is...`가 추가됨.

### 4-1. 항목별 처리 표

| ID | 결정 | 처리 결과 | 파일 |
|---|---|---|---|
| M-01 | 반영 | "Third-party advertising and cookies" 둘째 문단 전체를 수정 문안으로 교체(aboutads.info / youronlinechoices.eu 해제 안내 추가) | src/content/pages/privacy.md |
| M-02 | 반영 | "Automatically verified numbers." 항목을 "Automatically checked numbers." 및 수정 문안으로 교체(과장 표현 제거) | src/content/pages/about.md |
| M-03 | 반영 | "Editorial process" 문단 전체를 수정 문안으로 교체(자동 재계산 범위 명확화, quick-estimate 예외 명시) | src/content/pages/sources.md |
| S-01 | 반영 | 시행일 다음 첫 문단을 수정 문안으로 교체(Coding-is 운영 주체·이메일 개인정보 처리 추가) | src/content/pages/privacy.md |
| S-02 | 조건부→반영 | terms에 Coding-is 없음 확인 후 첫 문단 교체(Phase 1.4 배치본과 현재 파일은 동일했음) | src/content/pages/terms.md |
| S-03 | 반영 | `energy.mistakes` 문자열 전체 교체(BTU 변종 최대 약 0.5% 차이 반영) | src/data/content/categories.json |
| S-04 | 반영 | `pressure.mistakes` 문자열 전체 교체(t/m² 설명 문장 수정) | src/data/content/categories.json |
| S-05 | 반영 | `lbft3.usage` 문자열 전체 교체(흙 100 to 140 pcf로 통일) | src/data/content/units/density.json |
| S-06 | 반영 | `yd__m.faq[1]`의 q와 a 둘 다 교체(440 yards / 402.336 m) | src/data/content/pairs/length.json |
| S-07 | 반영 | `kg__g.context` 문자열 전체 교체(dosing 제거) | src/data/content/pairs/mass.json |
| S-08 | 반영 | `kgfm__nm.shortcut` 문자열 전체 교체(2% high 및 정확 계수 안내 추가) | src/data/content/pairs/torque.json |
| S-09 | 반영 | horsepower 첫 문단을 수정 문안으로 교체(three common versions) | src/content/guides/horsepower-types.md |
| S-10 | 반영 | flow guide "The time unit" 문단을 수정 문안으로 교체 | src/content/guides/flow-rate-units-gpm-cfm.md |
| S-11 | 반영 | `ac__ha.shortcut` 전체 교체(precise factor 표현) | src/data/content/pairs/area.json |
| S-12 | 반영 | `ha__ac.shortcut` 전체 교체 | src/data/content/pairs/area.json |
| S-13 | 반영 | `ac__m2.shortcut` 전체 교체 | src/data/content/pairs/area.json |
| S-14 | 반영 | `mi2__km2.shortcut` 전체 교체 | src/data/content/pairs/area.json |
| S-15 | 반영 | `kgm3__lbft3.shortcut` 전체 교체 | src/data/content/pairs/density.json |
| S-16 | 반영 | `t__lb.shortcut` 전체 교체 | src/data/content/pairs/mass.json |
| S-17 | 반영 | `hp-mech__kw.shortcut` 전체 교체 | src/data/content/pairs/power.json |
| S-18 | 반영 | `psi__kpa.shortcut` 전체 교체 | src/data/content/pairs/pressure.json |
| S-19 | 반영 | `mpa__kgfcm2.shortcut` 전체 교체(Precise: × 10.197) | src/data/content/pairs/pressure.json |
| S-20 | 반영 | `ksi__mpa.shortcut` 전체 교체 | src/data/content/pairs/pressure.json |
| S-21 | 반영 | `mpa__ksi.shortcut` 전체 교체 | src/data/content/pairs/pressure.json |
| S-22 | 반영 | `floz-us__ml.shortcut` 전체 교체 | src/data/content/pairs/volume.json |
| S-23 | 반영 | `cup-us__ml.shortcut` 전체 교체 | src/data/content/pairs/volume.json |
| S-24 | 반영 | `tbsp-us__ml.shortcut` 전체 교체 | src/data/content/pairs/volume.json |
| S-25 | 반영 | `tsp-us__ml.shortcut` 전체 교체 | src/data/content/pairs/volume.json |
| N-01 | 반영 안 함 | Cloudflare Insights beacon이 Phase 0 라이브 실측에서 확인되어 고지 유지 | src/content/pages/privacy.md (변경 없음) |
| N-02 | 반영 안 함 | 운영자 설정 사항 — 섹션 5에 기록 | — |
| N-03 | 반영 안 함 | 결정대로 미반영 | — |
| N-04 | 반영 안 함 | 결정대로 미반영 | — |
| N-05 | 반영 | 숫자 표기만 교체: `kcal__kj.faq[1].a` 8 368 kJ. / `t__lb.faq[0].a` 1 t = 2 204.62 lb. / `lb__t.faq[1].a` 2 204.622 6 lb. | src/data/content/pairs/energy.json, mass.json |
| N-06 | 반영 | 숫자 표기만 교체: `kwh__btu.faq[0].a` 3 412.14 BTU… / `btuh__w.faq[0].a` 3 517 W… / `w__btuh.faq[0].a` 3 412.1 BTU/h. | src/data/content/pairs/energy.json, power.json |
| N-07 | 반영 | `gal-uk__gal-us.example.scenario` 전체 교체(home-brewing 예시) | src/data/content/pairs/volume.json |
| N-08 | 반영 | `psi__bar.faq[1].a` 전체 교체(No. … 1 barg = 14.503 8 psig.) | src/data/content/pairs/pressure.json |
| N-09 | 반영 | 42행 문장과 46행 해당 문장만 교체 | src/content/guides/kwh-btu-therm-energy-bills.md |
| N-10 | 반영 | 30행 둘째 문장만 교체(tsubo = two tatami mats) | src/content/guides/acre-hectare-pyeong.md |
| N-11 | 반영 | sources.md 정의표의 psi·psf 두 행 교체(exact ratio, shown rounded) | src/content/pages/sources.md |
| N-12 | 반영 안 함 | 결정대로 미반영 | — |
| N-13 | 반영 안 함 | 결정대로 미반영 | — |
| N-14 | 반영 안 함 | 결정대로 미반영 | — |

### 4-2. 반영 후 최종 검증

- `npm run readiness`: **READY** — categories 14/14, units 73/60, pairs 108/60, guides 15/10, static 6/6 (about 2278 / contact 1142 / privacy 1862 / terms 2485 / disclaimer 2352 / sources 3416자).
- `npm run build` (strict): **PASS (exit 0)** — pages 219, `_redirects` 1446, broken 0, depth 0=1/1=29/2=188, >3=0, unreachable=0, `READINESS PASS`.
- `numcheck: checked 57 statements, excluded 16, errors 0` / `numcheck excluded: fraction=1, shortcut=11, compound=1, same-unit=3`.
  - 새 `precise factor` 문안은 pair `shortcut` 필드에 있으며 numcheck는 `shortcut` 필드의 매칭을 근사 규칙으로 제외한다(제외 shortcut=11 유지, 새 문안으로 인한 오류 0).
  - M-02 문구의 예시 `1 in = 25.4 mm`가 매칭에 추가되어 검사 수가 1차 56 → 최종 57로 증가함.

### 4-3. 4단계 변경 파일 목록
- 수정: `src/content/pages/privacy.md`, `src/content/pages/about.md`, `src/content/pages/sources.md`, `src/content/pages/terms.md`
- 수정: `src/data/content/categories.json`, `src/data/content/units/density.json`, `src/data/content/pairs/{area,density,energy,length,mass,power,pressure,torque,volume}.json`
- 수정: `src/content/guides/{acre-hectare-pyeong,flow-rate-units-gpm-cfm,horsepower-types,kwh-btu-therm-energy-bills}.md`

---

## 5. 운영자 설정 사항

- AdSense → **개인 정보 보호 및 메시지** → **유럽 규정** 메시지 생성·게시(Google 인증 동의 관리 플랫폼). EEA·영국·스위스 방문자에게 광고를 게재하려면 필요하다. 적용하면 `privacy.md`에 동의 관리 문단을 추가해야 하므로 Claude에게 알린다.

---

## 부록 A. `src/content/pages/about.md` 최종 전문

```markdown
---
title: About QConvert
description: Who builds QConvert, why it exists, and how conversion factors are chosen and checked.
updated: 2026-12-20
reviewed: true
---

## Why QConvert exists

QConvert is a unit converter built by a practicing engineer for everyday and engineering work. Most online converters handle centimeters and pounds well, but become unreliable once you need kilonewtons per cubic meter, kgf/cm², ton-force per square meter, or torque in kgf·m — units that still appear daily in geotechnical reports, structural drawings, equipment data sheets, and older design codes. QConvert started as a personal reference for those conversions and grew into a public site.

## Who is behind it

QConvert is operated by **Coding-is**, a sole proprietorship based in South Korea. The site is maintained by its founder, a geotechnical engineer who works on offshore foundations, including suction bucket foundations for offshore wind, and on ground investigation and monitoring data. Converting between SI, metric-technical (kgf-based), and US customary units is a routine part of that work, especially when Korean, Japanese, European, and American documents are used on the same project.

## How we work

- **Exact definitions first.** Every unit is defined by its exact relationship to the SI wherever an exact relationship exists (for example, 1 inch = 25.4 mm exactly, and 1 kgf = 9.806 65 N exactly). The definitions and their sources are listed on the [Sources & Methodology](/sources/) page.
- **Written explanations, not just numbers.** Category, unit, and conversion pages explain what a unit is, where it is used, and which mistakes are common — for example, gauge vs. absolute pressure, US vs. UK gallons, or mass vs. force.
- **Automatically checked numbers.** Explanatory text is drafted with the help of AI tools. Every conversion result and reference table is calculated from the exact definitions on the Sources page. Stated conversions written in a standard form (for example, "1 in = 25.4 mm") are recalculated from those definitions each time the site is built, and the build fails if any of them disagrees. Quick-estimate rules are deliberately approximate and are labeled as such.
- **Corrections.** If you find an error, please report it through the [Contact](/contact/) page. Confirmed corrections are applied promptly and recorded on the Sources page.

## What QConvert is not

QConvert is a reference and calculation aid. It does not replace the governing design code, the manufacturer's documentation, or professional judgment. See the [Disclaimer](/disclaimer/) for details.

## Advertising

QConvert is free to use and is supported by advertising served by Google AdSense. Advertising does not influence the conversion factors or the editorial content. How advertising cookies are used is explained in the [Privacy Policy](/privacy/).
```

## 부록 B. `src/content/pages/sources.md` 최종 전문

```markdown
---
title: Sources & Methodology
description: The references, exact unit definitions, and rounding rules behind every QConvert conversion, plus a log of corrections.
updated: 2026-12-20
reviewed: true
---

## Primary references

QConvert's conversion factors come from the following references, listed in order of precedence:

1. **BIPM — _The International System of Units (SI Brochure)_, 9th edition (2019).** Defines the SI base units in terms of fixed constants of nature, following the 2018 revision of the SI adopted by the General Conference on Weights and Measures (CGPM).
2. **NIST Special Publication 811 — _Guide for the Use of the International System of Units (SI)_ (2008 edition)**, Appendix B, conversion factors for non-SI units.
3. **NIST Handbook 44, Appendix C — _General Tables of Units of Measurement_**, for US customary units of length, area, volume, and mass.
4. **ISO 80000 series — _Quantities and units_**, for names, symbols, and the distinction between quantities such as mass and force.

Where a unit has more than one definition in use, the page for that unit states which definition QConvert uses.

## Exact definitions used on this site

These relationships are exact by definition. QConvert derives every other factor from them.

| Unit | Definition | Basis |
|---|---|---|
| inch (in) | 25.4 mm | International yard and pound agreement (1959) |
| foot (ft) | 0.3048 m | 12 in |
| mile (mi) | 1 609.344 m | 5 280 ft |
| nautical mile (nmi) | 1 852 m | International definition (1929) |
| pound (lb) | 0.453 592 37 kg | International yard and pound agreement (1959) |
| ounce (oz, avoirdupois) | 28.349 523 125 g | 1/16 lb |
| US gallon | 3.785 411 784 L | 231 in³ |
| UK (imperial) gallon | 4.546 09 L | UK Weights and Measures Act 1985 |
| standard gravity (gₙ) | 9.806 65 m/s² | 3rd CGPM (1901) |
| kilogram-force (kgf) | 9.806 65 N | 1 kg × gₙ |
| pound-force (lbf) | 4.448 221 615 260 5 N | 1 lb × gₙ |
| standard atmosphere (atm) | 101 325 Pa | 10th CGPM (1954) |
| bar | 100 000 Pa | — |
| pound-force per square inch (psi) | 6 894.757 293 168… Pa (exact ratio, shown rounded) | 1 lbf / 1 in² |
| pound-force per square foot (psf) | 47.880 258 980 335… Pa (exact ratio, shown rounded) | 1 lbf / 1 ft² |
| millimeter of mercury (mmHg) | 133.322 387 415 Pa | Conventional value, NIST SP 811 |
| calorie (cal, thermochemical) | 4.184 J | — |
| British thermal unit (BTU, International Table) | 1 055.055 852 62 J | — |
| kilowatt-hour (kWh) | 3.6 MJ | — |
| horsepower, mechanical (hp) | 745.699 871 582 270 22 W | 550 ft·lbf/s |
| horsepower, metric (PS) | 735.498 75 W | 75 kgf·m/s |
| horsepower, electric | 746 W | — |
| degree Fahrenheit | t(°F) = t(°C) × 9/5 + 32 | — |
| kelvin | T(K) = t(°C) + 273.15 | — |

## How results are calculated and rounded

- Every conversion goes through the SI base unit of its category: a value is multiplied into SI units, then divided into the target unit. Temperature scales, which have offsets, use their defining formulas instead.
- Calculations use double-precision floating-point arithmetic (about 15–16 significant digits). Results are rounded for display, so the last digit shown may differ slightly from a hand calculation done with a rounded factor.
- Results are displayed with 8 to 10 significant digits depending on magnitude, with trailing zeros removed. Values smaller than 10⁻⁷ or at least 10¹⁵ are shown in scientific notation. Conversion factors are displayed with 10 significant digits.
- Displayed precision does not tell you how precise your input was. See the [Disclaimer](/disclaimer/).

## Editorial process

Explanatory text on category, unit, conversion, and guide pages is drafted with AI assistance and checked against the references above. Conversion results and reference tables are calculated by the site from the exact definitions listed on this page. Stated conversions in the text that follow a standard pattern (such as "1 kgf = 9.806 65 N") are recalculated automatically each time the site is built, and a build with any mismatch is not published; quick-estimate rules are deliberately approximate and are not part of that check. Reader reports of errors are reviewed and corrected. Each page shows the date of its last update.

## Corrections log

| Date | Page | Correction |
|---|---|---|
| — | — | No corrections recorded yet. |

To report an error, use the [Contact](/contact/) page.
```

## 부록 C. `src/content/pages/privacy.md` 최종 전문

```markdown
---
title: Privacy Policy
description: Privacy policy for QConvert. How conversion data, advertising cookies, and analytics are handled.
updated: 2026-12-20
reviewed: true
---

_Effective date: December 20, 2026_

QConvert (qconvert.app) is operated by Coding-is, a sole proprietorship based in South Korea. It is a static website with no user accounts and no server-side data storage. Values you enter in the converter are processed in your browser and are not stored by QConvert. If you email us, we use your address and message only to reply to you and do not add you to any mailing list.

## Third-party advertising and cookies

This site may display ads from Google AdSense and its third-party advertising partners. Third-party vendors, including Google, use cookies to serve ads based on a user's prior visits to this website or other websites. Google's use of advertising cookies enables it and its partners to serve ads to users based on their visits to this site and/or other sites on the Internet.

Users may opt out of personalized advertising by visiting [Google Ads Settings](https://adssettings.google.com). Alternatively, you can opt out of some third-party vendors' use of cookies for personalized advertising by visiting [www.aboutads.info](https://www.aboutads.info/choices/) (or [www.youronlinechoices.eu](https://www.youronlinechoices.eu/) if you are in the European Economic Area). To learn more about how Google uses cookies in advertising, see [How Google uses cookies in advertising](https://policies.google.com/technologies/ads). You can also manage or delete cookies through your browser settings.

## Analytics

QConvert uses Cloudflare Web Analytics (Cloudflare Insights) to collect aggregated, anonymous performance and usage metrics such as page views and Core Web Vitals. These metrics do not identify individual users and are not linked to conversion inputs. See [Cloudflare's Privacy Policy](https://www.cloudflare.com/privacypolicy/) for details.

## Google Fonts

This site loads the Inter typeface from Google Fonts. When your browser requests those font files, Google may receive standard request information such as your IP address and browser user agent. See [Google's Privacy Policy](https://policies.google.com/privacy).

## Contact

For privacy questions or requests, please use our [contact page](/contact/).
```

## 부록 D. `src/content/pages/terms.md` 최종 전문

```markdown
---
title: Terms of Use
description: The terms that apply when you use QConvert (qconvert.app).
updated: 2026-12-20
reviewed: true
---

_Effective date: December 20, 2026_

These Terms of Use ("Terms") apply to your use of the website at qconvert.app ("QConvert", "the site", "we", "us"), operated by Coding-is, a sole proprietorship based in South Korea. By using the site, you agree to these Terms. If you do not agree, please do not use the site.

## 1. The service

QConvert provides free online unit conversion tools and explanatory content about units of measurement. No account is required. We may change, add, or remove features, pages, or units at any time without notice.

## 2. Accuracy and no warranty

We take care to use exact, referenced conversion factors. However, the site is provided **"as is" and "as available"**, without warranties of any kind, express or implied, including warranties of accuracy, completeness, fitness for a particular purpose, or non-infringement. Results are rounded for display, and you are responsible for checking that a result is suitable for your purpose. See the [Disclaimer](/disclaimer/).

## 3. Acceptable use

You agree not to:

- use automated means (scrapers, bots, bulk requests) to copy the site's content or place an unreasonable load on it;
- interfere with the site's operation, security, or advertising, including by generating invalid ad impressions or clicks;
- reproduce or republish substantial parts of the site's written content without permission.

Linking to any page of QConvert is welcome.

## 4. Intellectual property

The site's written content, design, and code are owned by the operator of QConvert, except where third-party material is credited. Unit definitions and numerical conversion factors are facts and are not claimed as our property. You may quote short excerpts with a link back to the source page.

## 5. Third-party content and advertising

The site displays advertising served by Google AdSense and may link to external websites, such as standards bodies. We are not responsible for the content, products, or practices of third parties. How advertising partners use cookies is described in the [Privacy Policy](/privacy/).

## 6. Limitation of liability

To the fullest extent permitted by law, the operator of QConvert is not liable for any direct, indirect, incidental, consequential, or special damages arising from your use of the site or from reliance on any result or information on it, including losses resulting from design, construction, manufacturing, medical, financial, or legal decisions.

## 7. Changes to these Terms

We may update these Terms from time to time. The effective date above shows when they were last changed. Continued use of the site after a change means you accept the updated Terms.

## 8. Governing law

These Terms are governed by the laws of the Republic of Korea, without regard to conflict-of-law rules, except where mandatory consumer protection laws of your country of residence apply.

## 9. Contact

Questions about these Terms can be sent through the [Contact](/contact/) page.
```

## 부록 E. 변경 파일 목록 (1차 + 4단계)

- 1차: `src/data/content/categories.json`, `units/*.json`(14), `pairs/*.json`(14), `src/content/pages/about.md`·`sources.md`, `src/content/guides/*.md`(15편, 기존 stub 9 삭제), `scripts/numcheck.mjs` 신규, `scripts/verify-build.mjs`, `src/pages/verify-manifest.json.ts`, `src/pages/guides/[slug].astro`, `REPORT_phase1.7_2026-12-20.md`.
- 4단계: `src/content/pages/{about,privacy,sources,terms}.md`, `src/data/content/categories.json`, `src/data/content/units/density.json`, `src/data/content/pairs/{area,density,energy,length,mass,power,pressure,torque,volume}.json`, `src/content/guides/{acre-hectare-pyeong,flow-rate-units-gpm-cfm,horsepower-types,kwh-btu-therm-energy-bills}.md`, `REPORT_phase1.7_2026-12-20.md`.
- 커밋 제외: `REVIEW_claudecode_2026-12-20.md`, `2026-12-20_QConvert_Phase1.7_4단계_검수반영범위.md`, zip 파일, 루트 전달 원본/작업지시서, `numcheck_reference.py`(삭제), 기존 untracked 항목.

