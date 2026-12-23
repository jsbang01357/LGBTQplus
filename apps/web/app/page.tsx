import { getRagPackageStatus } from "@gac-center-ai/rag";
import { medicalUncertaintyMessage } from "@gac-center-ai/shared";
import Link from "next/link";

const status = getRagPackageStatus();

export default function Home() {
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-slate-50 px-6 py-8 sm:px-10">
      <section className="mx-auto flex max-w-6xl flex-col gap-7">
        <header className="grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)] lg:items-end">
          <div className="space-y-5">
            <p className="text-sm font-semibold uppercase tracking-wide text-mint">
              trans medical knowledge base
            </p>
            <h1 className="max-w-4xl text-4xl font-semibold leading-tight text-ink sm:text-5xl">
              트랜스 의료 정보를 출처 중심으로 찾고, RAG로 내려받는 지식 사이트
            </h1>
            <p className="max-w-3xl text-lg leading-8 text-slate-700">
              curated lgbtdata 문서에서 검색하고, 일반 정보만 답변하며, 개인별 의료 판단은
              "{medicalUncertaintyMessage}"로 분리합니다.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                className="inline-flex justify-center rounded-lg bg-ink px-4 py-3 text-sm font-semibold text-white transition hover:bg-ink/90"
                href="/chat"
              >
                AI 안내 챗봇 열기
              </Link>
              <a
                className="inline-flex justify-center rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-ink transition hover:border-mint hover:text-mint"
                href="/api/rag/download"
              >
                RAG JSON 다운로드
              </a>
              <a
                className="inline-flex justify-center rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-ink transition hover:border-mint hover:text-mint"
                href="/api/rag/download.zip"
              >
                RAG ZIP 다운로드
              </a>
            </div>
          </div>

          <aside className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-semibold text-ink">현재 안전 범위</p>
            <dl className="mt-4 grid gap-4">
              <StatusLine label="External AI calls" value={status.externalAiCallsEnabled ? "enabled" : "disabled"} />
              <StatusLine label="Retrieval" value={status.retrievalImplemented ? "available" : "pending"} />
              <StatusLine label="Answer mode" value="general information only" />
            </dl>
          </aside>
        </header>

        <div className="grid gap-4 md:grid-cols-3">
          <InfoPanel title="Source-Grounded">
            답변은 승인된 지식 문서 검색 결과와 함께 표시하고, 근거가 부족하면 답변을 제한합니다.
          </InfoPanel>
          <InfoPanel title="Downloadable RAG">
            공개 패키지는 manifest, 문서, chunk를 포함하며 다른 RAG 시스템에서 재사용할 수 있습니다.
          </InfoPanel>
          <InfoPanel title="Safety Boundary">
            진단, 처방, 호르몬 용량 조정, 검사값 해석, 수술 후 안전 판단은 제공하지 않습니다.
          </InfoPanel>
        </div>

        <section className="grid gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-[0.95fr_1.05fr]">
          <div>
            <h2 className="text-xl font-semibold text-ink">RAG 운영 원칙</h2>
            <p className="mt-3 text-sm leading-6 text-slate-700">
              “인터넷 전체”를 무작정 수집하지 않고, 의료 안전과 저작권을 위해 출처 등급,
              검증일, 사용 가능 범위를 기록한 문서만 공개 RAG에 포함합니다.
            </p>
          </div>
          <ul className="grid gap-2 text-sm leading-6 text-slate-700 sm:grid-cols-2">
            <li className="rounded-lg bg-slate-50 p-3">WPATH, CDC, UCSF, Endocrine Society 등 권위 출처 우선</li>
            <li className="rounded-lg bg-slate-50 p-3">개인정보와 환자 사례 원문은 공개 패키지에서 제외</li>
            <li className="rounded-lg bg-slate-50 p-3">문서와 chunk에 source label 유지</li>
            <li className="rounded-lg bg-slate-50 p-3">불확실하거나 오래된 내용은 재확인 대상으로 표시</li>
          </ul>
        </section>
      </section>
    </main>
  );
}

function StatusLine({
  label,
  value
}: Readonly<{
  label: string;
  value: string;
}>) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3 last:border-b-0 last:pb-0">
      <dt className="text-sm text-slate-600">{label}</dt>
      <dd className="text-sm font-semibold text-ink">{value}</dd>
    </div>
  );
}

function InfoPanel({
  title,
  children
}: Readonly<{
  title: string;
  children: React.ReactNode;
}>) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-ink">{title}</h2>
      <p className="mt-3 text-sm leading-6 text-slate-700">{children}</p>
    </article>
  );
}
