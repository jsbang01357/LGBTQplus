import {
  MockLLMAdapter,
  chunkKnowledgeDocuments,
  generateSafeAnswer,
  retrieveRelevantContext
} from "@gac-center-ai/rag";
import { defaultLgbtdataRoot, loadLgbtdataTopicDocuments } from "@gac-center-ai/rag/lgbtdata";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const maxQuestionLength = 1000;

let cachedChunks:
  | ReturnType<typeof chunkKnowledgeDocuments>
  | undefined;

export async function POST(request: Request) {
  const body = await request.json().catch(() => undefined);
  const question = typeof body?.question === "string" ? body.question.trim() : "";

  if (question.length === 0) {
    return NextResponse.json(
      {
        error: "QUESTION_REQUIRED",
        message: "질문을 입력해주세요."
      },
      { status: 400 }
    );
  }

  if (question.length > maxQuestionLength) {
    return NextResponse.json(
      {
        error: "QUESTION_TOO_LONG",
        message: `질문은 ${maxQuestionLength}자 이하로 입력해주세요.`
      },
      { status: 400 }
    );
  }

  const chunks = getKnowledgeChunks();
  const retrieval = retrieveRelevantContext(question, chunks, {
    limit: 4,
    minScore: 1
  });
  const answer = await generateSafeAnswer({
    query: question,
    retrieval,
    adapter: new MockLLMAdapter()
  });

  return NextResponse.json({
    answer
  });
}

function getKnowledgeChunks() {
  if (cachedChunks !== undefined) {
    return cachedChunks;
  }

  const rootPath = process.env.LGBTDATA_ROOT ?? defaultLgbtdataRoot;
  const { documents } = loadLgbtdataTopicDocuments({
    rootPath,
    approvedForDemo: false
  });

  cachedChunks = chunkKnowledgeDocuments(documents);

  return cachedChunks;
}
