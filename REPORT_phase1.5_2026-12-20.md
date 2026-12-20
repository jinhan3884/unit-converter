# QConvert Phase 1.5 작업 보고서 — 배포 준비도(readiness) 게이트 + featured 쌍 콘텐츠 4차분

- **작성일**: 2026-12-20
- **브랜치**: `feat/adsense-restructure` (master 머지·push 안 함)
- **작업지시서**: `2026-12-20_QConvert_Phase1.5_배포준비게이트_쌍콘텐츠_작업지시서.md`
- **원칙**: 실제 배포 안 함, 비밀값 기록 안 함, 전달 파일 내용 수정 없음, 부수 파일 없음, 보고서 1개.

## 요약

| 항목 | 결과 |
|---|---|
| privacy.md 커밋 | 작업 트리의 `src/content/pages/privacy.md`(`reviewed: false → true` 1줄 변경)을 내용 수정 없이 그대로 커밋 |
| readiness 게이트 | `release.config.json` 신설. verify가 production strict(`QCONVERT_DRAFT`/`QCONVERT_ALLOW_GAPS` 비어 있음)에서만 최소 기준 미달 시 `READINESS FAIL` 출력 후 exit 1. dev/draft는 `READINESS (report only)`로 보고만 함 |
| `npm run readiness` | `scripts/readiness.mjs` 추가. 빌드 산출물 없이 `src/data/content`·`src/content` 파일만 읽어 현황표 출력. 현재 `OVERALL: NOT READY` |
| deploy 워크플로 | **변경 불필요**. 기존 `npm run build`(strict)가 readiness 미달 시 exit 1로 실패하고, 통합이 `qconvert-build-gate: verification failed (exit 1)`로 빌드를 중단하므로 배포 단계까지 진행되지 않음(실측 확인) |
| featured 쌍 콘텐츠 | zip 14파일 → `src/data/content/pairs/*.json` 배치. **108쌍**, zod 통과(unknown 0, context 최소 101자), 전부 `reviewed:false` |
| 렌더 규칙 | `example`→Worked Example(시나리오/입력/결과/계산식), `HowTo` 미출력. `tableValues` 10행 사용. 작성 FAQ 2문항 사용(템플릿 FAQ 미출력). `pitfall` 있는 24쌍만 `Watch out` 출력 |
| 샘플 `/pressure/kgf-cm2-to-mpa/` | draft 렌더 본문 **2,253자**, 섹션 12개, Worked Example 결과 `23.53596 MPa` (계산식 `240 kgf/cm² × 0.0980665 = 23.53596 MPa`) |
| 유사도 | 마스킹 4-gram Jaccard 평균 **0.241**(범위 0.211~0.282) — Phase 0 감사 평균 0.796 대비 대폭 감소 |
| 작성/템플릿 비율 | 작성 필드 글자 37,169자 vs 렌더 pair 페이지 108개 전체 132,674자 → **작성 28.0% / 템플릿 고정 72.0%** |
| 빌드 | `build:dev` PASS, `build:draft` PASS, `build`(strict) **readiness 미달로 FAIL(정상)** |

---

## 1. privacy.md 커밋

- `src/content/pages/privacy.md`의 작업 트리 변경은 `reviewed: false → true` 1줄뿐이며, 내용은 수정하지 않고 그대로 커밋했다.
- 이로써 Phase 1.4에서 남아 있던 "privacy.md 미커밋" 상태가 해소되었다.

## 2. readiness 게이트

### 2-1. 설정 (`release.config.json`)
```json
{
  "minReviewedCategories": 14,
  "minPublishedUnits": 60,
  "minPublishedPairs": 60,
  "minPublishedGuides": 10,
  "requiredStaticPages": ["about", "contact", "privacy", "terms", "disclaimer", "sources"]
}
```

### 2-2. verify 동작 (`scripts/verify-build.mjs`)
- `verify-manifest.json`에 readiness용 실제 검수 상태 추가:
  - `units[].reviewed` (content.reviewed)
  - `reviewedCategories` (category.content.reviewed === true slug 목록)
  - `staticPages[{slug, reviewed}]`
  - 기존 `pairs[].reviewed`, `guides[].published`(draft !== true) 사용
- production strict 판정: `strictMode = !DRAFT && !ALLOW_CONTENT_GAPS` (환경변수 둘 다 비어 있을 때).
- readiness 검사 항목:
  - `minReviewedCategories`: reviewed true 카테고리 수 ≥ 14
  - `minPublishedUnits`: reviewed true 단위 수 ≥ 60
  - `minPublishedPairs`: reviewed true featured 쌍 수 ≥ 60
  - `minPublishedGuides`: `draft !== true` 가이드 수 ≥ 10
  - `requiredStaticPages`: 6개 모두 `reviewed: true` + 렌더 `<main>` 본문 200자 이상
- strict 미달 시 출력(실측):
  ```text
  READINESS FAIL
    minReviewedCategories: 0/14 (MISSING)
    minPublishedUnits: 0/60 (MISSING)
    minPublishedPairs: 0/60 (MISSING)
    minPublishedGuides: 0/10 (MISSING)
    requiredStaticPages: 6/6 (OK)
  RESULT: FAIL
  qconvert-build-gate: verification failed (exit 1)
  ```
  → `npm run build` **exit 1**. 기술적 실패(broken/canonical/redirects 등)는 0건.
- dev/draft 출력(`build:dev` / `build:draft` — 실패 아님):
  ```text
  READINESS (report only)
    minReviewedCategories: 0/14 (MISSING)
    minPublishedUnits: 0/60 (MISSING)
    minPublishedPairs: 0/60 (MISSING)
    minPublishedGuides: 0/10 (MISSING)
    requiredStaticPages: 6/6 (OK)
  RESULT: PASS
  ```
- readiness가 minPublishedPairs 미달이어도 strict는 실패, dev/draft는 PASS임을 확인.

### 2-3. `npm run readiness` 현황표 (빌드 산출물 없이 소스 파일만)
```text
=== QConvert content readiness (source files only) ===

| 항목 | 현재 | 기준 | 상태 |
|---|---:|---:|---|
| minReviewedCategories | 0 | 14 | MISSING |
| minPublishedUnits | 0 | 60 | MISSING |
| minPublishedPairs | 0 | 60 | MISSING |
| minPublishedGuides | 0 | 10 | MISSING |
| requiredStaticPages | 6 | 6 | OK |

| 정적 페이지 | reviewed | 본문 글자(공백 제외) | 상태 |
|---|---:|---:|---|
| about | true | 1992 | OK |
| contact | true | 1142 | OK |
| privacy | true | 1453 | OK |
| terms | true | 2428 | OK |
| disclaimer | true | 2352 | OK |
| sources | true | 3068 | OK |

OVERALL: NOT READY
```
- `scripts/readiness.mjs`는 exit 0으로 현황만 출력(운영자 검수 진행률 확인용).
- `package.json`에 `"readiness": "node scripts/readiness.mjs"` 추가.

### 2-4. deploy 워크플로 확인
- `.github/workflows/deploy.yml`은 변경하지 않았다. 이미 `Build (strict)` 단계에서 `npm run build`를 실행하고 `QCONVERT_ALLOW_GAPS`/`QCONVERT_DRAFT`를 비워 둔다.
- 따라서 readiness 미달 시 strict 빌드가 exit 1 → `qconvert-build-gate` 실패 → 이후 `_redirects` 검증·Cloudflare Pages 배포 단계가 실행되지 않는다. (로컬 strict 실측으로 동작 확인; 워크플로 변경 불필요)

## 3. featured 쌍 콘텐츠 4차분 배치

### 3-1. 배치 및 zod 검증
- `2026-12-20_QConvert_pairs_content.zip` → `src/data/content/pairs/*.json` 14개 파일 배치 (내용 수정 없음).
- 총 **108쌍**, 키 `fromId__toId` (unknown key 0).
- 필드 통계:
  | 항목 | 결과 |
  |---|---:|
  | pairs | 108 |
  | `context` 최소 길이 | 101자 (≥100 통과) |
  | `example` 보유 | 108 |
  | `tableValues` 10개 | 108 |
  | `faq` 2문항 | 108 |
  | `pitfall` 보유 | 24 |
  | `reviewed` | 전부 `false` |
- `npm run build:dev`/`build:draft`에서 `contentLoader` zod 검증 통과 (unknown key/필드 오류 0).

### 3-2. 렌더 규칙 반영 (`src/pages/[category]/[pair].astro`)
- `example`이 있으면 `HowTo`를 출력하지 않고 **Worked Example** 섹션 출력: 시나리오 문장 + `Input:` + `Result:` + `Calculation:` (선형: `값 × factor = 결과`, 온도: 공식 문자열).
- `tableValues`가 있으면 Quick Reference Table에 해당 값 사용.
- 작성 `faq`가 있으면 템플릿 FAQ 대신 작성 FAQ 출력(FAQPage JSON-LD도 작성 FAQ 기준).
- `pitfall`이 있을 때만 `Watch out` 섹션 출력(제목 표기 `Watch Out` → `Watch out`).
- 기존 `Watch Out` 외 다른 고정 섹션/템플릿 구조는 유지.

### 3-3. 샘플 페이지 (`/pressure/kgf-cm2-to-mpa/`, draft)
- 렌더 본문 글자 수(verify `mainText` 기준, `<main>`에서 script/style/nav 제거 후 공백 제외): **2,253자**
- 섹션 목록(H1/H2):
  1. `Kilogram-force per cm² to Megapascal Converter` (H1)
  2. `Answer`
  3. `When You Need This`
  4. `Worked Example`
  5. `Mental Math Shortcut`
  6. `Watch out`
  7. `Quick Reference Table`
  8. `Formula`
  9. `Reverse Conversion`
  10. `All Pressure / Stress Conversions`
  11. `Related Conversions`
  12. `FAQ`
- Worked Example 실제 텍스트:
  - 시나리오: `An older Korean drawing specifies concrete with fck = 240 kgf/cm²; express it in MPa.`
  - Input: `240 kgf/cm²`
  - Result: **`23.53596 MPa`**
  - Calculation: `240 kgf/cm² × 0.0980665 = 23.53596 MPa`
- `How to Convert` 섹션 없음(Worked Example로 대체) 확인.
- 작성 FAQ 2문항 출력, 템플릿 FAQ 문장 미출력 확인.
- Quick Reference Table: tableValues 10개 사용(헤더 포함 11 `<tr>`).
- `Watch out` 섹션 출력(pitfall 존재).

### 3-4. 유사도 재측정 (Phase 0 감사와 동일 방식)
- 방법: draft pair 페이지 `<main>` 텍스트에서 nav/script/style/form 컨트롤(label/select/input/button/option/textarea) 제외 → 숫자 `#`, 전체 단위명/복수형/기호 `U`로 마스킹 → 소문자 `[a-z0-9]+` 4-word shingle Jaccard.
- 샘플 5개: `cm-to-inches`, `kg-to-lb`, `kpa-to-psi`, `l-to-gal-us`, `nm-to-lb-ft`

| 비교 쌍 | Jaccard |
|---|---:|
| cm-to-inches vs kg-to-lb | 0.242 |
| cm-to-inches vs kpa-to-psi | 0.214 |
| cm-to-inches vs l-to-gal-us | 0.211 |
| cm-to-inches vs nm-to-lb-ft | 0.236 |
| kg-to-lb vs kpa-to-psi | 0.250 |
| kg-to-lb vs l-to-gal-us | 0.227 |
| kg-to-lb vs nm-to-lb-ft | 0.282 |
| kpa-to-psi vs l-to-gal-us | 0.246 |
| kpa-to-psi vs nm-to-lb-ft | 0.270 |
| l-to-gal-us vs nm-to-lb-ft | 0.237 |

- **평균 0.241 (최소 0.211 / 최대 0.282)** — Phase 0 감사 평균 **0.796** 대비 감소(고유 작성 문장 추가 효과).
- 샘플 페이지 텍스트 글자 수(마스킹 전, 동일 파서): `cm-to-inches` 1,333 / `kg-to-lb` 1,221 / `kpa-to-psi` 1,453 / `l-to-gal-us` 1,242 / `nm-to-lb-ft` 1,270.

### 3-5. 템플릿 고정 문장 vs 작성 문장 비율
- 작성 필드(`context`, `example.scenario`, `shortcut`, `pitfall`, `faq` q/a) 공백 제외 글자 수 합계: **37,169자**
- draft pair 페이지 108개 렌더 본문 공백 제외 글자 수 합계(동일 파서): **132,674자**
- **작성 문장 비율 28.0% / 템플릿 고정 문장 비율 72.0%** (대략치; 작성 필드가 렌더 본문에 직접 반영된 비율 기준).
- 즉 작성 콘텐츠가 페이지별 고유 문장을 상당량 추가했으나, Answer/Formula/Reverse/관련 링크/FAQ 헤더/Converter 등 공통 템플릿 골격 비중은 여전히 큼(72%).

## 4. 빌드 결과

| 명령 | 결과 |
|---|---|
| `npm run build:dev` | **PASS (exit 0)** — pages 23, `_redirects` 1,554, broken 0, depth 0=1 1=21, >3=0, unreachable=0, `READINESS (report only)` (0/14, 0/60, 0/60, 0/10, static 6/6) |
| `npm run build:draft` | **PASS (exit 0)** — pages 272 (pair 108, unit 141, category 14, home 1, guide-index 1, static 6, 404 1), `_redirects` 1,446, broken 0, depth 0=1 1=29 2=241, >3=0, unreachable=0, `READINESS (report only)` |
| `npm run build` (strict) | **FAIL (exit 1, 정상)** — `READINESS FAIL`: categories 0/14, units 0/60, pairs 0/60, guides 0/10, static 6/6(OK). 기술적 실패 0. `DRAFT_BUILD` 없음 |
| `npm run readiness` | exit 0, `OVERALL: NOT READY` 표 출력 |
| deploy 워크플로 | strict 실패로 배포 차단됨(변경 불필요) |

## 5. 변경 파일 목록

| 구분 | 파일 |
|---|---|
| 수정 | `src/content/pages/privacy.md` (reviewed true — 운영자 변경 그대로 커밋) |
| 신규 | `release.config.json` |
| 신규 | `scripts/readiness.mjs` |
| 수정 | `scripts/verify-build.mjs` (readiness 게이트/출력) |
| 수정 | `src/pages/verify-manifest.json.ts` (reviewed 필드, reviewedCategories, staticPages) |
| 수정 | `src/pages/[category]/[pair].astro` (Worked Example 계산식/레이블, Watch out 표기) |
| 수정 | `package.json` (`readiness` 스크립트) |
| 신규 | `src/data/content/pairs/*.json` (14파일, 108쌍) |
| 신규 | `REPORT_phase1.5_2026-12-20.md` |

- 커밋 제외: 루트 전달 원본(`about.md` 등), zip 파일, 작업지시서, 다른 보고서, `.opencode` 등 기존 untracked 항목.
- 실제 배포·push·master 머지 없음.

## 6. 완료 기준 대조
- [x] privacy.md 커밋 (`reviewed: true`, 내용 수정 없음)
- [x] readiness 게이트: strict `READINESS FAIL` + exit 1, dev/draft `READINESS (report only)` 보고만
- [x] `npm run readiness` 현황표 출력 (`OVERALL: NOT READY`, 정적 6/6 OK)
- [x] 쌍 108개 배치, zod 통과(unknown 0, context 최소 101자), 샘플 페이지 보고(2,253자, Worked Example `23.53596 MPa`)
- [x] 유사도 재측정 평균 0.241 vs 이전 0.796, 작성/템플릿 비율 28.0% / 72.0%
- [x] dev·draft PASS, strict readiness 미달 FAIL(정상) 및 미달 항목 표 기록
- [x] 보고서 1개, 브랜치 커밋만, 실제 배포 없음
