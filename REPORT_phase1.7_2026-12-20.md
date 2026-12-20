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
```text
numcheck: checked 56 statements, excluded 16, errors 0
numcheck excluded: fraction=1, shortcut=11, compound=1, same-unit=3
```
- 전체 매칭 72문장(참고 구현 기준과 동일) = 검사 56 + 제외 16.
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

### 3-2. `npm run build` (strict)
- **PASS (exit 0)** — numcheck error 0, readiness PASS, broken link 0.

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

- **대기 중**: 작성 시점에 `REVIEW_claudecode_2026-12-20.md` 파일이 없어 4단계는 미수행.
- 수령 후 MUST FIX / SHOULD FIX / NOTE 규칙에 따라 반영하고 이 섹션에 항목별 처리 결과 표(항목 ID / 처리 / 파일)를 추가할 예정.

---

## 부록 A. `src/content/pages/privacy.md` 전문

```markdown
---
title: Privacy Policy
description: Privacy policy for QConvert. How conversion data, advertising cookies, and analytics are handled.
updated: 2026-12-20
reviewed: true
---

_Effective date: December 20, 2026_

QConvert is a static website with no user accounts and no server-side data storage. Values you enter in the converter are processed in your browser and are not stored by QConvert.

## Third-party advertising and cookies

This site may display ads from Google AdSense and its third-party advertising partners. Third-party vendors, including Google, use cookies to serve ads based on a user's prior visits to this website or other websites. Google's use of advertising cookies enables it and its partners to serve ads to users based on their visits to this site and/or other sites on the Internet.

Users may opt out of personalized advertising by visiting [Google Ads Settings](https://adssettings.google.com). You can also learn how third-party vendors use cookies for advertising at [How Google uses cookies in advertising](https://policies.google.com/technologies/ads). You can manage or delete cookies through your browser settings.

## Analytics

QConvert uses Cloudflare Web Analytics (Cloudflare Insights) to collect aggregated, anonymous performance and usage metrics such as page views and Core Web Vitals. These metrics do not identify individual users and are not linked to conversion inputs. See [Cloudflare's Privacy Policy](https://www.cloudflare.com/privacypolicy/) for details.

## Google Fonts

This site loads the Inter typeface from Google Fonts. When your browser requests those font files, Google may receive standard request information such as your IP address and browser user agent. See [Google's Privacy Policy](https://policies.google.com/privacy).

## Contact

For privacy questions or requests, please use our [contact page](/contact/).
```

## 부록 B. 1차 변경 파일 목록

- 덮어쓰기: `src/data/content/categories.json`, `src/data/content/units/*.json`(14), `src/data/content/pairs/*.json`(14), `src/content/pages/about.md`, `src/content/pages/sources.md`
- 가이드 교체: `src/content/guides/` 15편 신규/갱신 + 기존 stub 9개 삭제
- 신규: `scripts/numcheck.mjs`
- 수정: `scripts/verify-build.mjs` (numcheck 호출/출력, placeholder undefined/null 세분화), `src/pages/verify-manifest.json.ts` (unit `toBase`/`symbol`), `src/pages/guides/[slug].astro` (relatedPairs 전달 형식·게시 필터)
- 신규: `REPORT_phase1.7_2026-12-20.md`
- 커밋 제외: zip 파일, 루트 전달 원본/작업지시서, `numcheck_reference.py`(삭제), 기존 untracked 항목
