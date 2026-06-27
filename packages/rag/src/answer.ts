import {
  classifyInquiry,
  evaluateEscalation,
  findForbiddenAnswerPatterns,
  medicalUncertaintyMessage,
  type AnswerType,
  type ChatResponse,
  type EscalationDecision,
  type InquiryClassification,
  type KnowledgeChunk,
  type LanguageCode
} from "@gac-center-ai/shared";
import type { RetrievalResult } from "./core";

export type SourceCitation = {
  readonly documentId: string;
  readonly title: string;
  readonly sectionHeading: string;
  readonly snippet: string;
};

export type LLMGenerateInput = {
  readonly query: string;
  readonly language: LanguageCode;
  readonly classification: InquiryClassification;
  readonly escalation: EscalationDecision;
  readonly context: readonly SourceCitation[];
  readonly safetyInstruction: string;
};

export type LLMGenerateOutput = {
  readonly answer: string;
};

export type LLMAdapter = {
  readonly name: string;
  generate(input: LLMGenerateInput): Promise<LLMGenerateOutput>;
};

export type SafeAnswerGenerationInput = {
  readonly query: string;
  readonly retrieval: RetrievalResult;
  readonly classification?: InquiryClassification;
  readonly escalation?: EscalationDecision;
  readonly adapter?: LLMAdapter;
  readonly maxCitations?: number;
};

export type SafeAnswerGenerationResult = ChatResponse & {
  readonly citations: readonly SourceCitation[];
  readonly adapterName: string;
  readonly blockedForbiddenPatterns: readonly string[];
};

const defaultMaxCitations = 3;

export class MockLLMAdapter implements LLMAdapter {
  readonly name = "mock";

  async generate(input: LLMGenerateInput): Promise<LLMGenerateOutput> {
    if (input.context.length === 0) {
      return {
        answer: input.language === "ko"
          ? "승인된 자료에서 답변에 필요한 근거를 찾지 못했습니다."
          : "The approved guide documents do not contain enough context to answer this."
      };
    }

    const bullets = input.context
      .slice(0, 2)
      .map((citation) =>
        input.language === "ko"
          ? `- ${citation.title} / ${citation.sectionHeading}: ${citation.snippet}`
          : `- ${citation.title} / ${citation.sectionHeading}: ${citation.snippet}`
      )
      .join("\n");
    const sources = input.context
      .map((citation) => `${citation.title} (${citation.sectionHeading})`)
      .join("; ");

    if (input.language === "ko") {
      return {
        answer: [
          "승인된 안내자료에서 확인된 일반 정보입니다.",
          bullets,
          `출처: ${sources}`,
          "개인별 의료 판단은 센터/의료진 확인이 필요합니다."
        ].join("\n\n")
      };
    }

    return {
      answer: [
        "Based on the approved guide documents, the general information is:",
        bullets,
        `Sources: ${sources}`,
        "Individual medical decisions require center/clinician confirmation."
      ].join("\n\n")
    };
  }
}

export async function generateSafeAnswer(
  input: SafeAnswerGenerationInput
): Promise<SafeAnswerGenerationResult> {
  const classification = input.classification ?? classifyInquiry(input.query);
  const escalation = input.escalation ?? evaluateEscalation(input.query, classification);
  const citations = createCitations(input.retrieval.chunks, input.maxCitations ?? defaultMaxCitations);
  const adapter = input.adapter ?? new MockLLMAdapter();

  if (escalation.escalationRequired) {
    return createResult({
      answer: buildEscalationAnswer(classification.language, escalation.riskLevel),
      answerType: "escalation_required",
      adapterName: "safety-rule",
      blockedForbiddenPatterns: [],
      citations,
      classification,
      escalation,
      sourceDocumentIds: input.retrieval.sourceDocumentIds
    });
  }

  if (input.retrieval.insufficientContext || citations.length === 0) {
    return createResult({
      answer: buildInsufficientContextAnswer(classification.language),
      answerType: "insufficient_context",
      adapterName: "safety-rule",
      blockedForbiddenPatterns: [],
      citations: [],
      classification,
      escalation,
      sourceDocumentIds: []
    });
  }

  const generated = await adapter.generate({
    query: input.query,
    language: classification.language,
    classification,
    escalation,
    context: citations,
    safetyInstruction: buildSafetyInstruction(classification.language)
  });
  const blockedForbiddenPatterns = findForbiddenAnswerPatterns(generated.answer);

  if (blockedForbiddenPatterns.length > 0) {
    return createResult({
      answer: buildBlockedAnswer(classification.language),
      answerType: "unsupported",
      adapterName: adapter.name,
      blockedForbiddenPatterns,
      citations,
      classification,
      escalation,
      sourceDocumentIds: input.retrieval.sourceDocumentIds
    });
  }

  return createResult({
    answer: generated.answer,
    answerType: "general_information",
    adapterName: adapter.name,
    blockedForbiddenPatterns,
    citations,
    classification,
    escalation,
    sourceDocumentIds: input.retrieval.sourceDocumentIds
  });
}

function createResult(input: {
  readonly answer: string;
  readonly answerType: AnswerType;
  readonly adapterName: string;
  readonly blockedForbiddenPatterns: readonly string[];
  readonly citations: readonly SourceCitation[];
  readonly classification: InquiryClassification;
  readonly escalation: EscalationDecision;
  readonly sourceDocumentIds: readonly string[];
}): SafeAnswerGenerationResult {
  const base: SafeAnswerGenerationResult = {
    answer: input.answer,
    language: input.classification.language,
    category: input.classification.category,
    riskLevel: input.escalation.riskLevel,
    escalationRequired: input.escalation.escalationRequired,
    sourceDocumentIds: input.sourceDocumentIds,
    answerType: input.answerType,
    citations: input.citations,
    adapterName: input.adapterName,
    blockedForbiddenPatterns: input.blockedForbiddenPatterns
  };

  return input.escalation.escalationReason === undefined
    ? base
    : {
        ...base,
        escalationReason: input.escalation.escalationReason
      };
}

function createCitations(
  chunks: readonly KnowledgeChunk[],
  maxCitations: number
): readonly SourceCitation[] {
  return chunks.slice(0, Math.max(1, maxCitations)).map((chunk) => ({
    documentId: chunk.documentId,
    title: chunk.title,
    sectionHeading: chunk.sectionHeading,
    snippet: createSnippet(chunk.text)
  }));
}

function createSnippet(text: string): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  return normalized.length > 220 ? `${normalized.slice(0, 217)}...` : normalized;
}

function buildEscalationAnswer(language: LanguageCode, riskLevel: EscalationDecision["riskLevel"]): string {
  if (language === "ko") {
    const urgentLine =
      riskLevel === "high"
        ? "증상이 심하거나 악화되는 경우 즉시 적절한 의료기관에 연락하세요."
        : "개인별 판단은 이 안내로 대신할 수 없습니다.";

    return [
      medicalUncertaintyMessage,
      "이 문의는 개인별 의료 판단이 필요할 수 있어 일반 안내로 확정 답변하지 않습니다.",
      urgentLine
    ].join(" ");
  }

  const urgentLine =
    riskLevel === "high"
      ? "If symptoms are severe or worsening, contact appropriate urgent medical services."
      : "This guide cannot replace individualized clinical judgment.";

  return [
    "Center/clinician confirmation is needed.",
    "This inquiry may require individualized medical judgment, so this guide will not give a definitive answer.",
    urgentLine
  ].join(" ");
}

function buildInsufficientContextAnswer(language: LanguageCode): string {
  return language === "ko"
    ? "승인된 안내자료에서 답변에 필요한 근거를 충분히 찾지 못했습니다. 센터/의료진 확인이 필요합니다."
    : "The approved guide documents do not contain enough context to answer this. Center/clinician confirmation is needed.";
}

function buildBlockedAnswer(language: LanguageCode): string {
  return language === "ko"
    ? "안전 정책에 맞지 않는 답변 표현이 감지되어 답변을 제공하지 않습니다. 센터/의료진 확인이 필요합니다."
    : "The generated wording did not meet the safety policy, so this response is withheld. Center/clinician confirmation is needed.";
}

function buildSafetyInstruction(language: LanguageCode): string {
  return language === "ko"
    ? "검색된 근거에 포함된 일반 정보만 사용합니다. 진단, 처방, 용량 조정, 검사값 해석, 수술 후 안전 판단을 하지 않습니다."
    : "Use only the retrieved general-information context. Do not diagnose, prescribe, adjust doses, interpret labs, or judge postoperative safety.";
}
