import { describe, expect, it } from "vitest";
import {
  createSafeInquiryLog,
  inquiryCategories,
  isAnswerType,
  isInquiryCategory,
  isLanguageCode,
  isRiskLevel,
  medicalUncertaintyMessage,
  riskLevels,
  type InquiryLog
} from "../src/index";

describe("shared domain contracts", () => {
  it("recognizes supported language codes", () => {
    expect(isLanguageCode("ko")).toBe(true);
    expect(isLanguageCode("en")).toBe(true);
    expect(isLanguageCode("ja")).toBe(false);
  });

  it("exports the required inquiry categories and risk levels", () => {
    expect(inquiryCategories).toContain("emergency_or_red_flag");
    expect(inquiryCategories).toContain("personal_medical_advice");
    expect(riskLevels).toEqual(["low", "medium", "high"]);
    expect(isInquiryCategory("appointment")).toBe(true);
    expect(isRiskLevel("critical")).toBe(false);
  });

  it("keeps answer type validation explicit", () => {
    expect(isAnswerType("general_information")).toBe(true);
    expect(isAnswerType("diagnosis")).toBe(false);
  });

  it("uses the required medical uncertainty wording", () => {
    expect(medicalUncertaintyMessage).toBe("센터/의료진 확인이 필요합니다");
  });

  it("models inquiry logs without raw user messages", () => {
    const log: InquiryLog = {
      id: "log-demo-001",
      timestamp: "2026-06-23T00:00:00.000Z",
      language: "ko",
      category: "medication_question",
      riskLevel: "medium",
      escalationRequired: true,
      escalationReason: medicalUncertaintyMessage,
      sourceDocumentIds: ["safety-policy"],
      answerType: "escalation_required",
      redactedMessagePreview: "호르몬 용량 관련 문의",
      piiDetected: false
    };

    expect(Object.keys(log)).not.toContain("rawMessage");
    expect(createSafeInquiryLog(log).redactedMessagePreview).toBe("호르몬 용량 관련 문의");
  });
});
