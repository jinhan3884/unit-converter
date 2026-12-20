# QConvert Phase 1.1 작업 보고서 — 2026-12-20

- **브랜치**: `feat/adsense-restructure` (master 미반영, push 안 함)
- **작업지시서**: `2026-12-20_QConvert_Phase1.1_수정_작업지시서.md`
- **원칙**: 콘텐츠 본문 작성 금지(Claude 초안 5개 배치는 제외), 부수 파일 금지, 보고서 1개.

## 0. 결과 요약

| 항목 | 결과 |
|---|---|
| featured 후보 | 200 → **108** (54 seed × 양방향), 108개 전부 기존 레지스트리 unit id로 매핑. 누락 단위 없음(추가 0). `pcf`는 `lb/ft³` 중복 단위로 확인되어 featured에는 `lbft3`만 사용 |
| 리디렉션 스텁 | 빌드 통합 `astro:build:done`에서 레거시 1,554 URL 중 실제 미게시 URL에 최소 HTML 스텁 자동 생성. dev 1,554 스텁, draft 108 실제 페이지 + 1,446 스텁. 404 0건 |
| 배포 게이트 | `build`=strict, `build:dev`=`QCONVERT_ALLOW_GAPS=1`, `build:draft`=`QCONVERT_DRAFT=1`+gaps. verify가 Astro integration hook으로 이동, `astro build` 단독도 검증. `DRAFT_BUILD` 표식 생성/제거 및 워크플로 차단 단계 추가 |
| placeholder 차단 | `[[`, `]]`, `{{`, `}}`, `운영자 기입`, `확인:` 추가. Claude 초안의 미기입 표식이 strict에서 실패하는 것을 확인 |
| 콘텐츠 수용 | zod 기반 로더로 units/categories/pairs JSON 병합·검증(알 수 없는 키/타입/최소 길이 실패). 정적 페이지 6개가 `src/content/pages/*.md` 렌더(미검수 시 본문 비움). Claude 초안 5개 원문 그대로 배치, Privacy 초안은 `privacy.md` reviewed:false |
| 빌드 결과 | `npm run build:dev` PASS, `npm run build:draft` PASS, `npm run build`(strict)은 콘텐츠 미검수로 의도된 FAIL (아래 실패 사유) |

## 1. featured 후보 전면 교체 (200 → 108)

### 1-1. 매핑 결과 요약
- 단위 이름 목록을 기존 레지스트리 unit id로 매핑: **108/108 성공**. 누락 항목 0.
- 추가한 단위: **0개** (지정된 6개 허용 단위 모두 기존 레지스트리에 존재).
- `ksi` 기존 값 `6.894757293168e6`을 작업지시서 정확값 **6 894 757.293 168 361 Pa**로 보정 (`src/data/units/pressure.ts`).
- `density.lbft3`(Pound per Cubic Foot, lb/ft³)와 `density.pcf`(Pound per Cubic Foot (pcf), pcf)는 동일 `toBase: 16.01846337396`으로 **중복 단위**이다. featured 목록은 `lbft3`만 사용하고 `pcf`는 featured에서 제외.
- `tf/m²`는 `pressure.tfm2`(symbol `tf/m²`, 9806.65 Pa)로 매핑. `tm2`(Ton per Square Meter, symbol `t/m²`)와는 별개 ID.
- 섹션 5의 전체 매핑 표(108행)에 모든 쌍의 category/fromId/toId/slug/매핑 상태를 기재.

### 1-2. 허용 추가 단위 정의값 대조

| 허용 단위 | 작업지시서 정의값 | 레지스트리 상태 | 대조 결과 |
|---|---|---|---|
| kgf/cm² | 98 066.5 Pa (정확값) | pressure kgfcm2 = 98066.5 | 일치 |
| tf/m² | 9 806.65 Pa (정확값) | pressure tfm2 = 9806.65 | 일치 |
| ksi | 6 894 757.293 168 361 Pa | pressure ksi = 6894757.293168361 | 일치 (기존 리터럴 보정) |
| tf (metric ton-force) | 9 806.65 N (정확값) | force tf = 9806.65 | 일치 |
| US gpm | 3.785 411 784 L/min (정확값) | flow gpm = 0.0000630901964 m³/s = 3.78541178400 L/min | 일치 (L/min 환산 3.785411784) |
| therm (US) | 105 480 400 J | energy therm = 105480400 | 일치 |

**매핑하지 못한/추가하지 못한 항목**: 없음. (허용 추가 목록 6개 모두 기존 레지스트리에 존재)

## 2. 리디렉션 자동 생성

- 통합 파일 `scripts/astro-integration.mjs`가 `astro:build:done`에서 `dist/verify-manifest.json`의 `legacyPairs`(레거시 1,554개)를 순회한다.
- 실제 페이지가 생성된 URL은 그대로 두고, 미게시 URL에는 `dist/{category}/{pair}/index.html` 최소 스텁을 생성:
  - `<meta http-equiv="refresh" content="0; url=/{category}/">`
  - `<link rel="canonical" href="https://qconvert.app/{category}/">`
  - `<meta name="robots" content="noindex">`
  - `<body>` 내 카테고리 허브 링크 1줄
  - BaseLayout·AdSense·header/footer 없음 (검증 스크립트가 스텁 형태와 `adsbygoogle`/`<header` 부재 확인)
- sitemap: @astrojs/sitemap은 Astro 페이지 기준으로 생성되어 스텁 미포함(빌드 후 `sitemap-0.xml`에서 스텁 0건 확인). verify도 스텁이 sitemap에 있으면 실패 처리.
- verify 출력에서 스텁은 페이지 수·비율·클릭 깊이에서 제외되고 `redirect-stub: N`으로 별도 출력.
- `scripts/gen-redirects.mjs`는 빌드 통합이 `.astro/qconvert-build-manifest.json`에 저장한 실제 게시 상태를 읽어 **stub 상태인 레거시 URL만** Cloudflare Bulk Redirect CSV(헤더 없음)로 생성. dev 빌드 기준 1,554행 생성 확인.
- 정적 CSV `scripts/cloudflare-bulk-redirects.csv`는 git에서 삭제하고 `.gitignore`에 추가(생성 시에만 존재).
- README에 한 줄 기록 추가: "쌍을 게시하면 다음 빌드에서 스텁이 자동으로 실제 페이지로 대체됨. Cloudflare Bulk Redirect를 쓰는 경우 해당 행 삭제 필요."

## 3. 배포 게이트

- `package.json`: `build` = strict(`astro check && astro build`), `build:dev` = `QCONVERT_ALLOW_GAPS=1` 래퍼, `build:draft` = `QCONVERT_DRAFT=1` + allow gaps 래퍼.
- 검증은 `scripts/astro-integration.mjs` 통합(`astro:build:done`)으로 이동. `astro build` 단독 실행도 통합이 스텁 생성 → verify 실행 → `dist/verify-manifest.json` 삭제. verify 실패 시 build 종료코드 1.
- 환경변수: `QCONVERT_ALLOW_GAPS=1`, `QCONVERT_DRAFT=1` (CLI 플래그 제거).
- `QCONVERT_DRAFT=1`이면 `dist/DRAFT_BUILD` 생성, non-draft 빌드면 제거(이전 draft 표식 제거 확인).
- `.github/workflows/deploy.yml` 확인:
  - `withastro/action@v3`의 `action.yml` inputs는 `node-version`(기본 20), `package-manager`, `path`뿐이며 `build-cmd` 입력은 없다. 실제 실행 명령은 자동 감지 패키지 매니저의 `npm run build` (= strict)이다.
  - 워크플로에는 `QCONVERT_ALLOW_GAPS`/`QCONVERT_DRAFT` 환경변수가 없어 strict 빌드만 실행된다.
  - 그러나 안전을 위해 `withastro/action@v3` 다음에 `dist/DRAFT_BUILD` 존재 시 `exit 1` 하는 단계를 추가해 draft 산출물 배포를 차단.
- 빌드 결과:
  - `npm run build:dev`: exit 0, pages 23 + redirect-stub 1,554, placeholder/content gap 13건은 `CONTENT GAPS (allowed)`로 보고.
  - `npm run build:draft`: exit 0, pages 272 (pair 108, unit 141, category 14, home 1, guide-index 1, static 6, 404 1) + redirect-stub 1,446, click depth 0=1 1=29 2=241, >3=0, unreachable=0, broken 0.
  - `npm run build`(strict): exit 1, 기술적 실패 0, 콘텐츠 미검수 실패 13건 — `/about/`, `/contact/`, `/sources/`, `/terms/`의 `[[`, `]]`, `운영자 기입`/`확인:` 표식 12건 + `/privacy/` 본문 13자(<200) 1건.
- placeholder 차단 목록: 기존 `TODO`, `lorem`, `PLACEHOLDER`, `undefined`, `null` + 신규 `[[`, `]]`, `{{`, `}}`, `운영자 기입`, `확인:`.

## 4. 콘텐츠 수용 구조

| 콘텐츠 | 위치 | 처리 |
|---|---|---|
| 단위 | `src/data/content/units/{category}.json` | `{ "<unitId>": UnitContent }`; 로더가 `Unit.content`에 병합. 알 수 없는 category/unitId, `.strict()` 초과 필드, `definition` 80자 미만 → 빌드 실패 |
| 카테고리 | `src/data/content/categories.json` | `{ "<categoryId>": CategoryContent }`; `Category.content` 병합. unknown categoryId/타입 오류 → 빌드 실패 |
| featured 쌍 | `src/data/content/pairs/{category}.json` | `{ "<fromId>__<toId>": FeaturedPair 콘텐츠 필드 }`; `featuredPairs`에 병합. unknown key/category, `context` 100자 미만 → 빌드 실패 |
| 정적 페이지 | `src/content/pages/{about,contact,terms,disclaimer,sources,privacy}.md` | frontmatter `title, description, updated, reviewed` + Markdown 본문. `reviewed: true`일 때만 본문 렌더; 아니면 H1만 남김 |
| 가이드 | `src/content/guides/{slug}.md` | 기존 컬렉션 유지, `draft !== true`만 생성 |

- 로더 파일: `src/data/contentLoader.ts` (zod 4.4.3). `categories.ts`에서 카테고리 병합, `data/index.ts`에서 단위 병합, `featuredPairs.ts`에서 쌍 병합.
- zod 검증 테스트(임시 JSON 생성 후 삭제): categories 정상 병합·unknown categoryId 실패, units definition 80자 미만 실패·정상 병합·unknown unitId 실패, pairs context 100자 미만 실패·정상 병합·unknown pair key 실패 확인.
- Claude 초안 5개(`about.md`, `contact.md`, `terms.md`, `disclaimer.md`, `sources.md`)를 내용 수정 없이 `src/content/pages/`에 배치(cmp 원문 동일 확인). 각 초안은 `reviewed: true`이지만 `[[운영자 기입: ...]]` / `[[확인: ...]]` 표식이 남아 있어 strict를 통과하지 못한다.
- Privacy 초안은 기존 `privacy.astro` 내용을 `src/content/pages/privacy.md`로 옮기고 `reviewed: false`로 설정. `privacy.astro`는 md 렌더러로 변경되어 현재 H1만 출력(strict에서 200자 미만 실패).
- 정적 `.astro` 6개(about/contact/terms/disclaimer/sources/privacy)를 공용 `StaticPage.astro`로 변경.
- 콘텐츠 로더가 클라이언트 번들에 포함되지 않도록 `src/lib/convert.ts`의 미사용 `convertByIds`(data 런타임 import)를 제거. 클라이언트 번들은 이전과 동일하게 Converter/SearchBox만 번들.

## 5. 레지스트리 덤프

### 5-1. 단위 전체 (141개, 추가 0)

| category | id | name | plural | symbol | toBase (full) | base 단위 | 비고 |
|---|---|---|---|---|---|---|---|
| length | mm | Millimeter | Millimeters | mm | 0.001 | m | — |
| length | cm | Centimeter | Centimeters | cm | 0.01 | m | — |
| length | dm | Decimeter | Decimeters | dm | 0.1 | m | — |
| length | m | Meter | Meters | m | 1 | m | — |
| length | km | Kilometer | Kilometers | km | 1000 | m | — |
| length | inches | Inch | Inches | in | 0.0254 | m | — |
| length | ft | Foot | Feet | ft | 0.3048 | m | — |
| length | yd | Yard | Yards | yd | 0.9144 | m | — |
| length | mi | Mile | Miles | mi | 1609.344 | m | — |
| length | nmi | Nautical Mile | Nautical Miles | nmi | 1852 | m | — |
| length | mil | Mil (Thou) | Mils (Thou) | mil | 0.0000254 | m | — |
| mass | ug | Microgram | Micrograms | µg | 1e-9 | kg | — |
| mass | mg | Milligram | Milligrams | mg | 0.000001 | kg | — |
| mass | g | Gram | Grams | g | 0.001 | kg | — |
| mass | kg | Kilogram | Kilograms | kg | 1 | kg | — |
| mass | t | Metric Ton (Tonne) | Metric Tons (Tonnes) | t | 1000 | kg | — |
| mass | oz | Ounce | Ounces | oz | 0.028349523125 | kg | — |
| mass | lb | Pound | Pounds | lb | 0.45359237 | kg | — |
| mass | st | Stone | Stones | st | 6.35029318 | kg | — |
| mass | ton-us | US Short Ton | US Short Tons | ton (US) | 907.18474 | kg | — |
| mass | ton-uk | UK Long Ton | UK Long Tons | ton (UK) | 1016.0469088 | kg | — |
| mass | ct | Carat | Carats | ct | 0.0002 | kg | — |
| temperature | celsius | Celsius | Celsius | °C | 1 | °C | isTemperature: true, offset: 0, 온도 전용 공식 |
| temperature | fahrenheit | Fahrenheit | Fahrenheit | °F | 1 | °C | isTemperature: true, offset: 0, 온도 전용 공식 |
| temperature | kelvin | Kelvin | Kelvin | K | 1 | °C | isTemperature: true, offset: 0, 온도 전용 공식 |
| temperature | rankine | Rankine | Rankine | °R | 1 | °C | isTemperature: true, offset: 0, 온도 전용 공식 |
| volume | ml | Milliliter | Milliliters | mL | 0.000001 | m³ | — |
| volume | cl | Centiliter | Centiliters | cL | 0.00001 | m³ | — |
| volume | dl | Deciliter | Deciliters | dL | 0.0001 | m³ | — |
| volume | l | Liter | Liters | L | 0.001 | m³ | — |
| volume | cm3 | Cubic Centimeter | Cubic Centimeters | cm³ | 0.000001 | m³ | — |
| volume | m3 | Cubic Meter | Cubic Meters | m³ | 1 | m³ | — |
| volume | tsp-us | Teaspoon (US) | Teaspoons (US) | tsp | 0.00000492892159375 | m³ | — |
| volume | tbsp-us | Tablespoon (US) | Tablespoons (US) | tbsp | 0.00001478676478125 | m³ | — |
| volume | floz-us | Fluid Ounce (US) | Fluid Ounces (US) | fl oz | 0.0000295735295625 | m³ | — |
| volume | cup-us | Cup (US) | Cups (US) | cup | 0.0002365882365 | m³ | — |
| volume | pt-us | Pint (US) | Pints (US) | pt | 0.000473176473 | m³ | — |
| volume | qt-us | Quart (US) | Quarts (US) | qt | 0.000946352946 | m³ | — |
| volume | gal-us | Gallon (US) | Gallons (US) | gal | 0.003785411784 | m³ | — |
| volume | floz-uk | Fluid Ounce (UK) | Fluid Ounces (UK) | fl oz (UK) | 0.0000284130625 | m³ | — |
| volume | pt-uk | Pint (UK) | Pints (UK) | pt (UK) | 0.00056826125 | m³ | — |
| volume | qt-uk | Quart (UK) | Quarts (UK) | qt (UK) | 0.0011365225 | m³ | — |
| volume | gal-uk | Gallon (UK) | Gallons (UK) | gal (UK) | 0.00454609 | m³ | — |
| volume | in3 | Cubic Inch | Cubic Inches | in³ | 0.000016387064 | m³ | — |
| volume | ft3 | Cubic Foot | Cubic Feet | ft³ | 0.028316846592 | m³ | — |
| volume | yd3 | Cubic Yard | Cubic Yards | yd³ | 0.764554857984 | m³ | — |
| area | mm2 | Square Millimeter | Square Millimeters | mm² | 0.000001 | m² | — |
| area | cm2 | Square Centimeter | Square Centimeters | cm² | 0.0001 | m² | — |
| area | m2 | Square Meter | Square Meters | m² | 1 | m² | — |
| area | km2 | Square Kilometer | Square Kilometers | km² | 1000000 | m² | — |
| area | ha | Hectare | Hectares | ha | 10000 | m² | — |
| area | in2 | Square Inch | Square Inches | in² | 0.00064516 | m² | — |
| area | ft2 | Square Foot | Square Feet | ft² | 0.09290304 | m² | — |
| area | yd2 | Square Yard | Square Yards | yd² | 0.83612736 | m² | — |
| area | ac | Acre | Acres | ac | 4046.8564224 | m² | — |
| area | mi2 | Square Mile | Square Miles | mi² | 2589988.110336 | m² | — |
| speed | mps | Meter per Second | Meters per Second | m/s | 1 | m/s | — |
| speed | kmh | Kilometer per Hour | Kilometers per Hour | km/h | 0.2777777777777778 | m/s | — |
| speed | kms | Kilometer per Second | Kilometers per Second | km/s | 1000 | m/s | — |
| speed | fts | Foot per Second | Feet per Second | ft/s | 0.3048 | m/s | — |
| speed | mph | Mile per Hour | Miles per Hour | mph | 0.44704 | m/s | — |
| speed | kn | Knot | Knots | kn | 0.5144444444444445 | m/s | — |
| pressure | pa | Pascal | Pascals | Pa | 1 | Pa | — |
| pressure | hpa | Hectopascal | Hectopascals | hPa | 100 | Pa | — |
| pressure | kpa | Kilopascal | Kilopascals | kPa | 1000 | Pa | — |
| pressure | mpa | Megapascal | Megapascals | MPa | 1000000 | Pa | — |
| pressure | gpa | Gigapascal | Gigapascals | GPa | 1000000000 | Pa | — |
| pressure | bar | Bar | Bars | bar | 100000 | Pa | — |
| pressure | mbar | Millibar | Millibars | mbar | 100 | Pa | — |
| pressure | atm | Standard Atmosphere | Standard Atmospheres | atm | 101325 | Pa | — |
| pressure | torr | Torr | Torrs | Torr | 133.32236842105263 | Pa | — |
| pressure | mmhg | Millimeter of Mercury | Millimeters of Mercury | mmHg | 133.322387415 | Pa | — |
| pressure | inhg | Inch of Mercury | Inches of Mercury | inHg | 3386.389 | Pa | — |
| pressure | psi | Pound per Square Inch | Pounds per Square Inch | psi | 6894.757293168 | Pa | — |
| pressure | psf | Pound per Square Foot | Pounds per Square Foot | psf | 47.880208677314 | Pa | — |
| pressure | ksi | Kilopound per Square Inch | Kilopounds per Square Inch | ksi | 6894757.293168361 | Pa | — |
| pressure | kgfcm2 | Kilogram-force per cm² | Kilograms-force per cm² | kgf/cm² | 98066.5 | Pa | — |
| pressure | kgfm2 | Kilogram-force per m² | Kilograms-force per m² | kgf/m² | 9.80665 | Pa | — |
| pressure | tsf | Ton per Square Foot | Tons per Square Foot | tsf | 95760.517960922 | Pa | — |
| pressure | tm2 | Ton per Square Meter | Tons per Square Meter | t/m² | 9806.65 | Pa | — |
| pressure | tfm2 | Ton-force per m² | Ton-force per m² | tf/m² | 9806.65 | Pa | — |
| force | n | Newton | Newtons | N | 1 | N | — |
| force | kn | Kilonewton | Kilonewtons | kN | 1000 | N | — |
| force | mn | Meganewton | Meganewtons | MN | 1000000 | N | — |
| force | dyn | Dyne | Dynes | dyn | 0.00001 | N | — |
| force | lbf | Pound-force | Pounds-force | lbf | 4.4482216152605 | N | — |
| force | kip | Kip | Kips | kip | 4448.2216152605 | N | — |
| force | kgf | Kilogram-force | Kilograms-force | kgf | 9.80665 | N | — |
| force | tf | Ton-force | Tons-force | tf | 9806.65 | N | — |
| torque | nm | Newton-meter | Newton-meters | N·m | 1 | N·m | — |
| torque | knm | Kilonewton-meter | Kilonewton-meters | kN·m | 1000 | N·m | — |
| torque | mnm | Meganewton-meter | Meganewton-meters | MN·m | 1000000 | N·m | — |
| torque | lbfft | Pound-force Foot | Pounds-force Foot | lbf·ft | 1.3558179483314 | N·m | — |
| torque | lbfin | Pound-force Inch | Pounds-force Inch | lbf·in | 0.112984829027617 | N·m | — |
| torque | kgfm | Kilogram-force Meter | Kilograms-force Meter | kgf·m | 9.80665 | N·m | — |
| torque | kgfcm | Kilogram-force Centimeter | Kilograms-force Centimeter | kgf·cm | 0.0980665 | N·m | — |
| torque | tfm | Ton-force Meter | Tons-force Meter | tf·m | 9806.65 | N·m | — |
| density | kgm3 | Kilogram per Cubic Meter | Kilograms per Cubic Meter | kg/m³ | 1 | kg/m³ | — |
| density | gcm3 | Gram per Cubic Centimeter | Grams per Cubic Centimeter | g/cm³ | 1000 | kg/m³ | — |
| density | gml | Gram per Milliliter | Grams per Milliliter | g/mL | 1000 | kg/m³ | — |
| density | tm3 | Metric Ton per Cubic Meter | Metric Tons per Cubic Meter | t/m³ | 1000 | kg/m³ | — |
| density | lbft3 | Pound per Cubic Foot | Pounds per Cubic Foot | lb/ft³ | 16.01846337396 | kg/m³ | — |
| density | lbin3 | Pound per Cubic Inch | Pounds per Cubic Inch | lb/in³ | 27679.904710203 | kg/m³ | — |
| density | pcf | Pound per Cubic Foot (pcf) | Pounds per Cubic Foot (pcf) | pcf | 16.01846337396 | kg/m³ | — |
| density | knm3 | Kilonewton per Cubic Meter | Kilonewtons per Cubic Meter | kN/m³ | 101.97162129779282 | kg/m³ | — |
| density | tfm3 | Ton-force per Cubic Meter | Tons-force per Cubic Meter | tf/m³ | 1000 | kg/m³ | — |
| flow | m3s | Cubic Meter per Second | Cubic Meters per Second | m³/s | 1 | m³/s | — |
| flow | m3h | Cubic Meter per Hour | Cubic Meters per Hour | m³/h | 0.0002777777777777778 | m³/s | — |
| flow | ls | Liter per Second | Liters per Second | L/s | 0.001 | m³/s | — |
| flow | lmin | Liter per Minute | Liters per Minute | L/min | 0.000016666666666666667 | m³/s | — |
| flow | lh | Liter per Hour | Liters per Hour | L/h | 2.7777777777777776e-7 | m³/s | — |
| flow | ft3s | Cubic Foot per Second | Cubic Feet per Second | ft³/s | 0.028316846592 | m³/s | — |
| flow | cfm | Cubic Foot per Minute (cfm) | Cubic Feet per Minute (cfm) | cfm | 0.0004719474432 | m³/s | — |
| flow | gpm | Gallon per Minute (US) | Gallons per Minute (US) | gpm | 0.0000630901964 | m³/s | — |
| flow | gph | Gallon per Hour (US) | Gallons per Hour (US) | gph | 0.0000010515032733333334 | m³/s | — |
| energy | j | Joule | Joules | J | 1 | J | — |
| energy | kj | Kilojoule | Kilojoules | kJ | 1000 | J | — |
| energy | mj | Megajoule | Megajoules | MJ | 1000000 | J | — |
| energy | gj | Gigajoule | Gigajoules | GJ | 1000000000 | J | — |
| energy | cal | Calorie (thermochemical) | Calories (thermochemical) | cal | 4.184 | J | — |
| energy | kcal | Kilocalorie | Kilocalories | kcal | 4184 | J | — |
| energy | wh | Watt-hour | Watt-hours | Wh | 3600 | J | — |
| energy | kwh | Kilowatt-hour | Kilowatt-hours | kWh | 3600000 | J | — |
| energy | mwh | Megawatt-hour | Megawatt-hours | MWh | 3600000000 | J | — |
| energy | btu | British Thermal Unit (IT) | British Thermal Units (IT) | BTU | 1055.05585262 | J | — |
| energy | therm | Therm (US) | Therms (US) | therm | 105480400 | J | — |
| energy | ev | Electronvolt | Electronvolts | eV | 1.602176634e-19 | J | — |
| power | w | Watt | Watts | W | 1 | W | — |
| power | kw | Kilowatt | Kilowatts | kW | 1000 | W | — |
| power | mw | Megawatt | Megawatts | MW | 1000000 | W | — |
| power | gw | Gigawatt | Gigawatts | GW | 1000000000 | W | — |
| power | hp-mech | Mechanical Horsepower | Mechanical Horsepower | hp | 745.6998715822702 | W | — |
| power | hp-metric | Metric Horsepower | Metric Horsepower | hp (metric) | 735.49875 | W | — |
| power | hp-electric | Electric Horsepower | Electric Horsepower | hp (electric) | 746 | W | — |
| power | btuh | BTU per Hour | BTU per Hour | BTU/h | 0.2930710701722222 | W | — |
| power | ftlbfs | Foot-pound-force per Second | Foot-pounds-force per Second | ft·lbf/s | 1.3558179483314003 | W | — |
| angle | deg | Degree | Degrees | ° | 0.017453292519943295 | rad | — |
| angle | rad | Radian | Radians | rad | 1 | rad | — |
| angle | gon | Gon (Grad) | Gons (Grads) | gon | 0.015707963267948967 | rad | — |
| angle | arcmin | Arcminute | Arcminutes | ′ | 0.0002908882086657216 | rad | — |
| angle | arcsec | Arcsecond | Arcseconds | ″ | 0.00000484813681109536 | rad | — |

총 141개 단위.

### 5-2. 카테고리 14

| id | name | base unit | 현재 intro 문장 |
|---|---|---|---|
| length | Length | m (m) | Convert length and distance units between metric and imperial systems — meters, kilometers, feet, inches, miles, nautical miles, and more. |
| mass | Mass / Weight | kg (kg) | Convert mass and weight units between metric and imperial systems — kilograms, grams, pounds, ounces, tonnes, carats, and more. |
| temperature | Temperature | celsius (°C) | Convert temperature between Celsius, Fahrenheit, Kelvin, and Rankine with exact offset-based formulas. |
| volume | Volume | m3 (m³) | Convert volume units between metric, US, UK imperial, and cubic measurements — liters, gallons, cups, pints, milliliters, and more. |
| area | Area | m2 (m²) | Convert area units between metric and imperial — square meters, hectares, acres, square feet, square miles, and more. |
| speed | Speed | mps (m/s) | Convert speed and velocity units — meters per second, kilometers per hour, miles per hour, knots, and feet per second. |
| pressure | Pressure / Stress | pa (Pa) | Convert pressure and stress units — pascals, kPa, MPa, bar, psi, atmospheres, mmHg, kgf/cm² and engineering stress units. |
| force | Force | n (N) | Convert force units — newtons, kilonewtons, meganewtons, dyne, pound-force, kip, kilogram-force, and ton-force. |
| torque | Torque / Moment | nm (N·m) | Convert torque and moment units — newton-meters, kilonewton-meters, pound-foot, pound-inch, kilogram-force-meter, and ton-force-meter. |
| density | Density / Unit Weight | kgm3 (kg/m³) | Convert density and unit weight units — kg/m³, g/cm³, lb/ft³, lb/in³, pcf, kN/m³, and ton-force per cubic meter. |
| flow | Flow Rate | m3s (m³/s) | Convert volumetric flow rate units — cubic meters per second, liters per minute, cubic feet per minute (cfm), gallons per minute (gpm), and more. |
| energy | Energy | j (J) | Convert energy units — joules, kilojoules, calories, kilocalories, watt-hours, kilowatt-hours, BTU, therm, and electronvolts. |
| power | Power | w (W) | Convert power units — watts, kilowatts, megawatts, horsepower (metric, mechanical, electric), BTU per hour, and foot-pound-force per second. |
| angle | Angle | rad (rad) | Convert angle units — degrees, radians, gon (gradian), arcminutes, and arcseconds. |

### 5-3. featured 108 매핑 목록

| category | fromId | toId | slug | 매핑 상태 |
|---|---|---|---|---|
| length | cm | inches | cm-to-inches | 기존 ID 매핑 |
| length | inches | cm | inches-to-cm | 기존 ID 매핑 |
| length | mm | inches | mm-to-inches | 기존 ID 매핑 |
| length | inches | mm | inches-to-mm | 기존 ID 매핑 |
| length | m | ft | m-to-ft | 기존 ID 매핑 |
| length | ft | m | ft-to-m | 기존 ID 매핑 |
| length | km | mi | km-to-mi | 기존 ID 매핑 |
| length | mi | km | mi-to-km | 기존 ID 매핑 |
| length | inches | ft | inches-to-ft | 기존 ID 매핑 |
| length | ft | inches | ft-to-inches | 기존 ID 매핑 |
| length | m | yd | m-to-yd | 기존 ID 매핑 |
| length | yd | m | yd-to-m | 기존 ID 매핑 |
| length | nmi | km | nautical-miles-to-km | 기존 ID 매핑 |
| length | km | nmi | km-to-nautical-miles | 기존 ID 매핑 |
| mass | kg | lb | kg-to-lb | 기존 ID 매핑 |
| mass | lb | kg | lb-to-kg | 기존 ID 매핑 |
| mass | g | oz | g-to-oz | 기존 ID 매핑 |
| mass | oz | g | oz-to-g | 기존 ID 매핑 |
| mass | lb | oz | lb-to-oz | 기존 ID 매핑 |
| mass | oz | lb | oz-to-lb | 기존 ID 매핑 |
| mass | kg | g | kg-to-g | 기존 ID 매핑 |
| mass | g | kg | g-to-kg | 기존 ID 매핑 |
| mass | t | lb | tonne-to-lb | 기존 ID 매핑 |
| mass | lb | t | lb-to-tonne | 기존 ID 매핑 |
| temperature | celsius | fahrenheit | celsius-to-fahrenheit | 기존 ID 매핑 |
| temperature | fahrenheit | celsius | fahrenheit-to-celsius | 기존 ID 매핑 |
| temperature | celsius | kelvin | celsius-to-kelvin | 기존 ID 매핑 |
| temperature | kelvin | celsius | kelvin-to-celsius | 기존 ID 매핑 |
| volume | l | gal-us | l-to-gal-us | 기존 ID 매핑 |
| volume | gal-us | l | gal-us-to-l | 기존 ID 매핑 |
| volume | gal-us | gal-uk | gal-us-to-gal-uk | 기존 ID 매핑 |
| volume | gal-uk | gal-us | gal-uk-to-gal-us | 기존 ID 매핑 |
| volume | ml | floz-us | ml-to-floz | 기존 ID 매핑 |
| volume | floz-us | ml | floz-to-ml | 기존 ID 매핑 |
| volume | cup-us | ml | cup-to-ml | 기존 ID 매핑 |
| volume | ml | cup-us | ml-to-cup | 기존 ID 매핑 |
| volume | tbsp-us | ml | tbsp-to-ml | 기존 ID 매핑 |
| volume | ml | tbsp-us | ml-to-tbsp | 기존 ID 매핑 |
| volume | tsp-us | ml | tsp-to-ml | 기존 ID 매핑 |
| volume | ml | tsp-us | ml-to-tsp | 기존 ID 매핑 |
| volume | m3 | l | m3-to-l | 기존 ID 매핑 |
| volume | l | m3 | l-to-m3 | 기존 ID 매핑 |
| area | m2 | ft2 | m2-to-ft2 | 기존 ID 매핑 |
| area | ft2 | m2 | ft2-to-m2 | 기존 ID 매핑 |
| area | ac | ha | acre-to-ha | 기존 ID 매핑 |
| area | ha | ac | ha-to-acre | 기존 ID 매핑 |
| area | ac | m2 | acre-to-m2 | 기존 ID 매핑 |
| area | m2 | ac | m2-to-acre | 기존 ID 매핑 |
| area | km2 | mi2 | km2-to-mi2 | 기존 ID 매핑 |
| area | mi2 | km2 | mi2-to-km2 | 기존 ID 매핑 |
| speed | kmh | mph | kmh-to-mph | 기존 ID 매핑 |
| speed | mph | kmh | mph-to-kmh | 기존 ID 매핑 |
| speed | kn | kmh | kn-to-kmh | 기존 ID 매핑 |
| speed | kmh | kn | kmh-to-kn | 기존 ID 매핑 |
| speed | mps | kmh | ms-to-kmh | 기존 ID 매핑 |
| speed | kmh | mps | kmh-to-ms | 기존 ID 매핑 |
| pressure | kpa | psi | kpa-to-psi | 기존 ID 매핑 |
| pressure | psi | kpa | psi-to-kpa | 기존 ID 매핑 |
| pressure | bar | psi | bar-to-psi | 기존 ID 매핑 |
| pressure | psi | bar | psi-to-bar | 기존 ID 매핑 |
| pressure | mpa | psi | mpa-to-psi | 기존 ID 매핑 |
| pressure | psi | mpa | psi-to-mpa | 기존 ID 매핑 |
| pressure | atm | kpa | atm-to-kpa | 기존 ID 매핑 |
| pressure | kpa | atm | kpa-to-atm | 기존 ID 매핑 |
| pressure | mmhg | kpa | mmhg-to-kpa | 기존 ID 매핑 |
| pressure | kpa | mmhg | kpa-to-mmhg | 기존 ID 매핑 |
| pressure | kgfcm2 | mpa | kgf-cm2-to-mpa | 기존 ID 매핑 |
| pressure | mpa | kgfcm2 | mpa-to-kgf-cm2 | 기존 ID 매핑 |
| pressure | ksi | mpa | ksi-to-mpa | 기존 ID 매핑 |
| pressure | mpa | ksi | mpa-to-ksi | 기존 ID 매핑 |
| pressure | tfm2 | kpa | tf-m2-to-kpa | 기존 ID 매핑 |
| pressure | kpa | tfm2 | kpa-to-tf-m2 | 기존 ID 매핑 |
| force | n | lbf | n-to-lbf | 기존 ID 매핑 |
| force | lbf | n | lbf-to-n | 기존 ID 매핑 |
| force | kgf | n | kgf-to-n | 기존 ID 매핑 |
| force | n | kgf | n-to-kgf | 기존 ID 매핑 |
| force | kn | tf | kn-to-tf | 기존 ID 매핑 |
| force | tf | kn | tf-to-kn | 기존 ID 매핑 |
| torque | nm | lbfft | nm-to-lb-ft | 기존 ID 매핑 |
| torque | lbfft | nm | lb-ft-to-nm | 기존 ID 매핑 |
| torque | nm | lbfin | nm-to-lb-in | 기존 ID 매핑 |
| torque | lbfin | nm | lb-in-to-nm | 기존 ID 매핑 |
| torque | nm | kgfm | nm-to-kgf-m | 기존 ID 매핑 |
| torque | kgfm | nm | kgf-m-to-nm | 기존 ID 매핑 |
| density | knm3 | lbft3 | kn-m3-to-lb-ft3 | 기존 ID 매핑 |
| density | lbft3 | knm3 | lb-ft3-to-kn-m3 | 기존 ID 매핑 |
| density | kgm3 | lbft3 | kg-m3-to-lb-ft3 | 기존 ID 매핑 |
| density | lbft3 | kgm3 | lb-ft3-to-kg-m3 | 기존 ID 매핑 |
| density | knm3 | tfm3 | kn-m3-to-tf-m3 | 기존 ID 매핑 |
| density | tfm3 | knm3 | tf-m3-to-kn-m3 | 기존 ID 매핑 |
| flow | m3h | gpm | m3-h-to-gpm | 기존 ID 매핑 |
| flow | gpm | m3h | gpm-to-m3-h | 기존 ID 매핑 |
| flow | cfm | m3h | cfm-to-m3-h | 기존 ID 매핑 |
| flow | m3h | cfm | m3-h-to-cfm | 기존 ID 매핑 |
| energy | kwh | btu | kwh-to-btu | 기존 ID 매핑 |
| energy | btu | kwh | btu-to-kwh | 기존 ID 매핑 |
| energy | kcal | kj | kcal-to-kj | 기존 ID 매핑 |
| energy | kj | kcal | kj-to-kcal | 기존 ID 매핑 |
| energy | kwh | mj | kwh-to-mj | 기존 ID 매핑 |
| energy | mj | kwh | mj-to-kwh | 기존 ID 매핑 |
| energy | therm | kwh | therm-to-kwh | 기존 ID 매핑 |
| energy | kwh | therm | kwh-to-therm | 기존 ID 매핑 |
| power | kw | hp-mech | kw-to-hp | 기존 ID 매핑 |
| power | hp-mech | kw | hp-to-kw | 기존 ID 매핑 |
| power | btuh | w | btuh-to-w | 기존 ID 매핑 |
| power | w | btuh | w-to-btuh | 기존 ID 매핑 |
| angle | deg | rad | degree-to-radian | 기존 ID 매핑 |
| angle | rad | deg | radian-to-degree | 기존 ID 매핑 |

총 108개. pcf/lb/ft³ 중복: featured에는 lbft3만 사용.

### 5-4. `sources.md` 정의값 대조

| Unit (sources.md) | sources.md 정의 | 레지스트리 값 | 판정 |
|---|---|---|---|
| inch (in) | 25.4 mm = 0.0254 m | inches (in) = 0.0254 | 일치 |
| foot (ft) | 0.3048 m | ft (ft) = 0.3048 | 일치 |
| mile (mi) | 1 609.344 m | mi (mi) = 1609.344 | 일치 |
| nautical mile (nmi) | 1 852 m | nmi (nmi) = 1852 | 일치 |
| pound (lb) | 0.453 592 37 kg | lb (lb) = 0.45359237 | 일치 |
| ounce (oz, avoirdupois) | 28.349 523 125 g = 0.028349523125 kg | oz (oz) = 0.028349523125 | 일치 |
| US gallon | 3.785 411 784 L = 0.003785411784 m³ | gal-us (gal) = 0.003785411784 | 일치 |
| UK (imperial) gallon | 4.546 09 L = 0.00454609 m³ | gal-uk (gal (UK)) = 0.00454609 | 일치 |
| kilogram-force (kgf) | 9.806 65 N | kgf (kgf) = 9.80665 | 일치 |
| pound-force (lbf) | 4.448 221 615 260 5 N | lbf (lbf) = 4.4482216152605 | 일치 |
| standard atmosphere (atm) | 101 325 Pa | atm (atm) = 101325 | 일치 |
| bar | 100 000 Pa | bar (bar) = 100000 | 일치 |
| millimeter of mercury (mmHg) | 133.322 387 415 Pa | mmhg (mmHg) = 133.322387415 | 일치 |
| calorie (cal, thermochemical) | 4.184 J | cal (cal) = 4.184 | 일치 |
| British thermal unit (BTU, International Table) | 1 055.055 852 62 J | btu (BTU) = 1055.05585262 | 일치 |
| kilowatt-hour (kWh) | 3.6 MJ = 3 600 000 J | kwh (kWh) = 3600000 | 일치 |
| horsepower, mechanical (hp) | 745.699 871 582 270 22 W | hp-mech (hp) = 745.6998715822702 — sources 표기 ...022 / 레지스트리 리터럴 ...02, JS double 동일 | 일치 |
| horsepower, metric (PS) | 735.498 75 W | hp-metric (hp (metric)) = 735.49875 | 일치 |
| horsepower, electric | 746 W | hp-electric (hp (electric)) = 746 | 일치 |
| standard gravity (gₙ) | 9.806 65 m/s² | 단위 레지스트리 없음 (상수) | 레지스트리에 없음 — kgf/lbf 정의에 반영 |
| degree Fahrenheit | t(°F) = t(°C) × 9/5 + 32 | temperature (convert.ts C2F) | 공식 일치 |
| kelvin | T(K) = t(°C) + 273.15 | temperature (convert.ts C2K) | 공식 일치 |
| psi | sources.md Exact definitions 표에 없음 | pressure psi = 6894.757293168 | sources.md 정의 없음 / 레지스트리에만 존재 |

- BTU는 International Table BTU(1 055.055 852 62 J)로 레지스트리와 일치.
- calorie는 thermochemical(4.184 J)로 레지스트리와 일치.
- psi는 `sources.md`의 Exact definitions 표에 직접 행이 없고, 레지스트리에만 `6894.757293168 Pa`로 존재.
- mmHg, atm, lbf, kgf, gallon, horsepower 3종, 온도 공식 모두 일치. 표준중력은 단위가 아닌 상수로 레지스트리에 없으며 kgf/lbf 계수에 반영.
- 그 외 psi/ksi/bar 등 파생 압력 단위의 소수 자릿수: `ksi`는 작업지시서 정확값으로 보정. `psi`는 기존 값 유지.

### 5-5. `src/lib/format.ts` 표시 규칙

- `formatNumber(value)`: 비유한수 → `—`; 0 → `"0"`; `|x| < 1e-7` 또는 `|x| >= 1e15` → `toExponential(9)` 후 mantissa 끝 0 제거; 그 외 `toPrecision` 유효숫자: `|x| >= 1000` 10자리, `>= 1` 9자리, `>= 0.01` 8자리, 그 미만 9자리. 소수점 뒤 0 제거, 천단위 구분자 없음.
- `formatNumberGrouped(value)`: 비유한수 → `—`; 0 → `"0"`; 같은 지수 전환 조건(`1e-7` 미만/`1e15` 이상); 유효숫자 `>=1000` 9, `>=1` 8, `>=0.01` 7, 그 미만 9 → `toLocaleString("en-US", { maximumFractionDigits: 12, useGrouping: true })`.
- `formatFactor(value)`: 비유한수 → `—`; 0 → `"0"`; `|x| < 1e-6` 또는 `|x| >= 1e12` → `toExponential(7)` 후 mantissa 0 제거; 그 외 `toPrecision(10)` 후 끝 0 제거(지수 표기면 mantissa만 정리).

## 6. 미해결/운영자 조치

| 항목 | 상태 | 사유/조치 |
|---|---|---|
| Claude 초안 placeholder | 미해결(의도) | `about.md`의 `[[운영자 기입: coding_is]]`, `contact.md`의 `[[운영자 기입: jinhan3884@gmail.com]]`, `terms.md`의 `[[운영자 기입: 시행일...]]`, `sources.md`의 `[[확인: format.ts 표시 규칙 반영...]]`을 운영자가 채운 뒤 strict 빌드 |
| Privacy 초안 | 미검수 | `src/content/pages/privacy.md` reviewed:false. 운영자 검토 후 reviewed:true로 변경(strict의 privacy 200자 미만 해소) |
| featured/unit/category 콘텐츠 | 미작성 | `src/data/content/...` JSON 파일이 아직 없음. Claude 초안 배치 시 로더가 자동 병합·zod 검증 |
| 리디렉션 처리 | 자동 생성 | 모든 빌드에서 레거시 1,554 URL이 실제 페이지 또는 스텁으로 존재. 배포 후 301은 Cloudflare Redirect Rule(사용자 설정) 또는 `scripts/gen-redirects.mjs`로 생성한 Bulk Redirects CSV 업로드. 쌍 게시 후 CSV 행 삭제 필요(README 기록) |
| www 도메인 522 | 미확인/미변경 | 범위 외. Cloudflare www CNAME/Redirect Rule 확인 필요 |
| 애드센스 거절 사유 | 미확인 | 작업지시서 입력 공란 |
| `/privacy/` 본문 | strict 실패 | reviewed:false로 본문 비움 → verify가 200자 미만으로 실패하는 것이 정상. 검토 후 reviewed:true |

## 7. 검증 명령/결과 기록

```bash
npm run build:dev   # PASS (exit 0): 23 pages + 1554 redirect-stub, gaps 13 reported
npm run build:draft # PASS (exit 0): 272 pages + 1446 redirect-stub, depth >3 0, broken 0
npm run build       # FAIL (exit 1): strict, failures 13 (placeholders 12 + privacy 1)
npm run redirects   # after build: build manifest draft=false, legacy 1554, published 0, redirect rows 1554
```

- `dist/verify-manifest.json`은 모든 검증 실행 후 삭제됨을 확인.
- `dist/DRAFT_BUILD`는 draft 빌드에서 생성, dev/strict 빌드에서 제거됨을 확인.
- draft sitemap URL 271개(실제 페이지 272 - 404), 스텁 URL 0건 확인.
- 원본 static draft 5개와 `src/content/pages/` 사본 cmp 동일 확인.
- zod 로더 정상/오류 케이스 테스트 후 임시 JSON 파일 삭제.

