# QConvert Phase 1.9 작업 보고서 — 로컬 직접 배포 방식 전환

- **작성일**: 2026-12-20
- **브랜치**: `feat/adsense-restructure`
- **작업지시서**: `2026-12-20_QConvert_Phase1.9_로컬직접배포_작업지시서.md`
- **원칙**: 실제 배포(`npm run deploy`) 실행 금지, master 머지 금지, 부수 파일 없음, 보고서 1개.

## 요약

| 항목 | 결과 |
|---|---|
| 로컬 배포 스크립트 | `scripts/deploy.mjs` 신규, `npm run deploy` / `npm run deploy:check` 추가 |
| strict 게이트 | `deploy:check`가 기존 dist 삭제 후 `npm run build`(strict) 실행 → 219 pages / `_redirects` 1,446 / DRAFT 없음 / broken 0 / numcheck 0 / readiness PASS 확인 |
| draft 환경 거부 | `QCONVERT_DRAFT=1` 및 `QCONVERT_ALLOW_GAPS=1` 각각 exit 1로 거부, 기존 dist 보존 |
| draft 산출물 복구 | `npm run build:draft`(287 pages, `dist/DRAFT_BUILD` 생성) 후 `npm run deploy:check` → dist 삭제·strict 재빌드(219 pages), `DRAFT_BUILD` 없음 확인 |
| GitHub 워크플로 | `deploy.yml` 삭제 → `ci.yml`(pull_request / workflow_dispatch 전용). push to master 트리거·wrangler 배포·Cloudflare secrets 참조 제거 |
| README | 로컬 배포 절차 3단계 기록 |
| wrangler 로그인 | `npx wrangler whoami` exit 0, OAuth 로그인 상태(이메일/계정 ID 마스킹). `pages (write)` 스코프 보유 |
| 실제 배포 | **미실행** (`wrangler pages deploy` 호출 없음, `npm run deploy` 미실행) |

## 1. `scripts/deploy.mjs` + npm 스크립트

`package.json`:
```json
"deploy": "node scripts/deploy.mjs",
"deploy:check": "node scripts/deploy.mjs --dry-run"
```

구현 순서(실패 시 즉시 exit 1):
1. `QCONVERT_DRAFT` 또는 `QCONVERT_ALLOW_GAPS`가 비어 있지 않은 값으로 설정돼 있으면 거부.
2. `dist/` 재귀 삭제(이전 draft·dev 산출물 제거).
3. `npm run build`(strict) 실행. 자식 프로세스 환경에서 `QCONVERT_*` 제거. (Windows에서는 `shell: true`로 npm/npx 실행하도록 처리 — 최초 실행 시 `npm.cmd` spawn 실패를 `6d6affd`에서 수정)
4. 검사: `dist/DRAFT_BUILD` 없음, `dist/_redirects` 존재, 주석/빈 줄 제외 행 수 ≤ 2,000, `dist/index.html` 존재.
5. 배포 요약 출력 + 작업 트리 tracked 미커밋 변경 검사.
   - tracked 변경이 있으면 경고 및 `--allow-dirty` 없이는 중단.
   - untracked 파일 수는 정보성으로만 출력(작업지시서·보고서 등 비차단).
   - 요약 항목: pages(html), `_redirects` rows, git branch, git commit(short/full), git subject, uncommitted tracked changes, untracked count.
6. `--dry-run`이면 여기서 종료. 아니면 `--yes`가 없을 때 콘솔 `deploy to production? (y/N)` 확인(기본 N, `y`/`yes`만 진행).
7. `npx wrangler pages deploy dist --project-name=qconvert-app --branch=master --commit-hash=<full hash> --commit-message="<subject>"` 실행.

지원 플래그: `--dry-run`, `--yes`, `--allow-dirty`.

## 2. GitHub 워크플로 — CI 전용 전환

- `.github/workflows/deploy.yml` 삭제, `.github/workflows/ci.yml` 신규.
- 트리거: `pull_request`, `workflow_dispatch`만 유지 (`push` to master 제거).
- 단계:
  1. `actions/checkout@v4`
  2. `actions/setup-node@v4` (`node-version: 24`, `cache: npm`)
  3. `npm ci`
  4. `npm run build` (strict, `QCONVERT_*` 빈 값)
  5. `dist/DRAFT_BUILD` 존재 시 실패
  6. `dist/_redirects` 존재 및 행 수 ≤ 2,000 검사
- `wrangler-action`, `cloudflare/wrangler-action`, `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, GitHub Pages 배포 관련 참조 0건 확인.
- 결과: master에 머지해도 GitHub Actions에서는 검증만 수행하고 배포하지 않음. 배포는 로컬 `npm run deploy`만 가능.

## 3. README 배포 절차

`README.md` 상단에 추가:
```markdown
## Deploy (local direct upload)

1. First time only: `npx wrangler login`
2. Dry-run gate: `npm run deploy:check`
3. Deploy to production: `npm run deploy`
```

## 4. 검증 결과

### 4-1. `npm run deploy:check` (dry-run) — 요약 출력 전문
```text
=== DEPLOY SUMMARY ===
pages (html): 219
_redirects rows: 1446
git branch: feat/adsense-restructure
git commit: 6d6affd (6d6affdc97483e7886c6f44652387a64f55ab2ea)
git subject: Phase 1.9: fix cross-platform npm/npx spawn in deploy script
uncommitted tracked changes: no
untracked files (not blocking): 32
======================
deploy: --dry-run — skipping confirmation and upload.
```
- exit 0. 앞선 strict 빌드 출력 요약: `pages total: 219`, `_redirects rows: 1446`, `broken internal links: 0`, `numcheck: checked 57 statements, excluded 16, errors 0`, `READINESS PASS`, `RESULT: PASS`.

### 4-2. 환경변수 설정 시 거부
```text
$ QCONVERT_DRAFT=1 npm run deploy:check
deploy: refusing to deploy with QCONVERT_DRAFT set (strict production build required)
EXIT: 1

$ QCONVERT_ALLOW_GAPS=1 npm run deploy:check
deploy: refusing to deploy with QCONVERT_ALLOW_GAPS set (strict production build required)
EXIT: 1
```
- 두 경우 모두 즉시 거부되어 기존 `dist/index.html`, `dist/_redirects`가 그대로 보존됨을 확인.

### 4-3. `build:draft` 후 `deploy:check` — draft 산출물 제거·strict 재빌드
```text
$ npm run build:draft
... 287 page(s) built ... RESULT: PASS (exit 0)
$ ls dist/DRAFT_BUILD
-rwxrwxrwx 1 somebody somegroup 83 Dec 20 22:01 dist/DRAFT_BUILD

$ npm run deploy:check
... 219 page(s) built ... RESULT: PASS (exit 0)
=== DEPLOY SUMMARY ===
pages (html): 219
_redirects rows: 1446
git branch: feat/adsense-restructure
git commit: 6d6affd (6d6affdc97483e7886c6f44652387a64f55ab2ea)
git subject: Phase 1.9: fix cross-platform npm/npx spawn in deploy script
uncommitted tracked changes: no
untracked files (not blocking): 32
======================
deploy: --dry-run — skipping confirmation and upload.

$ ls dist/DRAFT_BUILD
ls: cannot access 'dist/DRAFT_BUILD': No such file or directory
```
- `dist/` 삭제 후 strict 재빌드되어 `DRAFT_BUILD` 표식이 사라짐 확인. `dist/index.html`, `dist/_redirects`(1,446행) 존재.

### 4-4. `npx wrangler whoami` (마스킹)
```text
⛅️ wrangler 4.176.0
Getting User settings...
👋 You are logged in with an OAuth Token, associated with the email [MASKED_EMAIL].
🔐 Credentials are stored in: C:\Users\opoqo\AppData\Roaming\xdg.config\.wrangler\config\default.toml
┌────────────────────────────────┬──────────────────────────────────┐
│ Account Name                   │ Account ID                       │
├────────────────────────────────┼──────────────────────────────────┤
│ [MASKED_EMAIL]'s Account       │ [MASKED_ID]                      │
└────────────────────────────────┴──────────────────────────────────┘
Token Permissions:
- account (read), user (read), pages (write), workers (write), ...
WARNING: Wrangler is missing some expected Oauth scopes (k2.read, k2.write, billing:write).
```
- exit 0. Pages 배포에 필요한 `pages (write)`는 포함되어 있음. 이메일·계정 ID는 마스킹하여 기록.
- 로컬 실행으로 생성된 `.wrangler/` 디렉터리는 검증 후 삭제함.

## 5. 변경 파일 목록
- 신규: `scripts/deploy.mjs`, `.github/workflows/ci.yml`, `REPORT_phase1.9_2026-12-20.md`
- 삭제: `.github/workflows/deploy.yml`
- 수정: `package.json` (`deploy`, `deploy:check`), `README.md` (로컬 배포 절차)
- 커밋: `63167cb` (스크립트/워크플로/README), `6d6affd` (Windows spawn 수정) + 본 보고서 커밋
- push: `origin feat/adsense-restructure` (master 미변경)

## 6. 완료 기준 대조
- [x] `deploy.mjs`, `deploy`·`deploy:check` 스크립트
- [x] 워크플로 `ci.yml` CI 전용 전환(push 배포 제거, secrets/배포 단계 제거)
- [x] README 배포 절차 3단계
- [x] 검증 기록: deploy:check 요약, env 거부 2종, draft 후 deploy:check, wrangler whoami 마스킹
- [x] 보고서 1개, feature 브랜치 커밋·push, 실제 배포 없음
