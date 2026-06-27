# Cloudflare 정적 배포

## 결론

`rag.lgbtqplus.online`은 Cloudflare Pages 정적 사이트로 올릴 수 있다.

정적 배포에서는 Next.js API route와 MCP stdio 서버가 실행되지 않는다. 대신 RAG 패키지를 미리 생성해서 정적 파일로 제공한다.

## 빌드 명령

```bash
pnpm cloudflare:build
```

RAG 내용을 새로 만들려면 먼저 실행한다.

```bash
pnpm rag:export
```

생성 위치:

```text
dist/cloudflare-static
```

포함 파일:

- `index.html`
- `_headers`
- `_redirects`
- `rag/manifest.json`
- `rag/documents.jsonl`
- `rag/chunks.jsonl`
- `rag/trans-medical-rag-package.json`
- `rag/trans-medical-rag-package.zip`

## Cloudflare Pages 설정

Cloudflare Pages 프로젝트에서 다음처럼 설정한다.

| 항목 | 값 |
| --- | --- |
| Framework preset | None |
| Build command | `pnpm cloudflare:build` |
| Build output directory | `dist/cloudflare-static` |
| Root directory | repository root |

커스텀 도메인:

```text
rag.lgbtqplus.online
```

## 호환 경로

정적 사이트에서도 기존 다운로드 API 경로가 동작하도록 `_redirects`에서 rewrite한다.

| 요청 경로 | 정적 파일 |
| --- | --- |
| `/api/rag/download` | `/rag/trans-medical-rag-package.json` |
| `/api/rag/download.zip` | `/rag/trans-medical-rag-package.zip` |

## 주의

- 정적 사이트에서는 `/api/chat` 챗봇 API가 동작하지 않는다.
- MCP 서버는 정적 사이트에 올라가지 않는다. 로컬 또는 별도 서버에서 `pnpm rag:mcp`로 실행한다.
- 정적 배포는 공개 가능한 RAG 파일만 올리는 방식이다.
