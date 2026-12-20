# QConvert Phase 1.10 / 1.11 작업 보고서 - Markdown 본문 타이포그래피 적용 + 화면 검증

- **작성일**: 2026-12-20
- **브랜치**: `master` (커밋·push, 실제 배포 없음)
- **작업지시서**: `2026-12-20_QConvert_Phase1.11_본문타이포그래피_작업지시서.md`
- **선행 처리**: Phase 1.10(deploy 스크립트 Windows 인자 수정)을 함께 반영·기록
- **원칙**: 콘텐츠 문구 무수정, 캡처 이미지는 저장소 밖 임시 폴더에 저장 후 삭제, 보고서 1개만 추가.

## 요약

| 항목 | 결과 |
|---|---|
| Typography 플러그인 | `@tailwindcss/typography@0.5.20` 추가, `tailwind.config.mjs` plugins 등록 |
| Markdown 렌더 영역 | 정적 페이지 6개(`StaticPage.astro`)·가이드 15개(`guides/[slug].astro`) 모두 `prose prose-slate max-w-none` 확인 |
| 표 처리 | rehype 플러그인으로 `<table>`을 `<div class="table-scroll overflow-x-auto">`로 래핑, 숫자 셀 `.uc-nowrap` |
| prose 조정 | H2 18px/600, 링크 brand-700 + underline, 문단 16px margin 16px, 표 테두리·헤더 배경·패딩, 목록 기호 |
| JSON 콘텐츠 섹션 | H2 18px/600, 섹션 간격(`mt-8`/`space-y-7`) 확인 - 문단/제목 문제 없음, 추가 수정 없음 |
| 다크 모드 | 사이트에 다크 모드 없음(`color-scheme: light`) - `dark:prose-invert` 미적용 |
| 화면 검증 | 10페이지 × 2폭(1280/390) = 20장 캡처·직접 확인, 전 항목 OK/N/A |
| `npm run deploy:check` | **PASS (exit 0)** - 219 pages, `_redirects` 1,446행, strict build PASS |
| 실제 배포 | 미실행 |

## Phase 1.10 선행 수정 - deploy Windows 인자 처리

**원인**: 기존 `scripts/deploy.mjs`가 Windows에서 `shell: true`로 `npm.cmd`/`npx`를 실행했다. `--commit-message=<subject>`에 공백이 포함되면 `cmd.exe`가 인자를 분리해 커밋 메시지가 깨질 수 있었다.

**수정**:
- strict 빌드: Windows에서는 `process.execPath` + `npm-cli.js`(`<node dir>/node_modules/npm/bin/npm-cli.js`)로 `npm run build` 실행, 셸 미사용.
- 업로드: `process.execPath` + 로컬 `node_modules/wrangler/bin/wrangler.js`로 `pages deploy dist --project-name=qconvert-app --branch=master --commit-hash=... --commit-message=...` 실행. 인자를 배열로 전달해 공백·특수문자를 그대로 보존.
- POSIX에서는 기존 `npm` 직접 실행 경로 유지.
- 확인: `node node_modules/wrangler/bin/wrangler.js --version` -> `4.176.0` (exit 0). 실제 업로드 단계는 배포 금지 원칙에 따라 실행하지 않았고, 아래 `npm run deploy:check` PASS로 빌드 단계 Windows 실행 경로를 검증했다.

## Phase 1.11 수정 내용

### 1. 의존성·설정

- `package.json`: devDependencies에 `@tailwindcss/typography: ^0.5.20` 추가 (`package-lock.json` 갱신).
- `tailwind.config.mjs`: `import typography from '@tailwindcss/typography'`, `plugins: [typography]`.
- `astro.config.mjs`: `markdown: { rehypePlugins: [rehypeWrapTables] }`.
- `src/lib/rehype-wrap-tables.mjs` 신규:
  - Markdown 표를 `div.table-scroll.overflow-x-auto`로 래핑.
  - 숫자가 포함된 짧은 셀(값·단위 열)에 `uc-nowrap` 클래스 부여.

### 2. 본문 스타일 (`src/styles/global.css`)

- `.prose`: `max-width: none`, 본문 색 `#334155`, `line-height: 1.7`.
- H2: `font-size: 18px`(1.125rem), `line-height: 28px`, `font-weight: 600`, `margin-top: 40px`, `margin-bottom: 12px` - 기존 카테고리/쌍 페이지의 `text-lg font-semibold`와 동일.
- H3: `16px/600`, 상단 여백 28px.
- 문단: `font-size: 16px`, `line-height: 27.2px`, `margin: 16px 0`.
- 링크: `color: #1d4ed8`(rgb(29, 78, 216)), `text-decoration: underline`, `text-underline-offset: 2px`, 방문 링크도 같은 색(구분 없음).
- 목록: `ul` disc / `ol` decimal, `padding-left: 1.5rem`, `li` 간격 0.35rem, marker 색 `#64748b`.
- 표: `border-collapse`, 셀 `1px solid #e2e8f0`, 패딩 `8px 12px`, `thead` 배경 `#f8fafc`, 헤더 `font-weight: 600`; `.uc-nowrap`는 `white-space: nowrap`.
- 테이블 래퍼: `max-width: 100%`, `overflow-x: auto`, `-webkit-overflow-scrolling: touch`.
- 코드/인용/구분선: inline code 배경 `#f1f5f9`(Typography 기본 backtick 제거), pre 배경/스크롤, blockquote 좌측 보더, hr 색상.

### 3. Markdown 래퍼 확인

- `src/components/StaticPage.astro:34`: `<article class="container-page prose prose-slate max-w-none py-10">` - about/contact/privacy/terms/disclaimer/sources 6개 공통 적용 확인.
- `src/pages/guides/[slug].astro:81`: `<div class="prose prose-slate mt-6 max-w-none">` - 가이드 15개 적용 확인.
- JSON 콘텐츠 섹션(카테고리/쌍/단위): 기존 `<h2 class="text-lg font-semibold">` = 18px/600으로 prose H2 기준과 동일하고, `mt-8`/`space-y-7` 등으로 섹션 간격이 확보되어 있어 별도 수정하지 않음.

## 화면 검증

### 방법

- strict 빌드 결과 `dist/`를 `npx wrangler pages dev dist --port 8788 --ip 127.0.0.1`로 로컬 서빙.
- 관리 Chromium(헤드리스)으로 10페이지 × 2폭(1280×900, 390×900) full-page 캡처 및 `getComputedStyle` 측정.
- 캡처 이미지 20장은 저장소 밖 `%TEMP%\\qconvert-typo-shots`에 저장해 contact sheet로 직접 확인한 뒤 삭제.

### 판정표 (10페이지 × 2폭)

각 페이지 공통 판정 항목: **H2 구분 / 문단 간격 / 링크 식별 / 표 테두리·헤더 / 모바일 표 가로 스크롤(본문 비overflow) / 목록 기호**.

| 페이지 | 폭 | H2 (`font-size`/`font-weight`) | 문단 `margin` | 링크 `color` / `text-decoration` | 표·모바일 | 목록 기호 | 판정 |
|---|---:|---|---|---|---|---|---|
| `/privacy/` | 1280 | 18px / 600 (top 40, bottom 12) | 16px/16px, line-height 27.2px | rgb(29,78,216) / underline (offset 2px) | N/A | N/A | OK |
| `/privacy/` | 390 | 18px / 600 (top 40, bottom 12) | 16px/16px | rgb(29,78,216) / underline | N/A | N/A | OK |
| `/about/` | 1280 | 18px / 600 (40/12) | 16px/16px | rgb(29,78,216) / underline | N/A | disc | OK |
| `/about/` | 390 | 18px / 600 (40/12) | 16px/16px | rgb(29,78,216) / underline | N/A | disc | OK |
| `/sources/` | 1280 | 18px / 600 (40/12) | 16px/16px | rgb(29,78,216) / underline | 1px `#e2e8f0`, thead `#f8fafc`, pad 8/12px, numeric nowrap | disc | OK |
| `/sources/` | 390 | 18px / 600 (40/12) | 16px/16px | rgb(29,78,216) / underline | 래퍼 `overflow-x:auto`; scroll 676 / client 358, body 390 유지 | disc | OK |
| `/terms/` | 1280 | 18px / 600 (40/12) | 16px/16px | rgb(29,78,216) / underline | N/A | disc | OK |
| `/terms/` | 390 | 18px / 600 (40/12) | 16px/16px | rgb(29,78,216) / underline | N/A | disc | OK |
| `/guides/unit-weight-vs-density-geotechnical/` | 1280 | 18px / 600 (40/12) | 16px/16px | N/A (본문 링크 없음) | 1px `#e2e8f0`, thead `#f8fafc`, pad 8/12px, numeric nowrap (표 2개) | disc | OK |
| `/guides/unit-weight-vs-density-geotechnical/` | 390 | 18px / 600 (40/12) | 16px/16px | N/A | 래퍼 `overflow-x:auto`; scroll 358 / client 358, body 390 | disc | OK |
| `/guides/stress-units-structural-design/` | 1280 | 18px / 600 (40/12) | 16px/16px | N/A | 표 테두리·헤더·패딩 OK, numeric nowrap | disc | OK |
| `/guides/stress-units-structural-design/` | 390 | 18px / 600 (40/12) | 16px/16px | N/A | 래퍼 `overflow-x:auto`; scroll 502 / client 358, body 390 | disc | OK |
| `/guides/knots-mph-kmh/` | 1280 | 18px / 600 (40/12) | 16px/16px | N/A | 표 테두리·헤더·패딩 OK, numeric nowrap | N/A | OK |
| `/guides/knots-mph-kmh/` | 390 | 18px / 600 (40/12) | 16px/16px | N/A | 래퍼 `overflow-x:auto`; scroll 358 / client 358, body 390 | N/A | OK |
| `/pressure/` | 1280 | 18px / 600 (mt 0, mb 0) | 14px, top 8px / bottom 0, 섹션 간격 유지 | N/A | JSON 표는 기존 컴포넌트 유지, body overflow 없음 | disc | OK |
| `/pressure/` | 390 | 18px / 600 | 14px, top 8px / bottom 0 | N/A | body 390, 가로 overflow 없음 | disc | OK |
| `/pressure/kgf-cm2-to-mpa/` | 1280 | 18px / 600 (top 0, bottom 8) | 14px, margin 0 / 섹션 간격 28px(`space-y-7`) | N/A | Quick Table 기존 컴포넌트 유지, body overflow 없음 | N/A(관련 링크 그리드) | OK |
| `/pressure/kgf-cm2-to-mpa/` | 390 | 18px / 600 (0/8) | 14px, 섹션 28px | N/A | body 390, 가로 overflow 없음 | N/A | OK |
| `/density/units/kn-m3/` | 1280 | 18px / 600 (top 0, bottom 8) | 14px, margin 0 / 섹션 28px | N/A | 기존 컴포넌트 표, body overflow 없음 | N/A(관련 링크 그리드) | OK |
| `/density/units/kn-m3/` | 390 | 18px / 600 (0/8) | 14px, 섹션 28px | N/A | body 390, 가로 overflow 없음 | N/A | OK |

### 캡처 확인 요약

- 정적 4페이지(privacy/about/sources/terms): H2가 본문보다 명확히 크고 굵게 구분됨, 문단 간격 확보, 링크 파랑+밑줄로 식별됨, 목록 기호 표시.
- 가이드 3페이지: H2 구분, 표 테두리·헤더 배경·셀 패딩 확인. 390px에서 `/sources/`·`/guides/stress-units-structural-design/` 표는 래퍼 내부에서 가로 스크롤되고 문서 폭은 390px로 유지됨(body overflow 없음).
- JSON 콘텐츠 3페이지: 카테고리/쌍/단위 모두 H2 18px/600, 섹션 간격 유지, 모바일 가로 overflow 없음.
- 전 20건 `document.documentElement.scrollWidth === viewport width` 확인.

## 빌드·배포 게이트 검증

- Strict build: `npm run build` -> PASS, 219 pages (`unit 73`, `pair 108`, `guide 15`, `category 14`, `home 1`, `guide-index 1`, `static 6`, `404 1`), broken internal links 0, numcheck `checked 57 / excluded 16 / errors 0`, `READINESS PASS`.
- `npm run deploy:check` -> **PASS (exit 0)**:

```text
=== DEPLOY SUMMARY ===
pages (html): 219
_redirects rows: 1446
git branch: master
git commit: 778473f (778473f9f55dc2c641e9af12e68beee340d07ead)
git subject: Phase 1.10/1.11: Markdown typography styling and Windows deploy argument fix
uncommitted tracked changes: no
untracked files (not blocking): 33
======================
deploy: --dry-run — skipping confirmation and upload.
```

- 임시 캡처 폴더·contact sheet·로컬 서버(`wrangler pages dev`)·`.wrangler` 정리 완료.

## 변경 파일

- 수정: `package.json`, `package-lock.json`, `tailwind.config.mjs`, `astro.config.mjs`, `src/styles/global.css`, `scripts/deploy.mjs` (Phase 1.10)
- 신규: `src/lib/rehype-wrap-tables.mjs`, `REPORT_phase1.11_2026-12-20.md`
- 콘텐츠 문구 파일 변경 없음.

## 완료 기준

- [x] typography 적용(정적 6, 가이드 15), JSON 섹션 점검
- [x] 10페이지 × 2폭 캡처 판정표 전부 OK, computed style 기록
- [x] `npm run deploy:check` PASS, master 커밋·push 예정, 실제 배포 없음
- [x] 보고서 1개

---

**운영자: `npm run deploy` 실행**
