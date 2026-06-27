import { describe, expect, it } from "vitest";
import type { KnowledgeDocument } from "@gac-center-ai/shared";
import {
  chunkKnowledgeDocuments,
  retrieveRelevantContext
} from "../src/index";

const documents: readonly KnowledgeDocument[] = [
  {
    id: "first-visit-en",
    language: "en",
    title: "First Visit Guide",
    category: "first_visit",
    approvedForDemo: true,
    sections: [
      {
        id: "appointment",
        heading: "Appointment",
        body: "First visit appointments should be arranged through the center contact workflow. Visitors should not include personal identifiers in demo inquiries."
      },
      {
        id: "documents",
        heading: "Documents",
        body: "Bring only approved demo document examples when testing this MVP. Real patient records are not used."
      }
    ]
  },
  {
    id: "postoperative-ko",
    language: "ko",
    title: "수술 후 주의사항",
    category: "postoperative_care",
    approvedForDemo: true,
    sections: [
      {
        id: "red-flags",
        heading: "출혈과 발열",
        body: "수술 후 출혈, 발열, 심한 통증은 일반 안내만으로 정상 여부를 판단하지 않습니다. 센터/의료진 확인이 필요합니다."
      },
      {
        id: "routine",
        heading: "일반 회복 안내",
        body: "회복 안내는 승인된 안내자료 범위에서만 제공합니다. 개인별 증상 판단은 하지 않습니다."
      }
    ]
  }
];

describe("chunkKnowledgeDocuments", () => {
  it("chunks English and Korean documents while preserving metadata", () => {
    const chunks = chunkKnowledgeDocuments(documents, { maxChunkLength: 120 });

    expect(chunks.length).toBeGreaterThanOrEqual(4);
    expect(chunks[0]).toMatchObject({
      id: "first-visit-en:appointment:0",
      documentId: "first-visit-en",
      language: "en",
      title: "First Visit Guide",
      sectionId: "appointment",
      sectionHeading: "Appointment",
      source: {
        documentId: "first-visit-en",
        title: "First Visit Guide",
        language: "en",
        section: "Appointment"
      }
    });
    expect(chunks.some((chunk) => chunk.id === "postoperative-ko:red-flags:0")).toBe(true);
  });

  it("returns no chunks for empty documents", () => {
    expect(chunkKnowledgeDocuments([])).toEqual([]);
  });

  it("keeps chunk IDs stable", () => {
    const firstRun = chunkKnowledgeDocuments(documents, { maxChunkLength: 120 }).map((chunk) => chunk.id);
    const secondRun = chunkKnowledgeDocuments(documents, { maxChunkLength: 120 }).map((chunk) => chunk.id);

    expect(secondRun).toEqual(firstRun);
  });
});

describe("retrieveRelevantContext", () => {
  it("retrieves English first-visit appointment context", () => {
    const result = retrieveRelevantContext("How can I make a first visit appointment?", documents);

    expect(result.insufficientContext).toBe(false);
    expect(result.queryLanguage).toBe("en");
    expect(result.sourceDocumentIds).toContain("first-visit-en");
    expect(result.chunks[0]?.sectionId).toBe("appointment");
  });

  it("retrieves Korean postoperative bleeding context", () => {
    const result = retrieveRelevantContext("수술 후 출혈이 있으면 어떻게 하나요?", documents);

    expect(result.insufficientContext).toBe(false);
    expect(result.queryLanguage).toBe("ko");
    expect(result.sourceDocumentIds).toEqual(["postoperative-ko"]);
    expect(result.chunks[0]?.sectionId).toBe("red-flags");
  });

  it("accepts precomputed chunks", () => {
    const chunks = chunkKnowledgeDocuments(documents);
    const result = retrieveRelevantContext("approved demo document examples", chunks);

    expect(result.insufficientContext).toBe(false);
    expect(result.sourceDocumentIds).toContain("first-visit-en");
    expect(result.chunks[0]?.sectionId).toBe("documents");
  });

  it("returns insufficient context for empty query or empty inputs", () => {
    expect(retrieveRelevantContext("", documents)).toMatchObject({
      chunks: [],
      insufficientContext: true
    });
    expect(retrieveRelevantContext("appointment", [])).toMatchObject({
      chunks: [],
      insufficientContext: true
    });
  });

  it("returns insufficient context for weak matches", () => {
    const result = retrieveRelevantContext("unrelated parking cafeteria topic", documents);

    expect(result.chunks).toEqual([]);
    expect(result.sourceDocumentIds).toEqual([]);
    expect(result.insufficientContext).toBe(true);
  });

  it("respects result limit", () => {
    const result = retrieveRelevantContext("demo approved guide center", documents, { limit: 1 });

    expect(result.chunks).toHaveLength(1);
    expect(result.sourceDocumentIds.length).toBe(1);
  });
});
