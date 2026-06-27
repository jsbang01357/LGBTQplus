# gac-center-ai

트랜스 의료 정보를 출처 중심으로 탐색하고, 공개 가능한 RAG 패키지로 내려받을 수 있는 6주 MVP+ scaffold입니다.

이 저장소의 목적은 병원 정식 운영 시스템을 만드는 것이 아니라, 교수님/센터 내부 파일럿 논의와 공개 지식 베이스 실험을 시작할 수 있는 demo system 기반을 만드는 것입니다.

## 핵심 원칙

- 실제 환자 개인정보, EMR, 환자 ID, 전화번호, 여권번호, 주민등록번호, 수술/상처 이미지는 다루지 않습니다.
- 챗봇은 진단, 처방, 호르몬 용량 조정, 검사값 최종 해석, 수술 후 정상/비정상 판단을 하지 않습니다.
- 의료적 불확실성이 있으면 `센터/의료진 확인이 필요합니다`라고 안내합니다.
- 공개 RAG 패키지는 검증 가능한 출처와 안전하게 가공된 문서만 포함합니다.
- Week 1 범위는 scaffold, 문서, 공유 타입, 테스트 기반입니다. 실제 챗봇, DB, Ollama, vector DB는 이후 task에서 구현합니다.

## 현재 구조

```text
apps/web          Next.js App Router 데모 앱
packages/shared  공유 타입, 상수, classifier, escalation 기반
packages/rag     Markdown adapter, chunking, keyword retrieval
docs             프로젝트/안전/배포/연구 문서
data/seed        내부 seed data 위치. 현재 KB 원본은 별도 lgbtdata repo에서 관리
tasks            작업 체크리스트와 lessons
```

## 개발 명령

```bash
pnpm install
pnpm dev
pnpm lint
pnpm typecheck
pnpm test
pnpm rag:smoke
pnpm rag:export
pnpm rag:mcp
pnpm cloudflare:build
pnpm pages:build
```

`pnpm rag:smoke`는 기본적으로 이 작업공간의 `../LGBTQdata/medical_info/topics/*.md`를 읽어 `KnowledgeDocument`로 변환한 뒤 RAG 검색 smoke test를 실행합니다. 원본 자료는 복사하지 않습니다. 다른 원본을 쓰려면 `LGBTDATA_ROOT`를 지정합니다.

`pnpm rag:export`는 같은 원본에서 공개 RAG 패키지를 만들어 `data/public-rag/manifest.json`, `documents.jsonl`, `chunks.jsonl`, `trans-medical-rag-package.zip`으로 저장합니다. 웹에서는 `/api/rag/download`로 단일 JSON 패키지, `/api/rag/download.zip`으로 ZIP 패키지를 받을 수 있습니다.

`pnpm rag:mcp`는 MCP stdio 서버를 실행합니다. MCP resource로 manifest, JSONL, 단일 JSON, ZIP을 읽을 수 있고, `download_rag_package` tool로 원하는 포맷을 받을 수 있습니다.

`pnpm cloudflare:build`는 Cloudflare Pages 정적 배포용 산출물을 `dist/cloudflare-static`에 만듭니다. 이 방식은 API 서버 없이 RAG 파일만 공개합니다. RAG 내용을 갱신하려면 먼저 `pnpm rag:export`를 실행합니다.

`pnpm pages:build`도 같은 정적 산출물을 만듭니다. GitHub Pages workflow는 이 명령을 사용하며, 커밋된 `data/public-rag` 패키지를 배포합니다.

## RAG 운영 문서

- [RAG 출처 운영 정책](docs/rag-source-policy.md)
- [RAG 다운로드 패키지 명세](docs/rag-download-spec.md)
- [Cloudflare 정적 배포](docs/cloudflare-static-deploy.md)
- [GitHub Pages 배포](docs/github-pages-deploy.md)

## Week 1 완료 기준

- pnpm workspace가 정상 동작합니다.
- `apps/web`, `packages/shared`, `packages/rag`가 있습니다.
- 공유 domain type과 type guard가 export됩니다.
- 기본 문서와 safety policy가 있습니다.
- `pnpm lint`, `pnpm typecheck`, `pnpm test`가 실행됩니다.

## 다음 구현 순서

1. Safe answer generator와 MockLLMAdapter 구현
2. Chat API/UI에서 classifier, escalation, RAG retrieval 연결
3. Public guide page UI 설계 승인
4. Admin, logging, redaction 구현
5. 공개 source registry와 crawler 후보 설계
6. Ollama smoke test 구현
