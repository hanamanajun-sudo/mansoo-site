# mansoo.infoepic.com (행복 정보 연구소) 마이그레이션 진행 기록

> Tistory(runparty.tistory.com, 커스텀도메인 mansoo.infoepic.com) → Astro 정적사이트(Cloudflare Workers) 이전

---

## 세션 1: 2026-07-30 — 전체 마이그레이션 (검증 → 구축 → 컷오버 → 정리)

### 오늘 한 일

1. **0.5단계 백업 완전성 검증** (가장 먼저 수행) — 라이브 사이트맵(355개 `/entry/`) vs 백업 폴더(374개)를 전수 대조. **220개만 백업으로 변환 가능, 135개는 백업에 아예 없어 라이브에서 직접 재스크랩 필요**하다는 걸 시작 단계에서 확인. 이미지 서명 URL(`credential=...&expires=...`)이 익일(2026-07-31) 만료 예정임을 발견해 이미지 로컬 다운로드를 최우선으로 처리
2. 라이브 페이지 HTML 구조 분석 — 백업 export(`h2.title-article`, `div.contents_style` 등)와 라이브 렌더링 페이지(`p.txt_sub_tit`, `div.box_article_tit` 등) 구조가 완전히 달라 별도 파서 필요함을 확인
3. Astro 프로젝트(`mansoo-site`) 생성 — `astro.config.mjs`(trailingSlash: always, sitemap 필터로 숫자ID 스텁 제외), `wrangler.jsonc`(Cloudflare Workers, `workers_dev: true`) 설정
4. `convert_posts.py` 작성·실행 — 백업 220개를 "백업 제목 vs 라이브 사이트맵 슬러그" 정규화 매칭으로 변환 (라이브 슬러그를 그대로 사용해 old==new 리다이렉트 불필요하게 설계)
5. `scrape_live.py` 작성·실행 — 라이브 135개 재스크랩, 본문 이미지 + 관련글 카드 배경이미지까지 스크랩 즉시 로컬 다운로드 (135/135 성공, 이미지 실패 0건)
6. "행복 정보 연구소" 브랜드 디자인 시스템 구축 (frontend-design 스킬 사용) — 50·60대 독자 타깃으로 기본 폰트 18px, 높은 대비, 상시 노출 상단 메뉴, 크림지+테라코타 "인장(seal)" 모티프로 커스텀 설계 (Noto Serif KR + Pretendard)
7. 레이아웃/컴포넌트/페이지 전체 작성 — Header, Footer, PostCard, RelatedPosts, ShareButtons, TOC, BaseLayout, PostLayout, `index`/`entry/[slug]`/`[id]`/`category`/`404`/`rss.xml`/`robots.txt`/`about`/`privacy`/`contact`/`disclaimer`
8. `_redirects` 생성 — 1차로 wildcard(`*`)/placeholder(`:slug`) 방식을 썼다가 배포 후 실측에서 **Cloudflare Workers 정적자산 `_redirects`가 이를 신뢰할 수 없게 처리함을 발견**(엉뚱한 곳으로 리다이렉트) → 이미 검증된 완전 명시적 나열 방식으로 전면 교체(1102줄), 재검증 100% 통과
9. GitHub 레포 생성·푸시 (`hanamanajun-sudo/mansoo-site`)
10. Cloudflare Workers 배포 + `workers.dev` URL 전수 검증
11. **도메인 컷오버** — 사용자가 Cloudflare 대시보드에서 기존 CNAME(host.tistory.io) 삭제 후 커스텀 도메인 연결 성공, DNS 확인까지 완료
12. 11단계 배포 후 검증 체크리스트 전수 확인 (실도메인 기준) — sitemap/robots/canonical/trailing-slash/이미지/애드센스 잔존 등 전 항목 통과, 리다이렉트 1102개 중 391개 exhaustive 검증(카테고리 전량, 댓글경로 전량) + 나머지 샘플 검증 **이상 0건**
13. 12단계 정리 — GSC에 `sitemap-index.xml` 제출 안내(사용자 제출 완료, "발견된 페이지 0"은 처리 지연으로 정상 안내)
14. **happy.infoepic 사후 점검 교훈 3개 교차 확인**: ①wrangler 배포위생(git 클린 확인 워크플로 채택) ②제목 유사도 재대조로 백업-라이브 중복 32건 확인(실제 콘텐츠 누락 0건 재확인) ③GSC 급락 대응 순서 런북 확보
15. **game.infoepic 사후 점검 교훈 3개 교차 확인**: ①trailingSlash(Workers라 N/A, 실측으로도 이상 없음 재확인) ②**404 페이지가 상태코드는 맞는데 본문이 0바이트인 버그 발견·수정**(`wrangler.jsonc`에 `not_found_handling: "404-page"` 추가) ③Notion/n8n 파이프라인 자체가 없어 N/A
16. **infoepic.com 이전 선례 교훈 점검**: Tistory 플랫폼 공통 URL 패턴(`/m/entry/*/comments`, `/m/category/*`, PC `/category/*`, 단독 `/m`) 5종이 `_redirects`에서 빠져 있던 걸 발견해 추가, `contact.astro`/`disclaimer.astro` 신설, Google(2개)+네이버 서치콘솔 인증 meta 태그를 라이브 티스토리 `<head>`에서 찾아 새 사이트로 이전(안 했으면 컷오버 후 인증 깨질 뻔함), `ads.txt`는 라이브에 있던 ID가 티스토리 자체 host-pub 계정이라 보류 결정, `www` 서브도메인은 원래 미사용 확인돼 조치 불필요
17. 파비콘 재제작 — 기존 것은 웹폰트(Noto Serif KR) 의존 텍스트라 브라우저 탭이라는 독립 렌더링 컨텍스트에서 깨질 위험이 있어, 사이트 헤더 로고와 동일한 크림/테라코타 벡터 인장 마크로 교체 (`favicon.svg`/`favicon.ico`/`apple-touch-icon.png` 3종, 16px 실측까지 확인)
18. 문의하기(`/contact/`) 페이지에 카카오톡 채널(`카카오톡 검색 · @infoepic`) 반영

### 완료된 항목

- [x] 0.5단계 백업 완전성 검증 (라이브 355 vs 백업 374 전수 대조)
- [x] 백업 220개 변환 + 라이브 135개 재스크랩 → **355/355 완성** (이미지 포함, 실패 0건)
- [x] Astro 사이트 전체 구축 (디자인 시스템·레이아웃·컴포넌트·페이지 전부)
- [x] `_redirects` 1102줄 생성 및 실측 전수 검증 (wildcard 미신뢰 발견 → 명시적 나열 전환, 재검증 0건 이상)
- [x] GitHub 푸시, Cloudflare Workers 배포
- [x] 도메인 컷오버 완료 (`mansoo.infoepic.com` → Cloudflare, DNS 확인됨)
- [x] 배포 후 검증 체크리스트 전수 확인 (이상 0건)
- [x] GSC `sitemap-index.xml` 제출
- [x] happy.infoepic 교훈 3개 점검 (전부 반영/확인 완료)
- [x] game.infoepic 교훈 3개 점검 (404 빈 본문 버그 1건 발견·수정·배포·검증)
- [x] infoepic.com 선례 교훈 점검 (`/m/` URL 패턴 5종 리다이렉트 추가, GSC/네이버 인증 태그 이전, contact/disclaimer 페이지 추가)
- [x] 파비콘 재제작 (벡터 인장 마크 3종)
- [x] 문의하기 페이지 카카오톡 채널 반영

### 다음에 할 일 (우선순위 순)

1. **GSC "발견된 페이지" 수치 확인** — 제출 다음날 이후에도 0이면 사이트맵 URL 재확인 필요 (제출 직후엔 정상적인 처리 지연)
2. **애드센스 연결 시점에 실제 pub-id로 `ads.txt` 작성** (사용자: 나중에 진행 예정 — `ca-host-`가 아닌 본인 계정의 `pub-` 16자리 ID 필요)
3. **트래픽 컸던 페이지 위주로 GSC URL 검사 → 색인 생성 요청** (수동, GSC 로그인 필요)
4. **티스토리 쪽 커스텀 도메인 연결 해제** (급하지 않음, 컷오버 순서와 무관하니 여유 있을 때)
5. **옛 티스토리 레거시 사이트맵(`/sitemap.xml`, `/rss` 등)이 GSC에 남아있으면 삭제** (지금은 리다이렉트만 되는 URL이라 남겨두면 혼란)
6. **컷오버 후 2~4주간 GSC 실적 모니터링** — 급락 시 대응 순서: ①크롤링 성공률 → ②GSC 수동조치 이력 → ③리다이렉트/사이트맵 기술적 원인 → 셋 다 정상인데 급락이면 트래픽 컸던 글 URL검사에서 "Google 선택 표준 URL" 공란 여부 확인 (공란이면 알고리즘 재평가 가능성 高, 이 경우 2~4주 대량 수정 중단하고 관찰만)
7. 다음 세션 시작 시 참고: [티스토리_클라우드플레어_이전_지시어.md](../../티스토리_클라우드플레어_이전_지시어.md), [사이트_운영_범용_체크리스트.md](../../사이트_운영_범용_체크리스트.md)
