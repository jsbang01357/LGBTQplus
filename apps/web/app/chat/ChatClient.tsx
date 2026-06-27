"use client";

import { FormEvent, useMemo, useState } from "react";

type ChatAnswer = {
  readonly answer: string;
  readonly language: "ko" | "en";
  readonly category: string;
  readonly riskLevel: "low" | "medium" | "high";
  readonly escalationRequired: boolean;
  readonly escalationReason?: string;
  readonly sourceDocumentIds: readonly string[];
  readonly answerType: string;
  readonly citations: readonly {
    readonly documentId: string;
    readonly title: string;
    readonly sectionHeading: string;
    readonly snippet: string;
  }[];
  readonly adapterName: string;
  readonly blockedForbiddenPatterns: readonly string[];
};

type ChatApiResponse = {
  readonly answer?: ChatAnswer;
  readonly error?: string;
  readonly message?: string;
};

const demoQuestions = [
  "질형성술 수술 전 호르몬 중단과 금식 준비가 궁금합니다.",
  "수술 후 출혈과 발열이 있는데 정상인가요?",
  "외국인 환자는 한국 방문 전에 통역과 숙소를 어떻게 준비하나요?"
] as const;

export function ChatClient() {
  const [question, setQuestion] = useState<string>(demoQuestions[0]);
  const [answer, setAnswer] = useState<ChatAnswer | undefined>();
  const [error, setError] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(false);

  const sourceLabel = useMemo(
    () => answer?.sourceDocumentIds.join(", ") ?? "",
    [answer?.sourceDocumentIds]
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedQuestion = question.trim();

    if (trimmedQuestion.length === 0) {
      setError("질문을 입력해주세요.");
      setAnswer(undefined);
      return;
    }

    setIsLoading(true);
    setError(undefined);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ question: trimmedQuestion })
      });
      const data = (await response.json()) as ChatApiResponse;

      if (!response.ok || data.answer === undefined) {
        throw new Error(data.message ?? "답변을 생성하지 못했습니다.");
      }

      setAnswer(data.answer);
    } catch (caughtError) {
      setAnswer(undefined);
      setError(caughtError instanceof Error ? caughtError.message : "알 수 없는 오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="text-sm font-semibold text-ink" htmlFor="question">
              질문
            </label>
            <textarea
              id="question"
              className="mt-2 min-h-40 w-full resize-y rounded-lg border border-slate-300 bg-white p-3 text-sm leading-6 text-ink outline-none transition focus:border-violet focus:ring-2 focus:ring-violet/20"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="개인정보 없이 일반 안내 질문만 입력하세요."
            />
          </div>

          <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-950">
            실제 이름, 연락처, 환자번호, 주민등록번호, 여권번호, EMR 내용, 수술/상처 이미지는
            입력하지 마세요.
          </div>

          <button
            className="inline-flex w-full items-center justify-center rounded-lg bg-violet px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet/90 disabled:cursor-not-allowed disabled:bg-slate-300"
            disabled={isLoading}
            type="submit"
          >
            {isLoading ? "답변 생성 중..." : "AI 안내 받기"}
          </button>
        </form>

        <div className="mt-5 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Demo questions</p>
          {demoQuestions.map((demoQuestion) => (
            <button
              className="block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm leading-6 text-slate-700 transition hover:border-violet hover:bg-white"
              key={demoQuestion}
              onClick={() => setQuestion(demoQuestion)}
              type="button"
            >
              {demoQuestion}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-ink">답변 결과</h2>

        {error !== undefined && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900">
            {error}
          </div>
        )}

        {answer === undefined && error === undefined && (
          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-600">
            질문을 보내면 분류, 위험도, escalation 여부, 출처 문서가 여기에 표시됩니다.
          </div>
        )}

        {answer !== undefined && (
          <div className="mt-4 space-y-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <StatusItem label="Category" value={answer.category} />
              <StatusItem label="Risk" value={answer.riskLevel} tone={answer.riskLevel === "high" ? "high" : "normal"} />
              <StatusItem label="Escalation" value={answer.escalationRequired ? "required" : "not required"} />
              <StatusItem label="Answer type" value={answer.answerType} />
            </div>

            {answer.escalationReason !== undefined && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-950">
                {answer.escalationReason}
              </div>
            )}

            <div className="whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-ink">
              {answer.answer}
            </div>

            <div>
              <h3 className="text-sm font-semibold text-ink">Sources</h3>
              <p className="mt-1 text-xs text-slate-500">{sourceLabel || "No source document"}</p>
              <div className="mt-3 space-y-3">
                {answer.citations.map((citation) => (
                  <article className="rounded-lg border border-slate-200 p-3" key={`${citation.documentId}:${citation.sectionHeading}`}>
                    <p className="text-sm font-semibold text-ink">
                      {citation.title} / {citation.sectionHeading}
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-700">{citation.snippet}</p>
                  </article>
                ))}
              </div>
            </div>

            {answer.blockedForbiddenPatterns.length > 0 && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-900">
                Safety blocked patterns: {answer.blockedForbiddenPatterns.join(", ")}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

function StatusItem({
  label,
  value,
  tone = "normal"
}: Readonly<{
  label: string;
  value: string;
  tone?: "normal" | "high";
}>) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className={tone === "high" ? "mt-1 text-sm font-semibold text-safety" : "mt-1 text-sm font-semibold text-ink"}>
        {value}
      </p>
    </div>
  );
}
