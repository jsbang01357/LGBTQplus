import { describe, expect, it } from "vitest";
import {
  chunkKnowledgeDocuments,
  mapExternalCategory,
  parseMarkdownKnowledgeDocument,
  retrieveRelevantContext
} from "../src/index";

const lgbtdataTopicFixture = `---
title: 질형성술 전 준비
topic_id: vaginoplasty_preop_preparation
category: preoperative_care
body_area: genital
population: transfeminine
last_verified: 2026-06-23
sources:
  - 영상에서 설명하는 성별확정 질형성술.md
  - https://example.test/source
---

# 질형성술 전 준비

## 핵심 요약

질형성술 전 준비는 정신건강 평가, 생식력 보존, 제모, 호르몬 중단, 금식, 입원 준비로 구성됩니다.

## 호르몬 중단과 혈전 예방

여성화 호르몬 요법은 혈전 위험과 관련될 수 있어 수술 전 중단 안내가 포함됩니다. 실제 기간은 의료진 상담으로 재확인해야 합니다.

## 재확인 필요

- 수술별 호르몬 중단 기간
- 금식 시작 시간
`;

describe("lgbtdata markdown parser", () => {
  it("maps external lgbtdata markdown into KnowledgeDocument", () => {
    const document = parseMarkdownKnowledgeDocument(lgbtdataTopicFixture, {
      idPrefix: "lgbtdata",
      sourcePath: "medical_info/topics/04_vaginoplasty_preop_preparation.md"
    });

    expect(document).toMatchObject({
      id: "lgbtdata:vaginoplasty_preop_preparation",
      language: "ko",
      title: "질형성술 전 준비",
      category: "surgery_preparation",
      approvedForDemo: false,
      updatedAt: "2026-06-23"
    });
    expect(document.sourceLabel).toContain("medical_info/topics/04_vaginoplasty_preop_preparation.md");
    expect(document.sourceLabel).toContain("https://example.test/source");
    expect(document.sections.map((section) => section.heading)).toEqual([
      "핵심 요약",
      "호르몬 중단과 혈전 예방",
      "재확인 필요"
    ]);
  });

  it("maps known external categories conservatively", () => {
    expect(mapExternalCategory("postoperative_care")).toBe("postoperative_care");
    expect(mapExternalCategory("hormone_therapy")).toBe("gaht_general");
    expect(mapExternalCategory("access_to_care")).toBe("international_patient");
    expect(mapExternalCategory("unknown_external_value")).toBe("unknown");
  });

  it("works with existing chunking and retrieval contract", () => {
    const document = parseMarkdownKnowledgeDocument(lgbtdataTopicFixture, {
      idPrefix: "lgbtdata"
    });
    const chunks = chunkKnowledgeDocuments([document]);
    const result = retrieveRelevantContext("수술 전 호르몬 중단", chunks);

    expect(chunks.length).toBeGreaterThan(0);
    expect(result.insufficientContext).toBe(false);
    expect(result.sourceDocumentIds).toEqual(["lgbtdata:vaginoplasty_preop_preparation"]);
    expect(result.chunks[0]?.sectionHeading).toBe("호르몬 중단과 혈전 예방");
  });
});
