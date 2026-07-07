# Lessons

## 2026-06-23

- Week 1 scaffold에서는 실제 환자 정보, 실제 연락처, 실제 병원 승인 문구를 넣지 않는다.
- 의료 불확실성 문구는 `센터/의료진 확인이 필요합니다`로 통일한다.
- 실제 UI 구현은 public pages/dashboard 단계에서 별도 visual design approval 후 진행한다.

## 2026-06-27

- 트랜스 의료 RAG는 “인터넷 전체 자동 수집”보다 출처 등급, 검증일, 공개 가능 범위를 가진 curated source registry를 먼저 둔다.
- 공개 다운로드 패키지에는 로컬 절대경로, 환자 개인정보, 비공개 진료 정보, 저작권이 불명확한 원문 대량 복제를 넣지 않는다.
- MCP에서는 ZIP 같은 바이너리 RAG 패키지를 resource `blob` 또는 tool의 base64 JSON으로 제공하고, stdout에는 로그를 쓰지 않는다.
- RAG/챗봇이 KB를 읽을 때 `/Users/jsbang/Developer/lgbtdata` 같은 sibling 절대 경로만 믿으면 checkout 형태에 따라 깨진다. `LGBTDATA_ROOT`를 우선하되 repo-local `lgbtdata/`도 기본 후보로 둔다.
- Cloudflare zone이 살아 있어도 apex와 `www` DNS 레코드가 없으면 브라우저는 앱까지 도달하지 못한다. 정식 앱 배포 전에는 얇은 Worker custom domain으로 도메인 연결과 인증서 상태를 먼저 안정화할 수 있다.
- custom domain이 여러 개일 때는 일회성 `--domain` 플래그보다 `infra/cloudflare/wrangler.jsonc`에 `routes`를 남겨야 다음 배포에서 서브도메인이 빠지지 않는다. 이미 외부 A/CNAME 레코드가 있는 서브도메인은 custom domain 대신 proxied DNS 위 Worker route를 쓰면 DNS 삭제 없이 전환할 수 있다.
- `공익법인`, `무료 의료지원`, `후원 모집`은 신뢰와 법적 지위가 걸린 문구다. 지정/운영 체계 확정 전 공개 페이지에서는 명칭을 쓰더라도 `준비 단계`, `운영 기준 확정 후 공개`처럼 상태를 명확히 제한한다.
- 같은 패밀리 사이트와 디자인을 맞출 때는 살아 있는 기준 사이트를 먼저 캡처한다. `jisongfoundation.org`처럼 DNS가 아직 없는 기준은 추후 재확인 대상으로 남기고, 현재는 확인 가능한 `medicalframe.ai`의 사이드바/타이포/색상/카드 규칙을 기준으로 맞춘다.
- `긴급 도움` 이메일을 공개할 때는 실시간 응급상담이나 의료 판단으로 오해되지 않게 한다. 생명·안전상 즉시 위험하거나 응급 증상이 있으면 이메일 답변을 기다리지 말고 119, 가까운 응급실, 지역 응급체계를 이용하라는 고지를 함께 둔다.
