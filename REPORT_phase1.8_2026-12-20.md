# QConvert Phase 1.8 작업 보고서 — 배포 직전 마무리

- **작성일**: 2026-12-20
- **브랜치**: `feat/adsense-restructure` (master 머지·push 금지)
- **작업지시서**: `2026-12-20_QConvert_Phase1.8_배포직전_마무리_작업지시서.md`
- **원칙**: master 미변경, 실제 배포 없음, 비밀값 기록 없음, 부수 파일 없음, 보고서 1개.

## 요약

| 항목 | 결과 |
|---|---|
| 가이드 역링크 | 카테고리 Guides 섹션, pair/unit Related guides, 홈 Featured guides(6개, 카테고리 그리드 아래), guides 목록 태그·수정일, 상세 메타 Coding-is·게시일·수정일, Article author Organization Coding-is 반영 |
| 문구 정리 | terms 4조/6조, about "Why QConvert exists" 첫·마지막 문장, "Who is behind it" 문단 교체. 운영자 직업·경력 문맥 제거 |
| 검증 | readiness **READY**, strict build **PASS** (219 pages, broken 0, >3클릭 0, unreachable 0, numcheck errors 0) |
| push | `git push origin feat/adsense-restructure` 완료 (master 미변경) |

## 1. 가이드 역링크 및 메타데이터

### 구현
- `src/lib/guides.ts` 신규: 게시 가이드 조회(`draft !== true`), 카테고리/단위/쌍 역참조 헬퍼, Featured 우선순위 선정 헬퍼.
- `src/components/GuideLinks.astro` 신규: 대상 가이드가 있을 때만 `Guides` / `Related guides` 섹션 출력.
- `src/pages/index.astro`: 카테고리 그리드 섹션 바로 아래에 **Featured guides** 섹션(최대 6개) 추가. 우선순위 slug 순서:
  1. `gauge-vs-absolute-pressure`
  2. `mass-vs-weight-kg-kgf-newton`
  3. `unit-weight-vs-density-geotechnical`
  4. `stress-units-structural-design`
  5. `us-gallon-vs-imperial-gallon`
  6. `temperature-conversion-differences`
- `src/pages/[category]/index.astro`: 해당 카테고리를 `categories`에 포함한 게시 가이드 **Guides** 섹션 추가(Related Categories 앞).
- `src/pages/[category]/[pair].astro`: 자신을 `relatedPairs`로 참조하는 게시 가이드 **Related guides** 섹션(Related Conversions 뒤).
- `src/pages/[category]/units/[unit].astro`: 자신을 `relatedUnits`로 참조하는 게시 가이드 **Related guides** 섹션(Related Conversions 뒤).
- `src/pages/guides/index.astro`: 목록 타일을 제목/description/카테고리 태그(카테고리 링크)/수정일(`Updated YYYY-MM-DD`)로 변경.
- `src/pages/guides/[slug].astro`: 메타를 `By Coding-is · Published YYYY-MM-DD · Updated YYYY-MM-DD`로 변경(수정일 항상 표시).
- `src/lib/schema.ts`: `articleSchema` author를 `{"@type":"Organization","name":...}`로 변경.

### 역링크 실측 수치
```text
홈 Featured guides: 6개
  /guides/gauge-vs-absolute-pressure/
  /guides/mass-vs-weight-kg-kgf-newton/
  /guides/unit-weight-vs-density-geotechnical/
  /guides/stress-units-structural-design/
  /guides/us-gallon-vs-imperial-gallon/
  /guides/temperature-conversion-differences/
/pressure/ Guides 섹션: 4개
  /guides/gauge-vs-absolute-pressure/
  /guides/si-prefixes/
  /guides/significant-figures-rounding/
  /guides/stress-units-structural-design/
/pressure/kgf-cm2-to-mpa/ Related guides: 1개
  /guides/stress-units-structural-design/
/density/units/kn-m3/ Related guides: 1개
  /guides/unit-weight-vs-density-geotechnical/
```
- 대상 없는 섹션 미출력 확인: `/length/km-to-mi/`, `/length/m-to-yd/`에 `Related guides` 섹션 없음.
- `/guides/` 목록: 타일 15개, 카테고리 태그 23개, `Updated <time>` 15개 확인.
- 상세 메타 샘플: `By Coding-is · Published 2026-12-20 · Updated 2026-12-20`.

### Article JSON-LD 샘플 (`/guides/gauge-vs-absolute-pressure/`)
```json
{
  "@context": "https://schema.org",
  "@type": "Article",
  "headline": "Gauge vs Absolute Pressure: psig, psia, kPa(g) and kPa(a)",
  "author": { "@type": "Organization", "name": "Coding-is" },
  "datePublished": "2026-12-20T00:00:00.000Z",
  "dateModified": "2026-12-20T00:00:00.000Z",
  "mainEntityOfPage": "https://qconvert.app/guides/gauge-vs-absolute-pressure/",
  "description": "Why a pressure reading depends on its reference point, how to convert between gauge and absolute pressure, and where mixing them up causes real errors."
}
```

## 2. 문구 정리

### terms.md (`src/content/pages/terms.md`)
- 4조: `are owned by the operator of QConvert,` → `are owned by Coding-is,`
- 6조: `the operator of QConvert is not liable` → `Coding-is is not liable`

### about.md (`src/content/pages/about.md`)
- "Why QConvert exists" 첫 문장 → `QConvert is a unit converter for everyday and engineering work.`
- "Why QConvert exists" 마지막 문장 → `QConvert covers those engineering units alongside everyday ones, with explanations of where each is used.`
- "Who is behind it" 문단 전체 → `QConvert is operated by **Coding-is**, a sole proprietorship based in South Korea. The site covers SI, metric-technical (kgf-based), and US customary units side by side, because all three still appear together when Korean, Japanese, European, and American documents are used on the same project.`

### 단어/문맥 확인
- `grep -rniE "practicing engineer|founder|the author"` (src/content, src/data/content, src/pages, src/components) → **0 matches**.
- `about.md` 잔여 단어 확인 (`engineer|founder|suction|geotechnical`):
  - `engineering work`(일반 표현), `geotechnical reports`(문서 종류)만 남음 — 운영자 직업·경력 문맥 아님.
  - `founder`, `suction`, `practicing engineer` 없음.

## 3. 검증 결과

### `npm run readiness`
```text
minReviewedCategories 14/14 OK
minPublishedUnits 73/60 OK
minPublishedPairs 108/60 OK
minPublishedGuides 15/10 OK
requiredStaticPages 6/6 OK (about 2098 / contact 1142 / privacy 1862 / terms 2461 / disclaimer 2352 / sources 3416 chars)
OVERALL: READY
```

### `npm run build` (strict)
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
click depth distribution (indexable): 0=1 1=35 2=182 3=0 >3=0 unreachable=0
internal references checked: anchors=14827 assets=657
broken internal links: 0
legacy pair coverage: 1554 URLs (108 published, 1446 _redirects)
numcheck: checked 57 statements, excluded 16, errors 0
numcheck excluded: fraction=1, shortcut=11, compound=1, same-unit=3

READINESS PASS
RESULT: PASS
```
- astro check/TS: 오류 0 (초기 guides index map 타입 오류 수정 후 재빌드 PASS).

## 4. 변경 파일 목록
- 신규: `src/lib/guides.ts`, `src/components/GuideLinks.astro`
- 수정: `src/pages/index.astro`, `src/pages/[category]/index.astro`, `src/pages/[category]/[pair].astro`, `src/pages/[category]/units/[unit].astro`, `src/pages/guides/index.astro`, `src/pages/guides/[slug].astro`, `src/lib/schema.ts`
- 수정: `src/content/pages/terms.md`, `src/content/pages/about.md`
- 신규: `REPORT_phase1.8_2026-12-20.md`
- 커밋 제외: zip/작업지시서/검수 보고서/루트 전달 원본 등 기존 untracked 항목.

## 5. push
- `git push origin feat/adsense-restructure` 완료.
- master 브랜치·PR 생성 없음. 배포 워크플로 트리거(master push) 없음.

## 6. 완료 기준 대조
- [x] 역링크·홈 Featured guides·가이드 목록(태그·수정일)·상세 메타·Article Organization author
- [x] terms 4조/6조, about 문구 교체 및 제한 단어 grep 0건 확인
- [x] readiness READY, strict PASS (페이지 수·broken·depth·numcheck 기록)
- [x] feat/adsense-restructure push, master 미변경
- [x] 보고서 1개
