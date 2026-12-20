# Phase 1 구조개편 작업 보고서 — 2026-12-20

- **브랜치**: `feat/adsense-restructure` (master 미반영, push 안 함)
- **작업 범위**: `2026-12-20_QConvert_Phase1_구조개편_작업지시서.md`
- **원칙 준수**: 기존 `dev-server.*.log`, `dev-server.pid` 미변경. 콘텐츠 본문(설명문·가이드·FAQ) 미작성. 임시 파일 없음.

---

## 1. 변경 파일 목록

### 수정 (15)
| 파일 | 내용 |
|---|---|
| `astro.config.mjs` | sitemap filter로 `verify-manifest.json` 제외 |
| `package.json` | `build`, `build:strict`, `build:draft`, `verify`, `redirects` 스크립트 추가 |
| `src/types/units.ts` | `UnitContent`, `CategoryContent`, `ContentSource` 추가; `Unit.content`, `Category.content` 슬롯 추가 |
| `src/layouts/BaseLayout.astro` | 모바일 `<details>` 햄버거 메뉴, 헤더/푸터 메뉴 갱신, canonical 통일, 404 canonical 미출력, Organization JSON-LD, 페이지별 visible breadcrumb, 기본 BreadcrumbList 제거 |
| `src/layouts/ConversionLayout.astro` | `breadcrumbs`/`schemas`를 BaseLayout으로 전달, 중복 nav 제거 |
| `src/lib/schema.ts` | `breadcrumbSchema`, `organizationSchema`, `webSiteSchema`(SearchAction은 searchUrl 있을 때만), `articleSchema`, `unitUrl`, `schemaToString` escape 추가 |
| `src/lib/pages.ts` | 템플릿 FAQ를 최대 1문항으로 축소, 미사용 변수 정리 |
| `src/components/RelatedConversions.astro` | props를 `{label, href}`로 변경; `{From name} to {To name}` 표시 |
| `src/components/SearchBox.tsx` | 미사용 `Unit` import 제거 |
| `src/pages/index.astro` | WebSite JSON-LD, 검색/인기 링크를 게시된 featured 쌍으로 제한 |
| `src/pages/[category]/index.astro` | 카테고리 가이드 템플릿: 전체 단위 변환기, 단위표(단위 페이지 링크), common conversions, gated content 섹션, breadcrumb |
| `src/pages/[category]/[pair].astro` | featuredPairs + reviewed 게이팅, featured 콘텐츠 섹션/tableValues/FAQ 치환, FAQPage는 직접 작성 FAQ만, Related 링크 이름 표시 |
| `src/pages/about.astro` | breadcrumb/schema, canonical 기본값 사용, "no tracking cookies" 모순 문구 수정 |
| `src/pages/privacy.astro` | meta description 수정, AdSense/제3자 쿠키/Google Ads Settings/Cloudflare Web Analytics/Google Fonts/시행일/contact 링크 초안 작성 (**운영자 검토 필요**) |
| `src/pages/404.astro` | canonical 미출력 |

### 신규
| 파일 | 내용 |
|---|---|
| `src/data/featuredPairs.ts` | FeaturedPair 스키마 + 후보 200개(100 seed × 양방향), 콘텐츠 필드 비움 |
| `src/lib/buildMode.ts` | `QCONVERT_DRAFT` 감지, `SITE_URL` |
| `src/lib/publish.ts` | 단위/쌍 게시 게이팅 헬퍼 (`isUnitPublished`, `isPairPublished`, `getPublishedFeaturedPairs`) |
| `src/content.config.ts` | Astro Content Collection `guides` 스키마 (`glob` loader, frontmatter 검증) |
| `src/content/guides/*.md` (15개) | 기획안 2-3-E 15개 주제의 `draft: true` 빈 stub (title만, 본문 없음) |
| `src/pages/[category]/units/[unit].astro` | 단위 페이지 템플릿 (`reviewed === true` 또는 draft 빌드에서만 생성) |
| `src/pages/guides/index.astro` | 가이드 목록 (`draft !== true`만) |
| `src/pages/guides/[slug].astro` | 가이드 상세 (Article JSON-LD, 작성자/날짜/관련 링크) |
| `src/pages/contact.astro`, `terms.astro`, `disclaimer.astro`, `sources.astro` | 정적 페이지 골격 (H1만, 본문은 운영자 작성) |
| `src/pages/verify-manifest.json.ts` | 빌드 검증용 게시 상태 manifest 엔드포인트 (verify 스크립트가 읽고 dist에서 삭제, sitemap 제외) |
| `scripts/verify-build.mjs` | 빌드 검증 스크립트 |
| `scripts/run-build.mjs` | `build:draft`용 빌드 래퍼 |
| `scripts/gen-redirects.mjs` | 제거 쌍 Cloudflare Bulk Redirects CSV 생성기 |
| `scripts/cloudflare-bulk-redirects.csv` | 제거 쌍 1,354건 (커밋 대상, 헤더 없음) |

### 미변경/미커밋
- 기존 untracked 문서(`REPORT_adsense_code_audit_2026-12-20.md`, 작업지시서, docx, `~$...docx`, `.opencode` 로그 등)는 건드리지 않음. Phase 1 커밋에는 포함하지 않음.

---

## 2. 작업 항목별 결과

### 1. 기술 결함 수정
| # | 결과 |
|---|---|
| 1-1 | 모바일 `<details>` 메뉴 추가 (`sm:hidden`). Home / Guides / About / 14개 Categories 노출. JS 불필요. 브라우저 390px 실측: desktop nav `display:none`, details `block`, summary 클릭 후 `open=true`, nav 17개 링크 표시, About 클릭 시 `/about/` 이동 확인 |
| 1-2 | 헤더: Home, Categories▾, Guides, About. 푸터 Site: About, Contact, Privacy, Terms, Disclaimer, Sources |
| 1-3 | Related 링크 텍스트 `{From name} to {To name}`로 변경 (slug 제거) |
| 1-4 | 카테고리 All Units 표를 단위 페이지 링크로 변경. 게시되지 않은(reviewed !== true, 비-draft) 단위는 링크 대신 텍스트로 표시해 깨진 링크 방지. draft 빌드에서는 141개 전부 링크 |
| 1-5 | canonical을 BaseLayout의 `site + Astro.url.pathname`(끝 슬래시 보장)으로 통일. about/privacy 슬래시 누락 해소, 404는 canonical 미출력 |
| 1-6 | BaseLayout 기본 BreadcrumbList 제거. 페이지별 부여; 전 페이지 BreadcrumbList 1개 이하 (verify 통과) |
| 1-7 | Organization 전 페이지 BaseLayout 출력, 홈 WebSite 출력(SearchAction은 검색 URL 미보유로 생략), 가이드 Article 출력(author, datePublished, dateModified) — draft:false 1건 임시 빌드로 Article JSON-LD 생성 확인 후 draft:true 원복 |
| 1-8 | 보이는 breadcrumb: pair(기존), category, unit, guides index/detail, about/privacy/contact/terms/disclaimer/sources에 표시. 홈/404 제외 |

### 2. 데이터 스키마
- `UnitContent { definition?, history?, usage?, sources?, reviewed? }` 추가; 141개 단위 데이터 파일에 content 필드는 채우지 않음.
- `FeaturedPair` 스키마 + `src/data/featuredPairs.ts` 후보 200개 (콘텐츠 필드 비움, `reviewed` 미지정 = false). 후보 표는 섹션 5.
- `CategoryContent { whatIs?, siBase?, systems?, whereUsed?, mistakes?, faq?, sources?, reviewed? }` 추가; 14개 카테고리 content 비움.
- Guides 컬렉션 + 15개 `draft: true` 빈 stub 생성. `draft: true`는 production/draft 빌드 모두 제외 (`draft !== true` 조건). 본문 없음.

### 3. 페이지 구조
- `/{category}/`: Converter(카테고리 전 단위 조합) + Overview/SI base/Unit systems/Where used/Common mistakes/FAQ/Sources(content 있을 때만) + All Units 표(단위 링크) + Common Conversions(featured 게시 쌍) + Related Categories.
- `/{category}/units/{unit}/`: `reviewed === true` 또는 `--draft` 빌드에서 생성. H1, Converter, definition/history/usage(content 있을 때만), Equivalents 표, Related Conversions, Sources.
- `/{category}/{pair}/`: `featuredPairs`에 있고 `reviewed === true`(또는 draft)일 때만 생성. 기존 블록 유지 + context/worked example/mental math/pitfall/tableValues/FAQ. 템플릿 FAQ 최대 1문항, authored FAQ가 있으면 대체. authored example이 있으면 HowTo 대신 Worked Example. FAQPage JSON-LD는 authored FAQ가 있을 때만.
- `/guides/`, `/guides/{slug}/`: `draft !== true`만 생성. `/guides/`는 항상 생성(게시 가이드 0개면 안내 문구).
- `/contact/`, `/terms/`, `/disclaimer/`, `/sources/`: H1 골격만 생성 (본문 0). `/privacy/`는 초안 작성(본문 1,277자). `npm run build:strict`에서 본문 200자 미만 4건으로 실패하도록 게이트 동작 확인 — **운영자 본문 작성 전 배포 금지**.

### 4. Privacy 초안 (운영자 검토 필요)
- meta description에서 `no tracking cookies` 삭제.
- 본문에 Google AdSense 제3자 광고 쿠키, 맞춤 광고 해제 `https://adssettings.google.com`, 제3자 공급업체 쿠키 설명 `https://policies.google.com/technologies/ads`, Cloudflare Web Analytics (Cloudflare Insights), Google Fonts, 시행일 `December 20, 2026`, `/contact/` 링크 추가.
- About의 "No accounts, no tracking cookies" 문구도 사실관계 일치를 위해 Privacy 링크 문구로 수정함 (운영자 확인 필요).

### 5. 제거 변환쌍 리디렉션
- 방식 **(a) Cloudflare Bulk Redirects CSV** 선택 (GitHub Pages 서버 리디렉션 불가).
- `scripts/gen-redirects.mjs` 실행 결과: 레거시 변환쌍 **1,554**, featured 후보 유지 **200**, **제거 리디렉션 1,354건**.
- 산출물 `scripts/cloudflare-bulk-redirects.csv`: 1,354행, 헤더 없음 (Cloudflare Bulk Redirects CSV 규격), 각 행 `https://qconvert.app/{category}/{pair}/,https://qconvert.app/{category}/,301,true,false,false`.
- sitemap은 실제 생성 페이지만 포함(빌드 후 확인, `verify-manifest.json` 제외).

### 6. 빌드 검증 `scripts/verify-build.mjs`
구현 검사: placeholder 텍스트(`TODO`, `lorem`, `PLACEHOLDER`, `undefined`, `null`), reviewed/draft 게이팅 위반, 정적 5페이지 200자 미만, 깨진 내부 링크, 홈 기준 BFS 3클릭 초과/도달 불가, canonical 불일치(404 canonical 금지 포함), BreadcrumbList 2개 이상. 출력: 페이지 유형별 수, 템플릿(pair):서술형(home+category+unit+guide+static) 비율, 클릭 깊이 분포.
- `npm run build` = `astro check && astro build && node scripts/verify-build.mjs --allow-content-gaps`: **exit 0**, 콘텐츠 부족 4건은 `CONTENT GAPS`로 명시 보고.
- `npm run build:strict` = `verify-build.mjs` without allow flag: **exit 1**, 실패 4건 모두 `/contact/ 7자`, `/terms/ 10자`, `/disclaimer/ 10자`, `/sources/ 21자` (<200) — Phase 1 예상 게이트 실패.
- `npm run build:draft` = `QCONVERT_DRAFT=1 astro build` + `verify-build.mjs --draft --allow-content-gaps`: **exit 0**.
- 운영 배포 전 조치: `package.json`의 `build`에서 `--allow-content-gaps`를 제거하거나 `npm run build:strict`가 통과하도록 정적 페이지 본문을 채워야 함.

---

## 3. 빌드 결과 수치

### Production (`npm run build`, 2026-12-20)
```text
astro check: 0 errors, 0 warnings, 3 hints
pages total: 23
  404: 1, home: 1, category: 14, unit: 0, pair: 0,
  guide-index: 1, guide: 0, static: 6
template pages (pair): 0
narrative pages: 21
template:narrative ratio: 0.00 : 1
click depth: 0=1 1=21 2=0 3=0 >3=0 unreachable=0
internal references: anchors=1408 assets=69
broken internal links: 0
CONTENT GAPS (allowed): /contact/ 7, /terms/ 10, /disclaimer/ 10, /sources/ 21 chars
RESULT: PASS (exit 0)
```

### Draft preview (`npm run build:draft`)
```text
pages total: 364
  404: 1, home: 1, category: 14, unit: 141, pair: 200,
  guide-index: 1, guide: 0, static: 6
template pages (pair): 200
narrative pages: 162
template:narrative ratio: 1.23 : 1
click depth: 0=1 1=29 2=333 3=0 >3=0 unreachable=0
internal references: anchors=25433 assets=1092
broken internal links: 0
RESULT: PASS (exit 0)
```
- draft 빌드는 `reviewed` 무시로 200개 pair + 141개 unit 생성. `draft: true` 가이드는 스펙대로 제외(0개). 가이드 상세 템플릿은 `gauge-vs-absolute-pressure.md`를 임시 `draft: false`로 빌드해 1페이지 생성·Article JSON-LD 확인 후 `draft: true`로 원복.
- 모바일 메뉴는 `astro preview` 로컬 서버 + Chromium 390×844 viewport에서 실제 클릭 동작 확인.

### Strict 검증 (`npm run build:strict`)
- `RESULT: FAIL (exit 1)` — 실패는 정적 4페이지 본문 200자 미만뿐이며 기술 실패(깨진 링크, 3클릭 초과, canonical, 중복 breadcrumb, placeholder) 0건.

---

## 4. 후보 선정 기준 및 featured 후보 200개

**선정 기준**
1. 현재 홈 Popular 8개 (양방향 포함) — 8 directed.
2. 각 카테고리 허브의 기존 Popular 링크(첫 단위 → `units[1..6]`) 그대로 포함 — 76 directed (홈 Popular와 중복 2개 제외).
3. 카테고리별 상위 수요 쌍(일상·공학 실무 빈도 기준) + 각 seed의 역방향 — 116 directed.
4. 총 200 directed pairs (100 seeds × 2 방향). 모든 콘텐츠 필드(`context`, `example`, `shortcut`, `pitfall`, `tableValues`, `faq`, `reviewed`) 비움. 최종 확정은 운영자.

| # | 카테고리 | From | To | URL | 선정 기준 |
|---:|---|---|---|---|---|
| 1 | angle | `deg` | `rad` | `/angle/degree-to-radian/` | 카테고리 허브 Popular |
| 2 | angle | `rad` | `deg` | `/angle/radian-to-degree/` | 카테고리 상위 수요(양방향) |
| 3 | angle | `deg` | `gon` | `/angle/degree-to-gon/` | 카테고리 허브 Popular |
| 4 | angle | `gon` | `deg` | `/angle/gon-to-degree/` | 카테고리 상위 수요(양방향) |
| 5 | angle | `deg` | `arcmin` | `/angle/degree-to-arcmin/` | 카테고리 허브 Popular |
| 6 | angle | `arcmin` | `deg` | `/angle/arcmin-to-degree/` | 카테고리 상위 수요(양방향) |
| 7 | angle | `deg` | `arcsec` | `/angle/degree-to-arcsec/` | 카테고리 허브 Popular |
| 8 | angle | `arcsec` | `deg` | `/angle/arcsec-to-degree/` | 카테고리 상위 수요(양방향) |
| 9 | area | `mm2` | `cm2` | `/area/mm2-to-cm2/` | 카테고리 허브 Popular |
| 10 | area | `cm2` | `mm2` | `/area/cm2-to-mm2/` | 카테고리 상위 수요(양방향) |
| 11 | area | `mm2` | `m2` | `/area/mm2-to-m2/` | 카테고리 허브 Popular |
| 12 | area | `m2` | `mm2` | `/area/m2-to-mm2/` | 카테고리 상위 수요(양방향) |
| 13 | area | `mm2` | `km2` | `/area/mm2-to-km2/` | 카테고리 허브 Popular |
| 14 | area | `km2` | `mm2` | `/area/km2-to-mm2/` | 카테고리 상위 수요(양방향) |
| 15 | area | `mm2` | `ha` | `/area/mm2-to-ha/` | 카테고리 허브 Popular |
| 16 | area | `ha` | `mm2` | `/area/ha-to-mm2/` | 카테고리 상위 수요(양방향) |
| 17 | area | `mm2` | `in2` | `/area/mm2-to-in2/` | 카테고리 허브 Popular |
| 18 | area | `in2` | `mm2` | `/area/in2-to-mm2/` | 카테고리 상위 수요(양방향) |
| 19 | area | `mm2` | `ft2` | `/area/mm2-to-ft2/` | 카테고리 허브 Popular |
| 20 | area | `ft2` | `mm2` | `/area/ft2-to-mm2/` | 카테고리 상위 수요(양방향) |
| 21 | density | `kgm3` | `gcm3` | `/density/kg-m3-to-g-cm3/` | 카테고리 허브 Popular |
| 22 | density | `gcm3` | `kgm3` | `/density/g-cm3-to-kg-m3/` | 카테고리 상위 수요(양방향) |
| 23 | density | `kgm3` | `gml` | `/density/kg-m3-to-g-ml/` | 카테고리 허브 Popular |
| 24 | density | `gml` | `kgm3` | `/density/g-ml-to-kg-m3/` | 카테고리 상위 수요(양방향) |
| 25 | density | `kgm3` | `tm3` | `/density/kg-m3-to-t-m3/` | 카테고리 허브 Popular |
| 26 | density | `tm3` | `kgm3` | `/density/t-m3-to-kg-m3/` | 카테고리 상위 수요(양방향) |
| 27 | density | `kgm3` | `lbft3` | `/density/kg-m3-to-lb-ft3/` | 카테고리 허브 Popular |
| 28 | density | `lbft3` | `kgm3` | `/density/lb-ft3-to-kg-m3/` | 카테고리 상위 수요(양방향) |
| 29 | density | `kgm3` | `lbin3` | `/density/kg-m3-to-lb-in3/` | 카테고리 허브 Popular |
| 30 | density | `lbin3` | `kgm3` | `/density/lb-in3-to-kg-m3/` | 카테고리 상위 수요(양방향) |
| 31 | density | `kgm3` | `pcf` | `/density/kg-m3-to-pcf/` | 카테고리 허브 Popular |
| 32 | density | `pcf` | `kgm3` | `/density/pcf-to-kg-m3/` | 카테고리 상위 수요(양방향) |
| 33 | density | `kgm3` | `knm3` | `/density/kg-m3-to-kn-m3/` | 카테고리 상위 수요(양방향) |
| 34 | density | `knm3` | `kgm3` | `/density/kn-m3-to-kg-m3/` | 카테고리 상위 수요(양방향) |
| 35 | density | `knm3` | `tfm3` | `/density/kn-m3-to-tf-m3/` | 카테고리 상위 수요(양방향) |
| 36 | density | `tfm3` | `knm3` | `/density/tf-m3-to-kn-m3/` | 카테고리 상위 수요(양방향) |
| 37 | energy | `j` | `kj` | `/energy/j-to-kj/` | 카테고리 허브 Popular |
| 38 | energy | `kj` | `j` | `/energy/kj-to-j/` | 카테고리 상위 수요(양방향) |
| 39 | energy | `j` | `mj` | `/energy/j-to-mj/` | 카테고리 허브 Popular |
| 40 | energy | `mj` | `j` | `/energy/mj-to-j/` | 카테고리 상위 수요(양방향) |
| 41 | energy | `j` | `gj` | `/energy/j-to-gj/` | 카테고리 허브 Popular |
| 42 | energy | `gj` | `j` | `/energy/gj-to-j/` | 카테고리 상위 수요(양방향) |
| 43 | energy | `j` | `cal` | `/energy/j-to-cal/` | 카테고리 허브 Popular |
| 44 | energy | `cal` | `j` | `/energy/cal-to-j/` | 카테고리 상위 수요(양방향) |
| 45 | energy | `j` | `kcal` | `/energy/j-to-kcal/` | 카테고리 허브 Popular |
| 46 | energy | `kcal` | `j` | `/energy/kcal-to-j/` | 카테고리 상위 수요(양방향) |
| 47 | energy | `j` | `wh` | `/energy/j-to-wh/` | 카테고리 허브 Popular |
| 48 | energy | `wh` | `j` | `/energy/wh-to-j/` | 카테고리 상위 수요(양방향) |
| 49 | energy | `btu` | `kwh` | `/energy/btu-to-kwh/` | 홈 Popular |
| 50 | energy | `kwh` | `btu` | `/energy/kwh-to-btu/` | 카테고리 상위 수요(양방향) |
| 51 | energy | `kcal` | `btu` | `/energy/kcal-to-btu/` | 카테고리 상위 수요(양방향) |
| 52 | energy | `btu` | `kcal` | `/energy/btu-to-kcal/` | 카테고리 상위 수요(양방향) |
| 53 | flow | `m3s` | `m3h` | `/flow/m3-s-to-m3-h/` | 카테고리 허브 Popular |
| 54 | flow | `m3h` | `m3s` | `/flow/m3-h-to-m3-s/` | 카테고리 상위 수요(양방향) |
| 55 | flow | `m3s` | `ls` | `/flow/m3-s-to-l-s/` | 카테고리 허브 Popular |
| 56 | flow | `ls` | `m3s` | `/flow/l-s-to-m3-s/` | 카테고리 상위 수요(양방향) |
| 57 | flow | `m3s` | `lmin` | `/flow/m3-s-to-l-min/` | 카테고리 허브 Popular |
| 58 | flow | `lmin` | `m3s` | `/flow/l-min-to-m3-s/` | 카테고리 상위 수요(양방향) |
| 59 | flow | `m3s` | `lh` | `/flow/m3-s-to-l-h/` | 카테고리 허브 Popular |
| 60 | flow | `lh` | `m3s` | `/flow/l-h-to-m3-s/` | 카테고리 상위 수요(양방향) |
| 61 | flow | `m3s` | `ft3s` | `/flow/m3-s-to-ft3-s/` | 카테고리 허브 Popular |
| 62 | flow | `ft3s` | `m3s` | `/flow/ft3-s-to-m3-s/` | 카테고리 상위 수요(양방향) |
| 63 | flow | `m3s` | `cfm` | `/flow/m3-s-to-cfm/` | 카테고리 허브 Popular |
| 64 | flow | `cfm` | `m3s` | `/flow/cfm-to-m3-s/` | 카테고리 상위 수요(양방향) |
| 65 | flow | `lmin` | `gpm` | `/flow/l-min-to-gpm/` | 카테고리 상위 수요(양방향) |
| 66 | flow | `gpm` | `lmin` | `/flow/gpm-to-l-min/` | 카테고리 상위 수요(양방향) |
| 67 | force | `n` | `kn` | `/force/n-to-kn/` | 카테고리 허브 Popular |
| 68 | force | `kn` | `n` | `/force/kn-to-n/` | 카테고리 상위 수요(양방향) |
| 69 | force | `n` | `mn` | `/force/n-to-mn/` | 카테고리 허브 Popular |
| 70 | force | `mn` | `n` | `/force/mn-to-n/` | 카테고리 상위 수요(양방향) |
| 71 | force | `n` | `dyn` | `/force/n-to-dyn/` | 카테고리 허브 Popular |
| 72 | force | `dyn` | `n` | `/force/dyn-to-n/` | 카테고리 상위 수요(양방향) |
| 73 | force | `n` | `lbf` | `/force/n-to-lbf/` | 카테고리 허브 Popular |
| 74 | force | `lbf` | `n` | `/force/lbf-to-n/` | 카테고리 상위 수요(양방향) |
| 75 | force | `n` | `kip` | `/force/n-to-kip/` | 카테고리 허브 Popular |
| 76 | force | `kip` | `n` | `/force/kip-to-n/` | 카테고리 상위 수요(양방향) |
| 77 | force | `n` | `kgf` | `/force/n-to-kgf/` | 카테고리 허브 Popular |
| 78 | force | `kgf` | `n` | `/force/kgf-to-n/` | 카테고리 상위 수요(양방향) |
| 79 | force | `kn` | `lbf` | `/force/kn-to-lbf/` | 카테고리 상위 수요(양방향) |
| 80 | force | `lbf` | `kn` | `/force/lbf-to-kn/` | 카테고리 상위 수요(양방향) |
| 81 | length | `mm` | `cm` | `/length/mm-to-cm/` | 카테고리 허브 Popular |
| 82 | length | `cm` | `mm` | `/length/cm-to-mm/` | 카테고리 상위 수요(양방향) |
| 83 | length | `mm` | `dm` | `/length/mm-to-dm/` | 카테고리 허브 Popular |
| 84 | length | `dm` | `mm` | `/length/dm-to-mm/` | 카테고리 상위 수요(양방향) |
| 85 | length | `mm` | `m` | `/length/mm-to-m/` | 카테고리 허브 Popular |
| 86 | length | `m` | `mm` | `/length/m-to-mm/` | 카테고리 상위 수요(양방향) |
| 87 | length | `mm` | `km` | `/length/mm-to-km/` | 카테고리 허브 Popular |
| 88 | length | `km` | `mm` | `/length/km-to-mm/` | 카테고리 상위 수요(양방향) |
| 89 | length | `mm` | `inches` | `/length/mm-to-inches/` | 카테고리 허브 Popular |
| 90 | length | `inches` | `mm` | `/length/inches-to-mm/` | 카테고리 상위 수요(양방향) |
| 91 | length | `mm` | `ft` | `/length/mm-to-ft/` | 카테고리 허브 Popular |
| 92 | length | `ft` | `mm` | `/length/ft-to-mm/` | 카테고리 상위 수요(양방향) |
| 93 | length | `cm` | `inches` | `/length/cm-to-inches/` | 홈 Popular |
| 94 | length | `inches` | `cm` | `/length/inches-to-cm/` | 카테고리 상위 수요(양방향) |
| 95 | length | `mi` | `km` | `/length/mi-to-km/` | 홈 Popular |
| 96 | length | `km` | `mi` | `/length/km-to-mi/` | 카테고리 상위 수요(양방향) |
| 97 | length | `m` | `ft` | `/length/m-to-ft/` | 카테고리 상위 수요(양방향) |
| 98 | length | `ft` | `m` | `/length/ft-to-m/` | 카테고리 상위 수요(양방향) |
| 99 | mass | `ug` | `mg` | `/mass/ug-to-mg/` | 카테고리 허브 Popular |
| 100 | mass | `mg` | `ug` | `/mass/mg-to-ug/` | 카테고리 상위 수요(양방향) |
| 101 | mass | `ug` | `g` | `/mass/ug-to-g/` | 카테고리 허브 Popular |
| 102 | mass | `g` | `ug` | `/mass/g-to-ug/` | 카테고리 상위 수요(양방향) |
| 103 | mass | `ug` | `kg` | `/mass/ug-to-kg/` | 카테고리 허브 Popular |
| 104 | mass | `kg` | `ug` | `/mass/kg-to-ug/` | 카테고리 상위 수요(양방향) |
| 105 | mass | `ug` | `t` | `/mass/ug-to-tonne/` | 카테고리 허브 Popular |
| 106 | mass | `t` | `ug` | `/mass/tonne-to-ug/` | 카테고리 상위 수요(양방향) |
| 107 | mass | `ug` | `oz` | `/mass/ug-to-oz/` | 카테고리 허브 Popular |
| 108 | mass | `oz` | `ug` | `/mass/oz-to-ug/` | 카테고리 상위 수요(양방향) |
| 109 | mass | `ug` | `lb` | `/mass/ug-to-lb/` | 카테고리 허브 Popular |
| 110 | mass | `lb` | `ug` | `/mass/lb-to-ug/` | 카테고리 상위 수요(양방향) |
| 111 | mass | `kg` | `lb` | `/mass/kg-to-lb/` | 홈 Popular |
| 112 | mass | `lb` | `kg` | `/mass/lb-to-kg/` | 카테고리 상위 수요(양방향) |
| 113 | mass | `g` | `oz` | `/mass/g-to-oz/` | 카테고리 상위 수요(양방향) |
| 114 | mass | `oz` | `g` | `/mass/oz-to-g/` | 카테고리 상위 수요(양방향) |
| 115 | power | `w` | `kw` | `/power/w-to-kw/` | 카테고리 허브 Popular |
| 116 | power | `kw` | `w` | `/power/kw-to-w/` | 카테고리 상위 수요(양방향) |
| 117 | power | `w` | `mw` | `/power/w-to-mw/` | 카테고리 허브 Popular |
| 118 | power | `mw` | `w` | `/power/mw-to-w/` | 카테고리 상위 수요(양방향) |
| 119 | power | `w` | `gw` | `/power/w-to-gw/` | 카테고리 허브 Popular |
| 120 | power | `gw` | `w` | `/power/gw-to-w/` | 카테고리 상위 수요(양방향) |
| 121 | power | `w` | `hp-mech` | `/power/w-to-hp/` | 카테고리 허브 Popular |
| 122 | power | `hp-mech` | `w` | `/power/hp-to-w/` | 카테고리 상위 수요(양방향) |
| 123 | power | `w` | `hp-metric` | `/power/w-to-hp-metric/` | 카테고리 허브 Popular |
| 124 | power | `hp-metric` | `w` | `/power/hp-metric-to-w/` | 카테고리 상위 수요(양방향) |
| 125 | power | `w` | `hp-electric` | `/power/w-to-hp-electric/` | 카테고리 허브 Popular |
| 126 | power | `hp-electric` | `w` | `/power/hp-electric-to-w/` | 카테고리 상위 수요(양방향) |
| 127 | power | `kw` | `hp-mech` | `/power/kw-to-hp/` | 카테고리 상위 수요(양방향) |
| 128 | power | `hp-mech` | `kw` | `/power/hp-to-kw/` | 카테고리 상위 수요(양방향) |
| 129 | pressure | `pa` | `hpa` | `/pressure/pa-to-hpa/` | 카테고리 허브 Popular |
| 130 | pressure | `hpa` | `pa` | `/pressure/hpa-to-pa/` | 카테고리 상위 수요(양방향) |
| 131 | pressure | `pa` | `kpa` | `/pressure/pa-to-kpa/` | 카테고리 허브 Popular |
| 132 | pressure | `kpa` | `pa` | `/pressure/kpa-to-pa/` | 카테고리 상위 수요(양방향) |
| 133 | pressure | `pa` | `mpa` | `/pressure/pa-to-mpa/` | 카테고리 허브 Popular |
| 134 | pressure | `mpa` | `pa` | `/pressure/mpa-to-pa/` | 카테고리 상위 수요(양방향) |
| 135 | pressure | `pa` | `gpa` | `/pressure/pa-to-gpa/` | 카테고리 허브 Popular |
| 136 | pressure | `gpa` | `pa` | `/pressure/gpa-to-pa/` | 카테고리 상위 수요(양방향) |
| 137 | pressure | `pa` | `bar` | `/pressure/pa-to-bar/` | 카테고리 허브 Popular |
| 138 | pressure | `bar` | `pa` | `/pressure/bar-to-pa/` | 카테고리 상위 수요(양방향) |
| 139 | pressure | `pa` | `mbar` | `/pressure/pa-to-mbar/` | 카테고리 허브 Popular |
| 140 | pressure | `mbar` | `pa` | `/pressure/mbar-to-pa/` | 카테고리 상위 수요(양방향) |
| 141 | pressure | `kpa` | `psi` | `/pressure/kpa-to-psi/` | 홈 Popular |
| 142 | pressure | `psi` | `kpa` | `/pressure/psi-to-kpa/` | 카테고리 상위 수요(양방향) |
| 143 | pressure | `mpa` | `psi` | `/pressure/mpa-to-psi/` | 카테고리 상위 수요(양방향) |
| 144 | pressure | `psi` | `mpa` | `/pressure/psi-to-mpa/` | 카테고리 상위 수요(양방향) |
| 145 | pressure | `bar` | `psi` | `/pressure/bar-to-psi/` | 카테고리 상위 수요(양방향) |
| 146 | pressure | `psi` | `bar` | `/pressure/psi-to-bar/` | 카테고리 상위 수요(양방향) |
| 147 | speed | `mps` | `kmh` | `/speed/ms-to-kmh/` | 카테고리 허브 Popular |
| 148 | speed | `kmh` | `mps` | `/speed/kmh-to-ms/` | 카테고리 상위 수요(양방향) |
| 149 | speed | `mps` | `kms` | `/speed/ms-to-kms/` | 카테고리 허브 Popular |
| 150 | speed | `kms` | `mps` | `/speed/kms-to-ms/` | 카테고리 상위 수요(양방향) |
| 151 | speed | `mps` | `fts` | `/speed/ms-to-fts/` | 카테고리 허브 Popular |
| 152 | speed | `fts` | `mps` | `/speed/fts-to-ms/` | 카테고리 상위 수요(양방향) |
| 153 | speed | `mps` | `mph` | `/speed/ms-to-mph/` | 카테고리 허브 Popular |
| 154 | speed | `mph` | `mps` | `/speed/mph-to-ms/` | 카테고리 상위 수요(양방향) |
| 155 | speed | `mps` | `kn` | `/speed/ms-to-kn/` | 카테고리 허브 Popular |
| 156 | speed | `kn` | `mps` | `/speed/kn-to-ms/` | 카테고리 상위 수요(양방향) |
| 157 | speed | `kmh` | `mph` | `/speed/kmh-to-mph/` | 카테고리 상위 수요(양방향) |
| 158 | speed | `mph` | `kmh` | `/speed/mph-to-kmh/` | 카테고리 상위 수요(양방향) |
| 159 | temperature | `celsius` | `fahrenheit` | `/temperature/celsius-to-fahrenheit/` | 홈 Popular |
| 160 | temperature | `fahrenheit` | `celsius` | `/temperature/fahrenheit-to-celsius/` | 카테고리 상위 수요(양방향) |
| 161 | temperature | `celsius` | `kelvin` | `/temperature/celsius-to-kelvin/` | 카테고리 허브 Popular |
| 162 | temperature | `kelvin` | `celsius` | `/temperature/kelvin-to-celsius/` | 카테고리 상위 수요(양방향) |
| 163 | temperature | `celsius` | `rankine` | `/temperature/celsius-to-rankine/` | 카테고리 허브 Popular |
| 164 | temperature | `rankine` | `celsius` | `/temperature/rankine-to-celsius/` | 카테고리 상위 수요(양방향) |
| 165 | temperature | `fahrenheit` | `kelvin` | `/temperature/fahrenheit-to-kelvin/` | 카테고리 상위 수요(양방향) |
| 166 | temperature | `kelvin` | `fahrenheit` | `/temperature/kelvin-to-fahrenheit/` | 카테고리 상위 수요(양방향) |
| 167 | temperature | `fahrenheit` | `rankine` | `/temperature/fahrenheit-to-rankine/` | 카테고리 상위 수요(양방향) |
| 168 | temperature | `rankine` | `fahrenheit` | `/temperature/rankine-to-fahrenheit/` | 카테고리 상위 수요(양방향) |
| 169 | temperature | `kelvin` | `rankine` | `/temperature/kelvin-to-rankine/` | 카테고리 상위 수요(양방향) |
| 170 | temperature | `rankine` | `kelvin` | `/temperature/rankine-to-kelvin/` | 카테고리 상위 수요(양방향) |
| 171 | torque | `nm` | `knm` | `/torque/nm-to-knm/` | 카테고리 허브 Popular |
| 172 | torque | `knm` | `nm` | `/torque/knm-to-nm/` | 카테고리 상위 수요(양방향) |
| 173 | torque | `nm` | `mnm` | `/torque/nm-to-mnm/` | 카테고리 허브 Popular |
| 174 | torque | `mnm` | `nm` | `/torque/mnm-to-nm/` | 카테고리 상위 수요(양방향) |
| 175 | torque | `nm` | `lbfft` | `/torque/nm-to-lb-ft/` | 홈 Popular |
| 176 | torque | `lbfft` | `nm` | `/torque/lb-ft-to-nm/` | 카테고리 상위 수요(양방향) |
| 177 | torque | `nm` | `lbfin` | `/torque/nm-to-lb-in/` | 카테고리 허브 Popular |
| 178 | torque | `lbfin` | `nm` | `/torque/lb-in-to-nm/` | 카테고리 상위 수요(양방향) |
| 179 | torque | `nm` | `kgfm` | `/torque/nm-to-kgf-m/` | 카테고리 허브 Popular |
| 180 | torque | `kgfm` | `nm` | `/torque/kgf-m-to-nm/` | 카테고리 상위 수요(양방향) |
| 181 | torque | `nm` | `kgfcm` | `/torque/nm-to-kgf-cm/` | 카테고리 허브 Popular |
| 182 | torque | `kgfcm` | `nm` | `/torque/kgf-cm-to-nm/` | 카테고리 상위 수요(양방향) |
| 183 | volume | `ml` | `cl` | `/volume/ml-to-cl/` | 카테고리 허브 Popular |
| 184 | volume | `cl` | `ml` | `/volume/cl-to-ml/` | 카테고리 상위 수요(양방향) |
| 185 | volume | `ml` | `dl` | `/volume/ml-to-dl/` | 카테고리 허브 Popular |
| 186 | volume | `dl` | `ml` | `/volume/dl-to-ml/` | 카테고리 상위 수요(양방향) |
| 187 | volume | `ml` | `l` | `/volume/ml-to-l/` | 카테고리 허브 Popular |
| 188 | volume | `l` | `ml` | `/volume/l-to-ml/` | 카테고리 상위 수요(양방향) |
| 189 | volume | `ml` | `cm3` | `/volume/ml-to-cm3/` | 카테고리 허브 Popular |
| 190 | volume | `cm3` | `ml` | `/volume/cm3-to-ml/` | 카테고리 상위 수요(양방향) |
| 191 | volume | `ml` | `m3` | `/volume/ml-to-m3/` | 카테고리 허브 Popular |
| 192 | volume | `m3` | `ml` | `/volume/m3-to-ml/` | 카테고리 상위 수요(양방향) |
| 193 | volume | `ml` | `tsp-us` | `/volume/ml-to-tsp/` | 카테고리 허브 Popular |
| 194 | volume | `tsp-us` | `ml` | `/volume/tsp-to-ml/` | 카테고리 상위 수요(양방향) |
| 195 | volume | `l` | `gal-us` | `/volume/l-to-gal-us/` | 홈 Popular |
| 196 | volume | `gal-us` | `l` | `/volume/gal-us-to-l/` | 카테고리 상위 수요(양방향) |
| 197 | volume | `gal-us` | `gal-uk` | `/volume/gal-us-to-gal-uk/` | 카테고리 상위 수요(양방향) |
| 198 | volume | `gal-uk` | `gal-us` | `/volume/gal-uk-to-gal-us/` | 카테고리 상위 수요(양방향) |
| 199 | volume | `floz-us` | `cup-us` | `/volume/floz-to-cup/` | 카테고리 상위 수요(양방향) |
| 200 | volume | `cup-us` | `floz-us` | `/volume/cup-to-floz/` | 카테고리 상위 수요(양방향) |

---

## 5. 운영자 수동 조치 / 미해결 항목

1. **`www.qconvert.app` 522** — 코드로 해결 불가. Cloudflare에서 (a) CNAME `www` → `qconvert.app` (Proxied), (b) Redirect Rule `www.qconvert.app/*` → `https://qconvert.app/${1}` (301) 설정 필요.
2. **Cloudflare Bulk Redirects 업로드** — `scripts/cloudflare-bulk-redirects.csv`(1,354건, 헤더 없음)를 Bulk Redirect List에 업로드하고 www/apex가 모두 적용되는지 확인.
3. **정적 페이지 본문 작성** — `/contact/`(이메일 주소 포함), `/terms/`, `/disclaimer/`, `/sources/`가 아직 H1뿐이라 `npm run build:strict`가 의도대로 실패한다. 본문 작성 후 `npm run build:strict` 통과 확인.
4. **Privacy/About 초안 검토** — `src/pages/privacy.astro` 초안(AdSense 쿠키, Ads Settings, Cloudflare Insights, Google Fonts, 시행일, contact 링크)과 About의 문구 수정을 운영자/법률 관점에서 검토. Contact 이메일은 `/contact/`에 운영자가 기입.
5. **배포 전 빌드 스크립트 정리** — 현재 `npm run build`는 Phase 1 콘텐츠 부족을 `CONTENT GAPS`로 보고하고 통과하도록 `--allow-content-gaps`를 사용한다. 콘텐츠 작성 후 `package.json`의 `build`에서 이 플래그를 제거하거나 `npm run build:strict`로 게이트 통과 후 배포할 것.
6. **콘텐츠 작성 및 reviewed 활성화** — featuredPairs 200개 후보 최종 선정, `context/example/shortcut/pitfall/tableValues/faq` 작성 후 `reviewed: true`; 단위 141개 `content` 작성 후 `reviewed: true`; 카테고리 14개 content 작성; 가이드 15개 작성 후 `draft: false`. 현재 production 빌드에서는 pair/unit 페이지 0개(정상), draft 빌드에서만 200/141개 생성.
7. **애드센스 대시보드 거절 사유** — 여전히 미확인(작업지시서 입력 공란). 재신청 전 실제 사유 및 중복 계정 여부 확인 필요.
8. **SearchAction 생략** — 사이트에 검색 URL 라우트가 없어 WebSite `SearchAction`은 출력하지 않음. 검색 URL 도입 시 `webSiteSchema(searchUrl)`로 활성화.
9. **sitemap/robots** — 빌드 결과 sitemap은 실제 생성 페이지만 포함. verify용 `verify-manifest.json`은 빌드 검증 시 삭제되고 sitemap에서도 제외됨. (직접 `astro build`만 실행하면 manifest 파일이 남으므로 반드시 `npm run build` 사용)

---

## 6. 검증 명령 및 결과

```bash
# 1) production 빌드 + 검증 (Phase 1: content gap 명시 보고, exit 0)
npm run build
# -> astro check 0 errors / 0 warnings / 3 hints
# -> 23 pages, broken 0, depth 0=1 1=21, >3=0 unreachable=0, RESULT: PASS

# 2) strict 검증 (운영자 콘텐츠 작성 전 의도된 실패 확인)
npm run build:strict
# -> 23 pages, FAIL 4건: /contact/ 7, /terms/ 10, /disclaimer/ 10, /sources/ 21 chars
# -> RESULT: FAIL (exit 1), 기술적 실패 0

# 3) draft 빌드 (reviewed 무시, 로컬 확인용)
npm run build:draft
# -> 364 pages (pair 200, unit 141, category 14, home 1, guide-index 1, static 6, 404 1)
# -> broken 0, depth 0=1 1=29 2=333 3=0 >3=0 unreachable=0, RESULT: PASS

# 4) 리디렉션 CSV 생성
npm run redirects
# -> legacy pairs: 1554, featured candidates kept: 200, redirect rows: 1354
# -> scripts/cloudflare-bulk-redirects.csv (헤더 없음, 1,354행)

# 5) 모바일 메뉴 실측 (Chromium headless, 390x844, http://127.0.0.1:4321/)
# desktop nav display:none, details display:block, summary 클릭 -> open=true,
# navLinks 17개(Home, Guides, About + 14 categories), About 클릭 -> /about/ 이동 확인
```

### 완료 기준 대조
- [x] 1-1 ~ 1-8 반영, 모바일 메뉴 동작 확인
- [x] 스키마 확장 + featured 후보 200개(콘텐츠 필드 비움, 양방향 포함)
- [x] 신규 라우트 템플릿 + reviewed/draft 게이팅
- [x] 제거 쌍 리디렉션 CSV 생성 (방식 a, 1,354건)
- [x] `verify-build.mjs` 동작, `--draft` 빌드 broken 0 / >3 0 / canonical 0
- [x] Privacy 수정 초안 (운영자 검토 필요 표시)
- [x] `REPORT_phase1_2026-12-20.md` 작성
- [x] `feat/adsense-restructure` 브랜치에만 커밋, master 미반영
