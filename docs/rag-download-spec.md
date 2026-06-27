# RAG 다운로드 패키지 명세

## 목적

사이트 사용자가 트랜스 의료 지식 베이스를 다른 RAG 시스템에서 재사용할 수 있도록 공개 가능한 형태로 내보낸다.

## 웹 다운로드

- URL: `/api/rag/download`
- 파일명: `trans-medical-rag-package.json`
- 형식: JSON
- 내용:
  - `manifest`
  - `documents`
  - `chunks`

웹 다운로드는 데모와 빠른 확인을 위한 단일 파일이다.

ZIP 다운로드:

- URL: `/api/rag/download.zip`
- 파일명: `trans-medical-rag-package.zip`
- 형식: ZIP
- 내용:
  - `manifest.json`
  - `documents.jsonl`
  - `chunks.jsonl`

## 빌드 산출물

개발 환경에서는 다음 명령으로 JSONL 기반 패키지를 만든다.

```bash
pnpm rag:export
```

기본 출력 위치:

```text
data/public-rag/
```

생성 파일:

| 파일 | 역할 |
| --- | --- |
| `manifest.json` | 스키마, 생성 시각, 문서 수, chunk 수, 안전 정책 |
| `documents.jsonl` | `KnowledgeDocument` 단위 문서 |
| `chunks.jsonl` | 검색용 `KnowledgeChunk` 단위 문서 조각 |
| `trans-medical-rag-package.zip` | 위 세 파일을 묶은 ZIP 다운로드 패키지 |

## MCP 서버

다음 명령으로 MCP stdio 서버를 실행한다.

```bash
pnpm rag:mcp
```

원본 경로를 명시하려면 첫 번째 인자로 root path를 넘기거나 `LGBTDATA_ROOT`를 지정한다.

```bash
pnpm --filter @gac-center-ai/rag mcp:lgbtdata /path/to/LGBTQdata
```

MCP resources:

| URI | 형식 | 내용 |
| --- | --- | --- |
| `rag://trans-medical/manifest.json` | `application/json` | manifest |
| `rag://trans-medical/documents.jsonl` | `application/x-ndjson` | 문서 JSONL |
| `rag://trans-medical/chunks.jsonl` | `application/x-ndjson` | chunk JSONL |
| `rag://trans-medical/package.json` | `application/json` | manifest/documents/chunks 단일 JSON |
| `rag://trans-medical/package.zip` | `application/zip` | ZIP blob |

MCP tool:

| Tool | 인자 | 반환 |
| --- | --- | --- |
| `download_rag_package` | `format`: `manifest`, `documents-jsonl`, `chunks-jsonl`, `json`, `zip-base64` | 선택한 RAG 패키지 포맷 |

MCP 클라이언트 설정 예시:

```json
{
  "mcpServers": {
    "trans-medical-rag": {
      "command": "pnpm",
      "args": ["--dir", "/Users/jsbang/Developer/LGBTQplus/gac-center-ai", "rag:mcp"]
    }
  }
}
```

## 스키마

현재 스키마 버전:

```text
gac-public-rag/v1
```

`manifest`는 다음 내용을 포함한다.

- `packageName`
- `generatedAt`
- `sourceLabel`
- `documentCount`
- `chunkCount`
- `files`
- `safety`

## 운영 메모

- 공개 패키지에는 로컬 절대경로를 넣지 않는다.
- 원본 Markdown은 `lgbtdata`를 source of truth로 유지한다.
- 공개 RAG는 진단, 처방, 용량 조정, 검사값 해석, 수술 후 정상/비정상 판단에 쓰지 않는다.
- 향후 source registry와 crawler가 추가되면, 승인 상태가 확인된 문서만 공개 패키지에 포함한다.
