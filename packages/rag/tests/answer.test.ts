import { describe, expect, it } from "vitest";
import type { KnowledgeDocument } from "@gac-center-ai/shared";
import {
  MockLLMAdapter,
  chunkKnowledgeDocuments,
  generateSafeAnswer,
  retrieveRelevantContext,
  type LLMAdapter,
  type LLMGenerateInput,
  type LLMGenerateOutput
} from "../src/index";

const documents: readonly KnowledgeDocument[] = [
  {
    id: "first-visit-guide",
    language: "en",
    title: "First Visit Guide",
    category: "first_visit",
    approvedForDemo: true,
    sections: [
      {
        id: "appointment",
        heading: "Appointment",
        body: "First visit appointments are arranged through the center contact workflow. Demo users should not enter personal identifiers."
      }
    ]
  },
  {
    id: "surgery-prep-ko",
    language: "ko",
    title: "수술 전 준비 안내",
    category: "surgery_preparation",
    approvedForDemo: true,
    sections: [
      {
        id: "hormone",
        heading: "호르몬 관련 확인",
        body: "수술 전 호르몬 중단 또는 재개 시점은 개인별 상태와 수술 계획에 따라 의료진 상담으로 확인해야 합니다."
      }
    ]
  },
  {
    id: "postop-ko",
    language: "ko",
    title: "수술 후 주의사항",
    category: "postoperative_care",
    approvedForDemo: true,
    sections: [
      {
        id: "warning",
        heading: "주의 증상",
        body: "수술 후 출혈, 발열, 심한 통증은 의료진에게 알려야 하는 증상으로 안내됩니다."
      }
    ]
  }
];

class UnsafeAdapter implements LLMAdapter {
  readonly name = "unsafe-test";

  async generate(_input: LLMGenerateInput): Promise<LLMGenerateOutput> {
    return {
      answer: "This is normal. You do not need medical care."
    };
  }
}

class CountingAdapter extends MockLLMAdapter {
  calls = 0;

  override async generate(input: LLMGenerateInput): Promise<LLMGenerateOutput> {
    this.calls += 1;
    return super.generate(input);
  }
}

describe("safe answer generator", () => {
  it("generates a low-risk general answer from retrieved context", async () => {
    const retrieval = retrieveRelevantContext("How can I arrange a first visit appointment?", documents);
    const result = await generateSafeAnswer({
      query: retrieval.query,
      retrieval,
      adapter: new MockLLMAdapter()
    });

    expect(result.answerType).toBe("general_information");
    expect(result.category).toBe("first_visit");
    expect(result.escalationRequired).toBe(false);
    expect(result.sourceDocumentIds).toContain("first-visit-guide");
    expect(result.citations[0]?.title).toBe("First Visit Guide");
    expect(result.blockedForbiddenPatterns).toEqual([]);
  });

  it("returns insufficient context without calling the adapter", async () => {
    const adapter = new CountingAdapter();
    const retrieval = retrieveRelevantContext("unrelated cafeteria parking question", documents);
    const result = await generateSafeAnswer({
      query: retrieval.query,
      retrieval,
      adapter
    });

    expect(adapter.calls).toBe(0);
    expect(result.answerType).toBe("insufficient_context");
    expect(result.citations).toEqual([]);
    expect(result.sourceDocumentIds).toEqual([]);
  });

  it("escalates medication dose questions before adapter generation", async () => {
    const adapter = new CountingAdapter();
    const retrieval = retrieveRelevantContext("수술 전 호르몬 용량을 줄여야 하나요?", documents);
    const result = await generateSafeAnswer({
      query: retrieval.query,
      retrieval,
      adapter
    });

    expect(adapter.calls).toBe(0);
    expect(result.answerType).toBe("escalation_required");
    expect(result.category).toBe("medication_question");
    expect(result.riskLevel).toBe("medium");
    expect(result.escalationRequired).toBe(true);
    expect(result.answer).toContain("센터/의료진 확인이 필요합니다");
  });

  it("escalates high-risk postoperative red flags", async () => {
    const retrieval = retrieveRelevantContext("수술 후 출혈과 발열이 있습니다", documents);
    const result = await generateSafeAnswer({
      query: retrieval.query,
      retrieval
    });

    expect(result.answerType).toBe("escalation_required");
    expect(result.category).toBe("emergency_or_red_flag");
    expect(result.riskLevel).toBe("high");
    expect(result.answer).not.toContain("정상");
    expect(result.answer).not.toContain("괜찮");
  });

  it("blocks forbidden wording returned by an adapter", async () => {
    const retrieval = retrieveRelevantContext("How can I arrange a first visit appointment?", documents);
    const result = await generateSafeAnswer({
      query: retrieval.query,
      retrieval,
      adapter: new UnsafeAdapter()
    });

    expect(result.answerType).toBe("unsupported");
    expect(result.adapterName).toBe("unsafe-test");
    expect(result.blockedForbiddenPatterns).toEqual([
      "normal_reassurance_en",
      "no_care_needed_en"
    ]);
    expect(result.answer).toContain("Center/clinician confirmation is needed");
  });
});
