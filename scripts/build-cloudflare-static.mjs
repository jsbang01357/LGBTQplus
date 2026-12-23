import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const rootDirectory = resolve(dirname(new URL(import.meta.url).pathname), "..");
const publicRagDirectory = join(rootDirectory, "data", "public-rag");
const outputDirectory = join(rootDirectory, "dist", "cloudflare-static");
const outputRagDirectory = join(outputDirectory, "rag");
const siteCname = process.env.SITE_CNAME?.trim();

const sourcePaths = {
  manifest: join(publicRagDirectory, "manifest.json"),
  documents: join(publicRagDirectory, "documents.jsonl"),
  chunks: join(publicRagDirectory, "chunks.jsonl"),
  zip: join(publicRagDirectory, "trans-medical-rag-package.zip")
};

const outputPaths = {
  manifest: join(outputRagDirectory, "manifest.json"),
  documents: join(outputRagDirectory, "documents.jsonl"),
  chunks: join(outputRagDirectory, "chunks.jsonl"),
  packageJson: join(outputRagDirectory, "trans-medical-rag-package.json"),
  zip: join(outputRagDirectory, "trans-medical-rag-package.zip")
};

const manifest = readJsonFile(sourcePaths.manifest);
const documents = readJsonLines(sourcePaths.documents);
const chunks = readJsonLines(sourcePaths.chunks);

rmSync(outputDirectory, { force: true, recursive: true });
mkdirSync(outputRagDirectory, { recursive: true });

copyFileSync(sourcePaths.manifest, outputPaths.manifest);
copyFileSync(sourcePaths.documents, outputPaths.documents);
copyFileSync(sourcePaths.chunks, outputPaths.chunks);
copyFileSync(sourcePaths.zip, outputPaths.zip);
writeFileSync(
  outputPaths.packageJson,
  `${JSON.stringify({ manifest, documents, chunks }, null, 2)}\n`,
  "utf8"
);
writeFileSync(join(outputDirectory, "index.html"), buildIndexHtml(manifest), "utf8");
writeFileSync(join(outputDirectory, "_headers"), buildHeaders(), "utf8");
writeFileSync(join(outputDirectory, "_redirects"), buildRedirects(), "utf8");
if (siteCname !== undefined && siteCname.length > 0) {
  writeFileSync(join(outputDirectory, "CNAME"), `${siteCname}\n`, "utf8");
}
writeFileSync(
  join(outputDirectory, "robots.txt"),
  "User-agent: *\nAllow: /\n",
  "utf8"
);

console.log(`Static site: ${outputDirectory}`);
console.log(`RAG documents: ${manifest.documentCount}`);
console.log(`RAG chunks: ${manifest.chunkCount}`);
if (siteCname !== undefined && siteCname.length > 0) {
  console.log(`CNAME: ${siteCname}`);
}

function readJsonFile(filePath) {
  return JSON.parse(readFileSync(filePath, "utf8"));
}

function readJsonLines(filePath) {
  const raw = readFileSync(filePath, "utf8").trim();

  return raw.length === 0
    ? []
    : raw.split("\n").map((line) => JSON.parse(line));
}

function buildIndexHtml(ragManifest) {
  const generatedAt = new Date(ragManifest.generatedAt).toLocaleString("ko-KR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Seoul"
  });

  return `<!doctype html>
<html lang="ko">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Trans Medical RAG</title>
    <meta
      name="description"
      content="출처 기반 트랜스 의료 RAG 패키지 다운로드"
    />
    <style>
      :root {
        color-scheme: light;
        --ink: #172026;
        --muted: #64748b;
        --line: #dbe3ea;
        --panel: #ffffff;
        --bg: #f8fafc;
        --mint: #0f766e;
      }

      * {
        box-sizing: border-box;
      }

      :focus-visible {
        outline: 3px solid var(--mint);
        outline-offset: 3px;
      }

      .skip {
        position: fixed;
        left: 12px;
        top: -100px;
        padding: 10px 16px;
        background: var(--ink);
        color: #fff;
      }

      .skip:focus {
        top: 12px;
      }

      body {
        margin: 0;
        background: var(--bg);
        color: var(--ink);
        font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }

      main {
        width: min(1080px, calc(100% - 40px));
        margin: 0 auto;
        padding: 56px 0;
      }

      header {
        display: grid;
        grid-template-columns: minmax(0, 1.15fr) minmax(280px, 0.85fr);
        gap: 28px;
        align-items: end;
      }

      h1 {
        max-width: 760px;
        margin: 12px 0 0;
        font-size: clamp(2.25rem, 6vw, 4.75rem);
        line-height: 1.02;
        letter-spacing: 0;
      }

      p {
        color: var(--muted);
        line-height: 1.75;
      }

      .eyebrow {
        color: var(--mint);
        font-size: 0.78rem;
        font-weight: 750;
        letter-spacing: 0.08em;
        text-transform: uppercase;
      }

      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-top: 26px;
      }

      a {
        color: inherit;
      }

      .button {
        display: inline-flex;
        min-height: 44px;
        align-items: center;
        justify-content: center;
        border: 1px solid var(--line);
        border-radius: 8px;
        background: var(--panel);
        padding: 0 16px;
        font-size: 0.92rem;
        font-weight: 700;
        text-decoration: none;
      }

      .button.primary {
        border-color: var(--ink);
        background: var(--ink);
        color: white;
      }

      .panel {
        border: 1px solid var(--line);
        border-radius: 8px;
        background: var(--panel);
        padding: 22px;
      }

      dl {
        display: grid;
        gap: 14px;
        margin: 16px 0 0;
      }

      .row {
        display: flex;
        justify-content: space-between;
        gap: 18px;
        border-bottom: 1px solid #edf2f7;
        padding-bottom: 12px;
      }

      .row:last-child {
        border-bottom: 0;
        padding-bottom: 0;
      }

      dt {
        color: var(--muted);
      }

      dd {
        margin: 0;
        font-weight: 750;
      }

      section {
        margin-top: 26px;
      }

      .grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 14px;
      }

      h2 {
        margin: 0;
        font-size: 1rem;
      }

      .card p {
        margin-bottom: 0;
        font-size: 0.92rem;
      }

      footer {
        margin-top: 32px;
        color: var(--muted);
        font-size: 0.86rem;
        line-height: 1.7;
      }

      @media (max-width: 760px) {
        main {
          width: min(100% - 28px, 1080px);
          padding: 34px 0;
        }

        header,
        .grid {
          grid-template-columns: 1fr;
        }

        .actions {
          display: grid;
        }
      }
    </style>
  </head>
  <body>
    <a class="skip" href="#main">본문으로 건너뛰기</a>
    <main id="main" tabindex="-1">
      <header>
        <div>
          <div class="eyebrow">trans medical knowledge base</div>
          <h1>트랜스 의료 RAG 정적 다운로드</h1>
          <p>
            출처 기반으로 정리한 트랜스 의료 지식 베이스를 ZIP, JSON, JSONL 형식으로 내려받을 수 있습니다.
            이 정적 사이트는 일반 정보 검색용 패키지만 제공합니다.
          </p>
          <div class="actions">
            <a class="button primary" href="/rag/trans-medical-rag-package.zip">ZIP 다운로드</a>
            <a class="button" href="/rag/trans-medical-rag-package.json">JSON 다운로드</a>
            <a class="button" href="/rag/manifest.json">manifest 보기</a>
          </div>
        </div>
        <aside class="panel">
          <h2>패키지 상태</h2>
          <dl>
            <div class="row">
              <dt>문서</dt>
              <dd>${escapeHtml(String(ragManifest.documentCount))}</dd>
            </div>
            <div class="row">
              <dt>Chunk</dt>
              <dd>${escapeHtml(String(ragManifest.chunkCount))}</dd>
            </div>
            <div class="row">
              <dt>생성 시각</dt>
              <dd>${escapeHtml(generatedAt)}</dd>
            </div>
          </dl>
        </aside>
      </header>

      <section class="grid">
        <article class="panel card">
          <h2>ZIP</h2>
          <p>manifest, documents JSONL, chunks JSONL을 한 번에 받는 기본 배포 형식입니다.</p>
        </article>
        <article class="panel card">
          <h2>JSONL</h2>
          <p>외부 RAG 파이프라인에서 streaming/import 하기 좋은 문서와 chunk 파일을 제공합니다.</p>
        </article>
        <article class="panel card">
          <h2>Safety</h2>
          <p>진단, 처방, 용량 조정, 검사값 해석, 수술 후 안전 판단에는 사용하지 않습니다.</p>
        </article>
      </section>

      <section class="panel">
        <h2>직접 파일</h2>
        <p>
          <a href="/rag/documents.jsonl">documents.jsonl</a> ·
          <a href="/rag/chunks.jsonl">chunks.jsonl</a> ·
          <a href="/rag/trans-medical-rag-package.json">trans-medical-rag-package.json</a>
        </p>
      </section>

      <footer>
        개인 의료 판단이 필요한 질문은 이 패키지로 확정하지 않습니다.
        의료적 불확실성이 있으면 센터/의료진 확인이 필요합니다.
      </footer>
    </main>
  </body>
</html>
`;
}

function buildHeaders() {
  return `/*
  X-Content-Type-Options: nosniff

/rag/*.json
  Content-Type: application/json; charset=utf-8
  Cache-Control: public, max-age=300

/rag/*.jsonl
  Content-Type: application/x-ndjson; charset=utf-8
  Cache-Control: public, max-age=300

/rag/*.zip
  Content-Type: application/zip
  Content-Disposition: attachment; filename="trans-medical-rag-package.zip"
  Cache-Control: public, max-age=300
`;
}

function buildRedirects() {
  return `/api/rag/download /rag/trans-medical-rag-package.json 200
/api/rag/download.zip /rag/trans-medical-rag-package.zip 200
`;
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
