# QConvert Phase 1.3 작업 보고서 — 배포 경로 일원화 + `_redirects` 전환

- **작성일**: 2026-12-20
- **브랜치**: `feat/adsense-restructure` (master 머지·push 안 함)
- **작업지시서**: `2026-12-20_QConvert_Phase1.3_배포경로_리디렉션_작업지시서.md`
- **원칙**: 실제 배포(`wrangler deploy`) 실행 안 함, 비밀값 기록 안 함, 부수 파일 없음, 보고서 1개.

## 요약

| 항목 | 결과 |
|---|---|
| 배포 워크플로 | GitHub Pages(`withastro/action`, `actions/deploy-pages`) 제거 → Cloudflare Pages Direct Upload용 `wrangler-action@v3` + GitHub Actions로 교체. strict 빌드 → `DRAFT_BUILD` 차단 → `_redirects` 검증 → `pages deploy` (dry_run 지원) |
| CNAME | `public/CNAME`, 루트 `CNAME` 삭제. 빌드 후 `dist/CNAME` 없음 확인 |
| `_redirects` | `astro:build:done` 통합이 `dist/_redirects` 생성. dev 빌드 **1,554행**, draft 빌드 **1,446행**(게시 108쌍 제외). 슬래시 없는 형태는 미추가(2배 시 2,000행 초과) |
| 스텁/CSV 제거 | meta refresh 스텁 HTML 생성 코드 제거, `scripts/gen-redirects.mjs`, Cloudflare Bulk Redirect CSV 관련 코드·README 문구·gitignore 항목 제거 |
| verify 갱신 | `_redirects` 존재·행 수 ≤2,000·published 경로 충돌 0·모든 레거시 URL이 실제 페이지 또는 `_redirects` 중 정확히 1개·target/status 검사. 스텁 관련 로직 제거 |
| 로컬 검증 | `wrangler pages dev dist`(wrangler 4.40.0)로 301/200/404/실제 페이지 200 응답 4건 확인 |
| 빌드 | `npm run build:dev` PASS, `npm run build:draft` PASS. strict는 현재 콘텐츠 placeholder 12건 때문에 실패(Phase 1.3 범위 외 기존 미검수 콘텐츠) |

## 1. 배포 워크플로 교체 (`.github/workflows/deploy.yml`)

### 트리거/권한
- `push` to `master`, `workflow_dispatch`
- `workflow_dispatch.inputs.dry_run`: boolean, **기본 true**
- `permissions: contents: read` (GitHub Pages용 `pages: write`, `id-token: write`, `environment` 제거)
- concurrency: `deploy-cloudflare-pages` (cancel-in-progress: false)

### 단계
1. `actions/checkout@v4`
2. `actions/setup-node@v4` — **node-version 20**, npm cache
3. `npm ci`
4. `npm run build` (**strict**). env로 `QCONVERT_ALLOW_GAPS: ""`, `QCONVERT_DRAFT: ""` 명시적 비움 → 통합 검증에서 production strict로 동작
5. `dist/DRAFT_BUILD` 존재 시 `exit 1` (draft 산출물 배포 차단)
6. `dist/_redirects` 존재 확인 + 주석/빈 줄 제외 행 수를 `awk`로 계산해 `> 2000`이면 `exit 1`
7. `cloudflare/wrangler-action@v3`
   - `if: ${{ github.event_name != 'workflow_dispatch' || !inputs.dry_run }}` → `workflow_dispatch`에서 `dry_run=true`면 배포 단계만 건너뛰고 빌드·검증만 수행
   - `apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}`
   - `accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}`
   - `wranglerVersion: "4.40.0"`
   - `command: pages deploy dist --project-name=qconvert-app --branch=master`

### wrangler 버전 고정 사유
- 최신 `wrangler`(4.176.0)는 `engines.node >=22.19.0`으로, 워크플로의 Node 20과 호환되지 않는다.
- `wrangler@4.40.0`(devDependencies에 정확히 고정, `package-lock.json` 갱신)은 `node >=18.0.0`을 지원하며 `wrangler-action@v3`의 `wranglerVersion`도 `4.40.0`으로 맞췄다.
- 실제 배포(`wrangler deploy` / `pages deploy`)는 실행하지 않았다.

### GitHub Pages 제거 확인
- `withastro/action`, `actions/deploy-pages`, `actions/upload-pages-artifact`, `pages` 권한, `environment` 블록 제거.
- `public/CNAME`, 루트 `CNAME` 삭제(빌드 산출 `dist/CNAME`도 생성되지 않음 확인).

## 2. 리디렉션: 스텁 → `_redirects`

- `scripts/astro-integration.mjs`의 `astro:build:done`:
  - `dist/verify-manifest.json`의 `legacyPairs` 1,554개 중 실제 `dist/{category}/{pair}/index.html`이 없는 URL에 대해
    ```
    /{category}/{pair}/  /{category}/  301
    ```
    행을 생성해 `dist/_redirects`로 저장.
  - 스텁 HTML 생성 코드(`stubHtml`, meta refresh 파일 쓰기) 제거. 기존 `.astro/qconvert-build-manifest.json` 정리.
  - `DRAFT_BUILD` 표식 생성/제거 및 verify 실행은 유지.

### 행 수 / 슬래시 없는 형태 검토
| 빌드 | 실제 게시 pair | `_redirects` 행 수 | 슬래시 없는 형태 추가 시 |
|---|---:|---:|---:|
| dev/strict(production gating) | 0 | **1,554** | 3,108 (>2,000) |
| draft | 108 | **1,446** | 2,892 (>2,000) |
- 슬래시 없는 형태(`/{category}/{pair}`)를 모두 추가하면 2,000행을 초과하므로 **추가하지 않음**.
- 현재 행 수는 두 빌드 모두 ≤2,000.

### verify(`scripts/verify-build.mjs`) 갱신
- `dist/_redirects` 존재 확인, 행 파싱(`source target status`), 중복 source 검사, 행 수 ≤2,000 검사.
- published 페이지 경로(`pages.has(source)`)가 `_redirects` 출발 경로에 있으면 실패(충돌 0 확인).
- `_redirects` source가 레거시 변환 URL 집합 밖이면 실패.
- 모든 레거시 1,554 URL에 대해 `(실제 페이지 존재) XOR (_redirects 행 존재)` 정확히 하나인지 검사.
- 각 redirect 행의 target이 `/{category}/`, status가 `301`인지 검사.
- 깨진 내부 링크 검사에서 `_redirects` source로 향하는 링크는 301로 유효 처리.
- 출력: `_redirects rows: N`, `legacy pair coverage: 1554 URLs (published/_redirects)`; 스텁 전용 로직 제거.
- 실제 빌드 결과: dev `legacy pair coverage: 1554 URLs (0 published, 1554 _redirects)`, draft `(108 published, 1446 _redirects)`, 둘 다 `RESULT: PASS`, 충돌/누락 0.

### 제거 파일/코드
- `scripts/astro-integration.mjs`: 스텁 HTML 생성부 제거.
- `scripts/gen-redirects.mjs`: 삭제.
- `scripts/cloudflare-bulk-redirects.csv`: 삭제(직전 커밋에서 제거됨).
- `package.json`: `redirects` 스크립트 제거.
- `.gitignore`: `scripts/cloudflare-bulk-redirects.csv` 항목 제거.
- `README.md`: Cloudflare Bulk Redirect CSV 관련 한 줄 문구 제거.
- 레포 내 `cloudflare-bulk-redirects`, `gen-redirects`, `redirect-stub`, `Cloudflare Bulk Redirect` 참조 0건 확인(리포트 제외).

## 3. 로컬 검증 (`npx wrangler pages dev dist`)

실행: `npx wrangler pages dev dist --port 8788 --ip 127.0.0.1` (wrangler 4.40.0, 로그인 불필요, 실제 배포 없음)
- dev 빌드: `Parsed 1554 valid redirect rules.`
- draft 빌드: `Parsed 1446 valid redirect rules.`
- 참고: wrangler가 `compatibility_date` 미지정 경고와 함께 당일 날짜를 요청하고 로컬 런타임이 `2025-09-24`로 폴백하는 경고를 출력함(정적 자산/리디렉트 검증에는 영향 없음).

| 요청 URL | 빌드 | 결과 |
|---|---|---|
| `/length/cm-to-mm/` (미게시) | dev | `HTTP/1.1 301 Moved Permanently`, `Location: /length/`, `Content-Type: text/plain;charset=UTF-8` |
| `/length/` | dev | `HTTP 200`, `Content-Type: text/html; charset=utf-8` |
| `/no-such-page/` | dev | `HTTP/1.1 404 Not Found`, `404.html` 응답 (`<title>Page Not Found — QConvert</title>`, `noindex,nofollow`, 본문 `The conversion page you were looking for doesn't exist.`) |
| `/length/cm-to-inches/` (게시 featured) | draft | `HTTP 200`, `Content-Type: text/html; charset=utf-8` |
| `/length/cm-to-mm/` (미게시, 추가 확인) | draft | `HTTP/1.1 301 Moved Permanently`, `Location: /length/` |

## 4. 빌드 검증 결과

| 명령 | 결과 |
|---|---|
| `npm run build:dev` | **PASS (exit 0)** — pages 23, `_redirects rows: 1554`, broken 0, depth 0=1 1=21, `>3=0`, unreachable=0. 콘텐츠 placeholder gap 12건은 `CONTENT GAPS (allowed)`로 보고 |
| `npm run build:draft` | **PASS (exit 0)** — pages 272(pair 108, unit 141, category 14, home 1, guide-index 1, static 6, 404 1), `_redirects rows: 1446`, broken 0, depth 0=1 1=29 2=241, `>3=0`, unreachable=0, `DRAFT_BUILD` 생성 |
| `npm run build` (strict) | **FAIL (exit 1)** — 기술적 실패 0, 콘텐츠 placeholder 실패 12건(`/about/`, `/contact/`, `/sources/`, `/terms/`의 `[[`, `]]`, `운영자 기입`, `확인:`). strict 빌드에서 `DRAFT_BUILD` 제거, `_redirects rows: 1554` 확인 |

- strict 실패는 Phase 1.3 변경 때문이 아니라 아직 운영자 검수가 끝나지 않은 정적 페이지 placeholder 때문이다. 배포 워크플로의 strict 게이트가 의도대로 차단한다.
- `.gitignore`/`public`/`CNAME` 확인: `public`에는 `ads.txt`, `favicon.svg`, `robots.txt`만 남음.

## 5. 변경 파일 목록
- 수정: `.github/workflows/deploy.yml`, `.gitignore`, `package.json`, `package-lock.json`, `README.md`, `scripts/astro-integration.mjs`, `scripts/verify-build.mjs`
- 삭제: `CNAME`, `public/CNAME`, `scripts/gen-redirects.mjs`
- devDependency 추가: `wrangler@4.40.0`
- 참고: 작업 트리의 `src/content/pages/privacy.md` 등 다른 작업의 변경은 Phase 1.3 커밋에 포함하지 않음.

## 6. 운영자 수동 조치

1. Cloudflare → My Profile → API Tokens → Create Token → 템플릿 **"Edit Cloudflare Workers"** 또는 커스텀 권한 `Account · Cloudflare Pages · Edit`로 토큰 생성
2. Cloudflare 대시보드 오른쪽 사이드바의 **Account ID** 복사
3. GitHub 저장소 → Settings → Secrets and variables → Actions → `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` 등록
4. GitHub 저장소 → Settings → Pages → Source를 **None**(비활성화)으로 변경
5. Cloudflare Redirect Rule: `www.qconvert.app` → `https://qconvert.app` 301 (설정 완료 여부 확인)
6. 콘텐츠 검수가 끝나 strict 빌드가 통과하면 `workflow_dispatch`를 `dry_run=true`로 먼저 실행하고, 성공하면 master 머지

## 7. 완료 기준 대조
- [x] deploy.yml: strict 빌드 → DRAFT 차단 → `_redirects` 검사 → wrangler Pages 배포(dry_run 지원), GitHub Pages 단계 제거
- [x] CNAME 파일 제거(`public/CNAME`, 루트 `CNAME`)
- [x] `_redirects` 자동 생성, 스텁·CSV 코드 제거, verify 갱신
- [x] `wrangler pages dev` 응답 4건 기록(섹션 3)
- [x] 보고서 1개, 브랜치 커밋만, 실제 배포 없음
