# 작업 체크리스트

## Week 1 Foundation

- [x] repo root를 `/Users/jsbang/Developer/lgbtqplus`로 유지한다.
- [x] pnpm workspace scaffold를 만든다.
- [x] `apps/web`, `packages/shared`, `packages/rag` 구조를 만든다.
- [x] 안전 정책과 프로젝트 문서를 만든다.
- [x] shared domain type과 최소 type guard를 만든다.
- [x] `pnpm install`을 실행한다.
- [x] `pnpm lint`를 통과시킨다.
- [x] `pnpm typecheck`를 통과시킨다.
- [x] `pnpm test`를 통과시킨다.

## 다음 작업 후보

- [x] 외부 repo의 knowledge base를 나중에 연결할 수 있도록 seed data 작업은 보류한다.
- [x] classifier와 escalation rule 기반을 구현한다.
- [x] classifier와 escalation rule 기반을 커밋하고 GitHub에 push한다.
- [x] RAG chunker/retriever contract 구현
- [x] `/Users/jsbang/Developer/lgbtdata`를 외부 KB source of truth로 확인한다.
- [x] lgbtdata Markdown을 `KnowledgeDocument`로 변환하는 adapter 구현
- [x] lgbtdata 실제 폴더를 읽는 RAG smoke script 구현
- [x] safe answer generator와 MockLLMAdapter 구현
- [x] Chat API route와 minimal chat UI 구현
- [x] 트랜스 의료 공개 지식 사이트 방향으로 README/project brief 갱신
- [x] 공개 RAG 다운로드 정책과 패키지 명세 문서화
- [x] lgbtdata topic Markdown을 공개 RAG package로 export하는 기능 구현
- [x] `/api/rag/download` 단일 JSON 다운로드 엔드포인트 구현
- [x] `/api/rag/download.zip` ZIP 다운로드 엔드포인트 구현
- [x] MCP stdio 서버에서 RAG manifest/JSONL/JSON/ZIP resource와 다운로드 tool 제공
- [x] Cloudflare Pages 정적 배포 산출물 빌드 스크립트 구현
- [x] 정적 사이트에서 기존 RAG 다운로드 API 경로를 rewrite로 호환
- [x] GitHub Pages Actions workflow 추가
- [x] `rag.lgbtqplus.online` CNAME 생성 옵션 추가
- [x] 첫 화면에 챗봇/RAG 다운로드 진입점 반영
- [x] Gmail 연결 상태와 센터 메일 후보 검색 가능성을 확인한다.
- [x] 센터 이메일 운영 계획 문서를 만든다.
- [ ] 센터 대표 메일/별칭/라벨 기준을 확정한다.
- [ ] Gmail 메일 분류 타입과 mock fixture를 설계한다.
- [ ] 이메일 redaction helper와 안전 테스트를 추가한다.
- [ ] 예약 문의를 Google Calendar 후보 시간 확인 흐름과 연결한다.
- [x] landing/guide page 구현
- [x] 로컬 checkout 안의 `lgbtdata/`를 기본 KB 경로 후보로 사용하도록 RAG loader와 챗봇 API 경로를 정리한다.
- [x] `lgbtqplus.online`과 `www.lgbtqplus.online` 임시 Worker 연결을 확인한다.
- [x] `rag.lgbtqplus.online`을 Cloudflare Worker route로 연결하고 저장 없는 RAG 데모를 공개한다.
- [x] `lgbtqplus.online` 랜딩을 성소수자 의료지원 준비 페이지 문구로 전환한다.
- [x] `lgbtqplus.online` 랜딩을 `medicalframe.ai` 계열의 좌측 사이드바/의료 히어로 이미지/카드형 디자인으로 정리한다.
- [x] `lgbtqplus.online`과 `rag.lgbtqplus.online`에 긴급 연결 도움 창구 `jisong@medicalframe.ai`를 표시하고 119/응급실 고지를 함께 둔다.
- [x] 지송공익재단 정식 출범 전 상태에 맞춰 `지송공익재단 준비위원회` 문구로 조정한다.
- [ ] source registry 스키마 설계
- [ ] crawler/importer 후보 조사
- [ ] public guide page visual design 승인
- [ ] topic browsing page 구현
- [ ] `lgbtqplus.online` Worker 재배포 후 준비위원회 문구를 확인한다.
- [ ] 공익법인 지정, 무료 의료지원 신청, 후원 모집 문구를 실제 법적/운영 체계 확정 후 갱신한다.
