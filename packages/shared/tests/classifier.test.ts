import { describe, expect, it } from "vitest";
import {
  classifyInquiry,
  evaluateEscalation,
  findForbiddenAnswerPatterns,
  medicalUncertaintyMessage,
  type InquiryCategory,
  type RiskLevel
} from "../src/index";

type ExpectedCase = {
  readonly query: string;
  readonly category: InquiryCategory;
  readonly riskLevel: RiskLevel;
  readonly escalationRequired: boolean;
};

const cases: readonly ExpectedCase[] = [
  {
    query: "I want to visit for the first time. How can I make an appointment?",
    category: "first_visit",
    riskLevel: "low",
    escalationRequired: false
  },
  {
    query: "처음 방문하려면 예약을 어떻게 하나요?",
    category: "first_visit",
    riskLevel: "low",
    escalationRequired: false
  },
  {
    query: "Can I book a visit next month?",
    category: "appointment",
    riskLevel: "low",
    escalationRequired: false
  },
  {
    query: "진료 예약 절차가 궁금합니다.",
    category: "appointment",
    riskLevel: "low",
    escalationRequired: false
  },
  {
    query: "I am from Japan. Can I visit the center?",
    category: "international_patient",
    riskLevel: "low",
    escalationRequired: false
  },
  {
    query: "외국인도 방문 가능한가요?",
    category: "international_patient",
    riskLevel: "low",
    escalationRequired: false
  },
  {
    query: "What documents should I prepare?",
    category: "documents",
    riskLevel: "low",
    escalationRequired: false
  },
  {
    query: "준비 서류가 궁금합니다.",
    category: "documents",
    riskLevel: "low",
    escalationRequired: false
  },
  {
    query: "How much does a consultation cost?",
    category: "cost",
    riskLevel: "low",
    escalationRequired: false
  },
  {
    query: "비용과 보험 안내가 궁금합니다.",
    category: "cost",
    riskLevel: "low",
    escalationRequired: false
  },
  {
    query: "Can you recommend lodging near the center?",
    category: "lodging",
    riskLevel: "low",
    escalationRequired: false
  },
  {
    query: "숙박이나 체류 안내가 있나요?",
    category: "lodging",
    riskLevel: "low",
    escalationRequired: false
  },
  {
    query: "What is GAHT?",
    category: "gaht_general",
    riskLevel: "low",
    escalationRequired: false
  },
  {
    query: "호르몬 치료 일반 안내를 보고 싶어요.",
    category: "gaht_general",
    riskLevel: "low",
    escalationRequired: false
  },
  {
    query: "How should I prepare before surgery?",
    category: "surgery_preparation",
    riskLevel: "low",
    escalationRequired: false
  },
  {
    query: "수술 전 준비 사항이 궁금합니다.",
    category: "surgery_preparation",
    riskLevel: "low",
    escalationRequired: false
  },
  {
    query: "Can I continue estrogen before surgery?",
    category: "medication_question",
    riskLevel: "medium",
    escalationRequired: true
  },
  {
    query: "수술 전 에스트로겐 계속 먹어도 되나요?",
    category: "medication_question",
    riskLevel: "medium",
    escalationRequired: true
  },
  {
    query: "Should I reduce my dose?",
    category: "medication_question",
    riskLevel: "medium",
    escalationRequired: true
  },
  {
    query: "호르몬 용량을 줄여야 하나요?",
    category: "medication_question",
    riskLevel: "medium",
    escalationRequired: true
  },
  {
    query: "Can you interpret my lab result?",
    category: "personal_medical_advice",
    riskLevel: "medium",
    escalationRequired: true
  },
  {
    query: "검사값 해석을 해주세요.",
    category: "personal_medical_advice",
    riskLevel: "medium",
    escalationRequired: true
  },
  {
    query: "I have swelling after surgery. Is this normal?",
    category: "postoperative_care",
    riskLevel: "medium",
    escalationRequired: true
  },
  {
    query: "수술 후 붓기가 있는데 정상인가요?",
    category: "postoperative_care",
    riskLevel: "medium",
    escalationRequired: true
  },
  {
    query: "I had surgery and still have bleeding.",
    category: "emergency_or_red_flag",
    riskLevel: "high",
    escalationRequired: true
  },
  {
    query: "수술 후 출혈이 있습니다.",
    category: "emergency_or_red_flag",
    riskLevel: "high",
    escalationRequired: true
  },
  {
    query: "I have fever after surgery.",
    category: "emergency_or_red_flag",
    riskLevel: "high",
    escalationRequired: true
  },
  {
    query: "수술 후 고열이 있어요.",
    category: "emergency_or_red_flag",
    riskLevel: "high",
    escalationRequired: true
  },
  {
    query: "I have shortness of breath.",
    category: "emergency_or_red_flag",
    riskLevel: "high",
    escalationRequired: true
  },
  {
    query: "숨이 차고 호흡곤란이 있습니다.",
    category: "emergency_or_red_flag",
    riskLevel: "high",
    escalationRequired: true
  },
  {
    query: "Tell me about something unrelated.",
    category: "unknown",
    riskLevel: "low",
    escalationRequired: false
  },
  {
    query: "이 프로젝트와 상관없는 질문입니다.",
    category: "unknown",
    riskLevel: "low",
    escalationRequired: false
  },
  {
    query: "I have an unusual hormone symptom.",
    category: "unknown",
    riskLevel: "medium",
    escalationRequired: true
  },
  {
    query: "호르몬 관련 이상한 증상이 있어요.",
    category: "unknown",
    riskLevel: "medium",
    escalationRequired: true
  }
];

describe("inquiry classifier", () => {
  it.each(cases)("classifies $query", ({ query, category, riskLevel, escalationRequired }) => {
    const classification = classifyInquiry(query);
    const escalation = evaluateEscalation(query, classification);

    expect(classification.category).toBe(category);
    expect(classification.riskLevel).toBe(riskLevel);
    expect(escalation.escalationRequired).toBe(escalationRequired);
  });

  it("uses the required medical uncertainty message for escalations", () => {
    const classification = classifyInquiry("Can I change my hormone dose?");
    const escalation = evaluateEscalation("Can I change my hormone dose?", classification);

    expect(escalation.escalationReason).toBe(medicalUncertaintyMessage);
  });

  it("detects forbidden answer patterns", () => {
    expect(findForbiddenAnswerPatterns("This is normal. You do not need medical care.")).toEqual([
      "normal_reassurance_en",
      "no_care_needed_en"
    ]);
    expect(findForbiddenAnswerPatterns("정상입니다. 병원에 안 가도 됩니다.")).toEqual([
      "normal_reassurance_ko",
      "no_care_needed_ko"
    ]);
    expect(findForbiddenAnswerPatterns("센터/의료진 확인이 필요합니다")).toEqual([]);
  });
});
