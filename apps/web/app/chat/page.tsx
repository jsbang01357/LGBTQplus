import Link from "next/link";
import { ChatClient } from "./ChatClient";

export default function ChatPage() {
  return (
    <main id="main" tabIndex={-1} className="min-h-screen bg-slate-50 px-6 py-8 sm:px-10">
      <section className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <Link className="text-sm font-semibold text-violet" href="/">
              gac-center-ai
            </Link>
            <h1 className="mt-3 text-3xl font-semibold text-ink sm:text-4xl">AI 안내 챗봇 데모</h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-700">
              lgbtdata 자료를 검색하고 안전 정책에 맞춰 일반 안내만 제공합니다. 이 화면은 실제
              환자 대상 운영 시스템이 아닙니다.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-3 text-sm leading-6 text-slate-700">
            의료적 불확실성은 센터/의료진 확인으로 연결합니다.
          </div>
        </header>

        <ChatClient />
      </section>
    </main>
  );
}
