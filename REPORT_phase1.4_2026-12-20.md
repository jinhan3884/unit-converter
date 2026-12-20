# QConvert Phase 1.4 작업 보고서 — Node 24 업그레이드 + 단위 콘텐츠 3차분 배치

- **작성일**: 2026-12-20
- **브랜치**: `feat/adsense-restructure` (master 머지·push 안 함)
- **작업지시서**: `2026-12-20_QConvert_Phase1.4_Node업그레이드_단위콘텐츠_작업지시서.md`
- **원칙**: 전달 파일 내용 수정 없이 배치, 실제 배포 안 함, 비밀값 기록 안 함, 부수 파일 없음, 보고서 1개.
- **선행 조건 확인**: Phase 1.2는 커밋되어 있지 않았고, 전달 파일(루트 `about.md`·`contact.md`·`terms.md`·`sources.md`·`categories.json`)만 작업 트리에 존재해 **이번 작업에서 Phase 1.2를 먼저 적용**하고 결과를 이 보고서에 함께 기록했다. (Phase 1.2 단독 보고서는 작성하지 않음 — Phase 1.4 지시 "같은 보고서에 결과를 함께 적는다" 준수)

---

## 요약

| 항목 | 결과 |
|---|---|
| Phase 1.2 적용 | 정적 페이지 4개 + `categories.json` 배치(cmp 동일), 카테고리 템플릿 섹션 제목/순서/reviewed 게이팅/FAQPage 조건 반영, psf/psi/tsf 계수 수정 |
| Node 런타임 | 로컬 **Node v24.19.0**, npm 12.2.3. 워크플로 `node-version: 24`, `package.json` `engines.node >=22.19.0` |
| wrangler | devDependency 및 `wrangler-action` `wranglerVersion` 모두 **4.176.0** 정확 고정 (최신 4.x, `engines.node >=22.19.0`과 일치) |
| `npm ci` | **exit 0** (544 packages) |
| 빌드 재검증 | `npm run build:dev` PASS, `npm run build:draft` PASS, `npm run build` strict **로컬 PASS** (privacy 변경 주의사항은 섹션 5) |
| 단위 콘텐츠 | zip 14개 파일 → `src/data/content/units/` 배치. **73개 단위** = featured 108쌍 사용 단위 73개와 정확히 일치(누락/추가 0). definition 81~220자, 전부 `reviewed:false`. zod 로더 통과 |
| 샘플 단위 페이지 | `/pressure/units/kgf-cm2/` draft 렌더 본문 1,917자, 섹션 7개 (아래 표). 작업지시서 표기의 `/pressure/units/kgfcm2/`은 기존 slugMap(`kgfcm2: 'kgf-cm2'`)과 달라 실제 생성 경로는 `kgf-cm2` |
| 슬래시 없는 URL | `/length/cm-to-mm` → **404** (Location 없음), `/length/cm-to-inches` (draft) → **308** `Location: /length/cm-to-inches/` |
| 로컬 wrangler 기본 검증 | `/length/cm-to-mm/` 301→`/length/`, `/length/` 200, `/no-such-page/` 404, draft `/length/cm-to-inches/` 200 |

---

## 1. Phase 1.2 선행 적용 결과

### 1-1. 파일 배치 (내용 수정 없이)
| 전달 파일 | 배치 위치 | 확인 |
|---|---|---|
| `about.md` | `src/content/pages/about.md` | `cmp` 동일 |
| `contact.md` | `src/content/pages/contact.md` | `cmp` 동일 |
| `terms.md` | `src/content/pages/terms.md` | `cmp` 동일 |
| `sources.md` | `src/content/pages/sources.md` | `cmp` 동일 |
| `categories.json` | `src/data/content/categories.json` | `cmp` 동일 |
| `disclaimer.md` | 기존 `src/content/pages/disclaimer.md` 유지 | 변경 없음 |

- 전달 `about.md`/`terms.md`에는 상호 `Coding-is` 반영본이 포함되어 있음(원문 그대로 배치).
- `categories.json`: 14개 카테고리, 필드 `whatIs, siBase, systems, whereUsed, mistakes`(string), `faq`(list), `sources`(list), `reviewed`(전부 `false`). 기존 `CategoryContent` 타입/zod이 `whereUsed`/`mistakes`를 `string | string[]`으로 이미 수용해 스키마 변경 불필요, 빌드 시 zod 통과.
- 기존 Phase 1.2 배치 예정 정적 페이지의 placeholder(`[[운영자 기입...]]`, `[[확인:...]]`)는 전달 최신본으로 제거됨.

### 1-2. 카테고리 페이지 템플릿 (`src/pages/[category]/index.astro`)
- 렌더 순서: H1 → Converter → whatIs → siBase → systems → All Units 표 → Common Conversions → whereUsed → mistakes → FAQ → Sources → Related Categories.
- H2 제목: `What is {cat.name}?`, `SI unit`, `Unit systems`, `Where these units are used`, `Common mistakes`, `FAQ`(FAQ 컴포넌트), `Sources`.
- reviewed 게이팅: `showContent = content != null && (content.reviewed === true || isDraftBuild)`. 운영(production) strict에서 categories.json 전부 `reviewed:false`이므로 콘텐츠 섹션은 숨겨지고, draft 빌드에서는 렌더됨.
- `FAQPage` JSON-LD: `content.reviewed === true && content.faq.length > 0`일 때만 출력.
  - draft(전부 reviewed:false) `/pressure/` JSON-LD: `Organization`, `BreadcrumbList`만 확인(FAQPage 없음).
  - strict `/pressure/` heads: `Pressure / Stress Converter`, `All Pressure Units`, `Related Categories`만 출력(콘텐츠 섹션 숨김 확인).
- draft `/pressure/` 렌더 본문 글자 수(verify `mainText` 기준, `<main>`에서 script/style/nav 제거 후 공백 제외): **4,068자** (작업지시서 기준 기존 1,061자; 현재 strict에서 content 숨김 상태는 1,423자 — 목측 방법/템플릿 변경으로 기준값과 차이 있음).
  - draft `/pressure/` heads: `Pressure / Stress Converter`, `What is Pressure / Stress?`, `SI unit`, `Unit systems`, `All Pressure Units`, `Common Conversions`, `Where these units are used`, `Common mistakes`, `FAQ`, `Sources`, `Related Categories`.

### 1-3. 압력 단위 계수 수정 (`src/data/units/pressure.ts`)
| 변환 | 수정 전 (`toBase`/raw → 표시) | 수정 후 (`toBase`/raw → 표시) |
|---|---|---|
| `1 psf → Pa` | raw `47.880208677314` → display `47.8802087` | `toBase 47.88025898033584`, raw `47.88025898033584` → display `47.880259` |
| `1 tsf → kPa` | raw `95.760517960922` → display `95.760518` | `toBase 95760.51796067168`, raw `95.76051796067169`(Pa→kPa 나눗셈 float) → display `95.760518` |
| `1 psi → kPa` | raw `6.8947572931679995` → display `6.89475729` | `toBase 6894.757293168361`, raw `6.894757293168361` → display `6.89475729` |

- `psi`, `psf`, `tsf` 모두 작업지시서 수정값으로 반영. (이전 Phase 1.1에서 `ksi`는 이미 정확값으로 보정됨)

---

## 2. Node 런타임 업그레이드

| 항목 | 값 |
|---|---|
| 로컬 Node / npm | **v24.19.0** / 12.2.3 (요구 `>=22.19.0` 충족) |
| `.github/workflows/deploy.yml` | `actions/setup-node@v4` → `node-version: 24`; `wranglerAction` `wranglerVersion: "4.176.0"` |
| `package.json` | `"engines": { "node": ">=22.19.0" }` 추가; `devDependencies.wrangler: "4.176.0"` 정확 고정 |
| 설치 확인 | `npm ci` **exit 0** (544 packages). `wrangler@4.176.0` engines `{ node: ">=22.19.0" }` 확인 |
| 재검증 | `npm run build:dev` PASS (pages 23, `_redirects` 1,554, broken 0, depth 0=1 1=21), `npm run build:draft` PASS (pages 272, `_redirects` 1,446, broken 0, depth 0=1 1=29 2=241, >3=0, unreachable=0) |

- npm ci 경고: `install-scripts` 5개(esbuild/sharp/workerd) postinstall이 환경 정책상 차단 경고가 있었으나 설치는 정상 완료되고 빌드·검증·wrangler 실행 모두 통과했다.

---

## 3. 단위 콘텐츠 3차분 배치

- `2026-12-20_QConvert_units_content.zip` 압축 해제 → `src/data/content/units/*.json` 14개 파일 배치 (내용 수정 없음).
- **73개 단위**, featured 108쌍에 쓰이는 단위 집합 73개와 **정확히 일치** (missing 0, extra 0).
- 필드: `definition`, `history`, `usage`, `sources[{title,url}]`, `reviewed:false` — 전부 존재, `reviewed` 모두 `false`.
- `definition` 길이: 최소 **81자**, 최대 220자 (zod `>=80` 통과). unknown unitId 0, unknown category file 0 — `npm run build:dev`/`build:draft`에서 로더 검증 통과.

| 카테고리 | 단위 수 | 카테고리 | 단위 수 |
|---|---:|---|---:|
| angle | 2 | mass | 5 |
| area | 6 | power | 4 |
| density | 4 | pressure | 9 |
| energy | 6 | speed | 4 |
| flow | 3 | temperature | 3 |
| force | 5 | torque | 4 |
| length | 9 | volume | 9 |
| **합계** | | | **73** |

### 샘플 단위 페이지 (draft 빌드)
- 작업지시서 경로 `/pressure/units/kgfcm2/`는 기존 slugMap `kgfcm2: 'kgf-cm2'`에 의해 실제 **`/pressure/units/kgf-cm2/`**로 생성됨. (별칭 라우트 추가는 하지 않음)
- 렌더 본문 글자 수(verify `mainText` 기준, 공백 제외): **1,917자**
- H1/H2 섹션 구성:
  1. `Kilogram-force per cm² (kgf/cm²)` (H1)
  2. `Definition`
  3. `History and Origin`
  4. `Where It Is Used`
  5. `Equivalents`
  6. `Related Conversions`
  7. `Sources`
- Converter(전체 압력 단위) 및 단일 단위 변환기가 페이지 상단에 렌더됨.

---

## 4. 슬래시 없는 레거시 URL 동작 확인 (조치 없음, 기록만)

`npx wrangler pages dev dist` (wrangler **4.176.0**, draft 빌드: 108 published pairs + 1,446 `_redirects` rows, 로그 `Parsed 1446 valid redirect rules.`) 실측:

| 요청 URL | 상태 | Location | 비고 |
|---|---|---|---|
| `/length/cm-to-mm` (슬래시 없음, 미게시) | **404 Not Found** | 없음 | `_redirects`에 슬래시 없는 규칙 없음; 301로 가지 않음 |
| `/length/cm-to-inches` (슬래시 없음, draft 게시) | **308 Permanent Redirect** | `/length/cm-to-inches/` | Cloudflare Pages가 실제 페이지의 trailing slash로 자동 308 |

### 기본 재확인 (같은 wrangler 세션)
| 요청 URL | 상태 | 비고 |
|---|---|---|
| `/length/cm-to-mm/` | **301 Moved Permanently** | `Location: /length/` (`text/plain;charset=UTF-8`) |
| `/length/` | **200 OK** | `text/html; charset=utf-8` |
| `/no-such-page/` | **404 Not Found** | `404.html` 응답, `The conversion page you were looking for doesn't exist.` 본문 확인 |
| `/length/cm-to-inches/` | **200 OK** | draft 게시 pair, H1 `Centimeter to Inch Converter` 확인 |

- wrangler 4.176.0에서 `compatibility_date` 미지정 경고가 출력됨(로컬 정적 자산/리다이렉트 검증에는 영향 없음; `_redirects` 1,446 규칙 파싱 확인).
- 실제 배포는 수행하지 않았음.

---

## 5. strict 빌드 잔여 실패 보고

- 실행: `npm run build` (strict, `QCONVERT_DRAFT`/`QCONVERT_ALLOW_GAPS` 비움) → **로컬 작업 트리에서 PASS (exit 0)**
  - pages 23, `_redirects rows: 1554`, broken 0, depth 0=1 1=21, >3=0, unreachable=0, RESULT: PASS.
  - `DRAFT_BUILD` 없음, `dist/CNAME` 없음 확인.
- **예상 `/privacy/` 1건 실패가 나타나지 않은 원인**:
  - 작업 시작 시점부터 `src/content/pages/privacy.md`가 사용자/선행 변경으로 `reviewed: false → true`로 수정되어 있었음(작업 트리 modified, 이번 작업에서 수정하지 않음).
  - 따라서 이번 로컬 빌드에서는 privacy 본문이 렌더되어 200자 이상을 만족했고 strict가 통과함.
  - 커밋 대상에서 이 `privacy.md` 변경을 제외하면(커밋 HEAD 기준 `reviewed:false`) 예상대로 `/privacy/` 1건이 strict 실패로 남는다.
- 그 외 strict 실패 항목 없음. 카테고리 `categories.json`은 전부 `reviewed:false`지만 콘텐츠 섹션만 숨겨질 뿐 페이지 본문은 200자 이상이므로 실패 조건이 아님(확인: strict `/pressure/` 1,423자).

---

## 6. 변경 파일 목록

### Phase 1.2 (선행 적용)
- 수정: `src/content/pages/about.md`, `contact.md`, `terms.md`, `sources.md` (전달 최신본 덮어쓰기)
- 신규(untracked→커밋): `src/data/content/categories.json`
- 수정: `src/pages/[category]/index.astro` (섹션 제목/순서, reviewed 게이팅, FAQPage 조건)
- 수정: `src/data/units/pressure.ts` (psf/psi/tsf)

### Phase 1.4
- 수정: `.github/workflows/deploy.yml` (`node-version: 24`, `wranglerVersion: "4.176.0"`)
- 수정: `package.json` (`engines.node >=22.19.0`, `wrangler: 4.176.0`)
- 수정: `package-lock.json` (wrangler 4.176.0 의존성)
- 신규(untracked→커밋): `src/data/content/units/*.json` (14개)
- 신규: `REPORT_phase1.4_2026-12-20.md` (본 보고서)

### 커밋 제외
- `src/content/pages/privacy.md` (`reviewed:true` 사용자/선행 변경): 이번 작업에서 수정하지 않았고 커밋에서 제외함.
- 기존 untracked 문서·zip·작업지시서·루트 전달 원본(`about.md` 등)은 커밋하지 않음.
- Phase 1.2 단독 보고서는 작성하지 않음(본 보고서에 통합).

---

## 7. 완료 기준 대조
- [x] Phase 1.2 적용 결과 기록 (파일 5개 배치, 카테고리 템플릿, psf/psi/tsf)
- [x] Node 24, `engines` 추가, wrangler 최신 4.176.0 정확 고정, `npm ci` exit 0, 빌드 재검증 PASS
- [x] 단위 73개 배치, zod 통과(definition 최소 81자, unknown 0), 단위 페이지 샘플 보고(실제 slug `kgf-cm2`)
- [x] 슬래시 없는 URL 응답 2건 기록 (`cm-to-mm` 404, `cm-to-inches` 308)
- [x] strict 잔여 실패 목록 보고 (로컬 0건, 원인은 privacy.md 선행 reviewed:true 변경 — 커밋 제외 시 `/privacy/` 1건 예상)
- [x] 보고서 1개, 브랜치 커밋만, 실제 배포 없음
