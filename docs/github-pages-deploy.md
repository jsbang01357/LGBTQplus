# GitHub Pages 배포

## 결론

RAG 다운로드 전용 사이트는 GitHub Pages에 올리는 것이 가장 단순하다.

대상 repo 후보:

```text
MedicalFrame/lgbtqplus
```

현재 로컬 remote는 `jsbang01357/gac-center-ai`이고, `MedicalFrame/lgbtqplus` repo는 아직 생성되지 않은 상태였다.

## 배포 방식

`.github/workflows/pages.yml`이 다음 순서로 배포한다.

1. pnpm 의존성 설치
2. `pnpm pages:build`
3. `dist/cloudflare-static`을 Pages artifact로 업로드
4. GitHub Pages에 배포

`pnpm pages:build`는 커밋된 `data/public-rag` 패키지를 사용한다. RAG 내용을 갱신하려면 로컬에서 먼저 다음을 실행하고 결과 파일을 함께 커밋한다.

```bash
pnpm rag:export
```

정적 산출물은 다음을 포함한다.

- `index.html`
- `CNAME`
- `_headers`
- `_redirects`
- `rag/manifest.json`
- `rag/documents.jsonl`
- `rag/chunks.jsonl`
- `rag/trans-medical-rag-package.json`
- `rag/trans-medical-rag-package.zip`

## 커스텀 도메인

workflow는 기본적으로 다음 CNAME을 생성한다.

```text
rag.lgbtqplus.online
```

GitHub Pages repo 설정에서 custom domain도 같은 값으로 설정한다.

## GitHub repo 준비

repo를 새로 만들 경우:

```bash
gh repo create MedicalFrame/lgbtqplus --private --source=. --remote=medicalframe --push
```

공개 repo로 둘 경우 `--private` 대신 `--public`을 쓴다.

Pages 설정은 GitHub UI에서:

```text
Settings -> Pages -> Source: GitHub Actions
Custom domain: rag.lgbtqplus.online
```

또는 API/CLI로 설정할 수 있다.

## DNS

`lgbtqplus.online` DNS에서 다음 레코드를 둔다.

```text
CNAME rag medicalframe.github.io
```

조직 Pages 도메인은 일반적으로 `medicalframe.github.io`를 사용한다.

## 주의

- GitHub Pages는 정적 파일만 제공한다.
- `/api/chat` 같은 서버 API는 동작하지 않는다.
- `/api/rag/download`와 `/api/rag/download.zip`은 `_redirects`가 있는 Cloudflare Pages에서는 rewrite로 동작한다. GitHub Pages는 `_redirects`를 처리하지 않으므로, GitHub Pages에서는 `/rag/trans-medical-rag-package.json`과 `/rag/trans-medical-rag-package.zip` 직접 경로를 기본으로 사용한다.
- MCP 서버는 GitHub Pages에 올라가지 않는다. MCP는 `pnpm rag:mcp`로 별도 실행한다.
