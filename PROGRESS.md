# mansoo.infoepic.com (마이너소식) 마이그레이션 진행 기록

> Tistory(runparty.tistory.com) → Astro 정적사이트(Cloudflare Workers) 이전

---

## 이전 세션 — 컷오버 직전 점검

### 완료된 항목

- [x] 티스토리 플랫폼 공통 URL 패턴 문제 수정 (infoepic.com 선례 반영) — `/entry/[slug]/comments`, `/m/entry/[slug]/comments`, `/m/category/*`, PC `/category/*`, 단독 `/m` 5개 패턴 라이브 실측 후 명시 나열로 전부 추가 (`5e7199a`)
- [x] 구글/네이버 서치콘솔 소유확인 meta 태그를 새 사이트 `<head>`에 추가 (`4c94597`)
- [x] www.mansoo.infoepic.com — DNS 미사용 확인, 조치 불필요
- [x] ads.txt — 라이브에 있던 pub-id가 티스토리 자체 host-pub 계정이라 함부로 못 씀, 보류 결정 (사용자: "애드센스는 나중에 연결할 것")

---

## 오늘 세션: 2026-07-30 — 형제 사이트(happy.infoepic) 교훈 교차 점검

> game.infoepic·happy.infoepic·infoepic.com을 교차 점검하는 과정에서 나온 happy.infoepic발 교훈
> 3가지를 mansoo.infoepic에도 적용해볼 게 있는지 확인한 세션. 실제 코드 작업은 이 리포에서
> 다른 세션이 수행하고 결과만 공유받아 정리함.

### 오늘 한 일

1. **wrangler 배포위생 점검** → **N/A** (문제 아님) — `wrangler.jsonc`에 `assets.directory` 있어 Cloudflare Workers 확인. 겸사겸사 trailing-slash 라이브 실측(슬래시無 요청 → 301 → 슬래시有 canonical과 완전 일치, `가스라이팅-뜻-대처법/` 기준)까지 문제 없음 확인
2. **404 페이지 실존 및 정상 작동 점검** → **FAIL 발견, 즉시 수정 완료** — `src/pages/404.astro`는 있고 상태코드도 404로 정확했지만 본문이 0바이트였음. 원인: `wrangler.jsonc`에 `not_found_handling` 미설정(Cloudflare Workers 정적자산이 이 옵션 없으면 빌드된 `dist/404.html`을 무시하고 빈 기본 404를 반환). `"not_found_handling": "404-page"` 추가 → 재배포 → 9,617바이트 정상 본문("페이지를 찾을 수 없습니다 | 행복 정보 연구소") 확인, 커밋·푸시 완료 (`081c5cf`)
3. **Notion/n8n 외부 CMS numericId 조용한 폴백 점검** → **N/A** — 이 프로젝트는 Notion/n8n 같은 외부 발행 파이프라인 자체가 없고 로컬 Python 스크립트(`convert_posts.py`, `scrape_live.py`)만 사용. `scrape_live.py`는 numericId를 `5000 + 순번`으로 로컬에서 직접 계산해서 외부 필드 의존/조용한 폴백 자체가 구조적으로 없음. 355개 전수 대조 결과 numericId 중복 0건

### 완료된 항목

- [x] happy.infoepic발 교훈 3개 점검 완료 (1개 FAIL 발견·수정·배포·검증, 2개 N/A 확인)
- [x] 404 빈 본문 버그 수정·배포·검증 (`081c5cf`)

### 다음에 할 일

- [ ] 애드센스 연결 시점에 실제 pub-id로 `ads.txt` 작성 (사용자: 나중에 진행 예정)
- [ ] 상세 기술 배경: [티스토리_클라우드플레어_이전_지시어.md](../../티스토리_클라우드플레어_이전_지시어.md), [사이트_운영_범용_체크리스트.md](../../사이트_운영_범용_체크리스트.md) A1 참고
