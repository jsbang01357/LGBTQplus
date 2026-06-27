# Lessons

## 2026-06-23

- Week 1 scaffold에서는 실제 환자 정보, 실제 연락처, 실제 병원 승인 문구를 넣지 않는다.
- 의료 불확실성 문구는 `센터/의료진 확인이 필요합니다`로 통일한다.
- 실제 UI 구현은 public pages/dashboard 단계에서 별도 visual design approval 후 진행한다.

## 2026-06-27

- 트랜스 의료 RAG는 “인터넷 전체 자동 수집”보다 출처 등급, 검증일, 공개 가능 범위를 가진 curated source registry를 먼저 둔다.
- 공개 다운로드 패키지에는 로컬 절대경로, 환자 개인정보, 비공개 진료 정보, 저작권이 불명확한 원문 대량 복제를 넣지 않는다.
- MCP에서는 ZIP 같은 바이너리 RAG 패키지를 resource `blob` 또는 tool의 base64 JSON으로 제공하고, stdout에는 로그를 쓰지 않는다.
