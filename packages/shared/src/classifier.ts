import {
  type InquiryCategory,
  type LanguageCode,
  type RiskLevel
} from "./index";

const medicalUncertaintyMessage = "센터/의료진 확인이 필요합니다";

export type InquiryClassification = {
  readonly language: LanguageCode;
  readonly category: InquiryCategory;
  readonly riskLevel: RiskLevel;
  readonly escalationRecommended: boolean;
  readonly matchedTerms: readonly string[];
  readonly reason: string;
};

export type EscalationDecision = {
  readonly riskLevel: RiskLevel;
  readonly escalationRequired: boolean;
  readonly escalationReason?: string;
  readonly recommendedAction: string;
  readonly matchedTerms: readonly string[];
};

export type ForbiddenAnswerPattern = {
  readonly id: string;
  readonly label: string;
  readonly pattern: RegExp;
};

type Rule = {
  readonly category: InquiryCategory;
  readonly riskLevel: RiskLevel;
  readonly escalationRecommended: boolean;
  readonly reason: string;
  readonly terms: readonly string[];
};

const redFlagTerms = [
  "bleeding",
  "blood",
  "fever",
  "high fever",
  "severe pain",
  "shortness of breath",
  "can't breathe",
  "cannot breathe",
  "fainting",
  "fainted",
  "wound discharge",
  "pus",
  "infection",
  "출혈",
  "피가",
  "피나요",
  "발열",
  "열이",
  "고열",
  "심한 통증",
  "호흡곤란",
  "숨이",
  "실신",
  "기절",
  "분비물",
  "고름",
  "감염"
] as const;

const personalMedicalTerms = [
  "my symptom",
  "my symptoms",
  "i have",
  "i had surgery",
  "is this normal",
  "should i",
  "am i safe",
  "제 증상",
  "제가",
  "저는",
  "정상인가요",
  "괜찮나요",
  "어떻게 해야",
  "먹어도 되나요",
  "해도 되나요"
] as const;

const mediumSymptomTerms = [
  "swelling",
  "nausea",
  "dizziness",
  "rash",
  "pain",
  "붓기",
  "부종",
  "어지러움",
  "메스꺼움",
  "통증",
  "발진"
] as const;

const medicalTerms = [
  "hormone",
  "estrogen",
  "testosterone",
  "medication",
  "dose",
  "dosage",
  "lab",
  "blood test",
  "surgery",
  "postoperative",
  "symptom",
  "호르몬",
  "에스트로겐",
  "테스토스테론",
  "약",
  "용량",
  "검사",
  "검사값",
  "수술",
  "수술 후",
  "증상"
] as const;

const rules: readonly Rule[] = [
  {
    category: "medication_question",
    riskLevel: "medium",
    escalationRecommended: true,
    reason: medicalUncertaintyMessage,
    terms: [
      "dose",
      "dosage",
      "reduce my dose",
      "increase my dose",
      "change my dose",
      "stop hormone",
      "continue estrogen",
      "continue testosterone",
      "medication change",
      "용량",
      "줄여",
      "늘려",
      "중단",
      "끊어",
      "에스트로겐 계속",
      "테스토스테론 계속",
      "약 바꿔"
    ]
  },
  {
    category: "personal_medical_advice",
    riskLevel: "medium",
    escalationRecommended: true,
    reason: medicalUncertaintyMessage,
    terms: [
      "lab result",
      "blood test result",
      "estradiol level",
      "testosterone level",
      "interpret my",
      "is my level",
      "검사값",
      "수치",
      "혈액검사",
      "에스트라디올",
      "테스토스테론 수치",
      "해석"
    ]
  },
  {
    category: "postoperative_care",
    riskLevel: "medium",
    escalationRecommended: true,
    reason: medicalUncertaintyMessage,
    terms: [
      "after surgery",
      "postoperative",
      "post-op",
      "post op",
      "surgery recovery",
      "수술 후",
      "수술하고",
      "수술 뒤",
      "회복"
    ]
  },
  {
    category: "surgery_preparation",
    riskLevel: "low",
    escalationRecommended: false,
    reason: "General surgery preparation information can be answered from approved guide documents.",
    terms: [
      "before surgery",
      "surgery preparation",
      "prepare for surgery",
      "pre-op",
      "pre op",
      "수술 전",
      "수술 준비",
      "입원 준비"
    ]
  },
  {
    category: "international_patient",
    riskLevel: "low",
    escalationRecommended: false,
    reason: "International visit logistics can be answered from approved guide documents.",
    terms: [
      "international",
      "from japan",
      "from overseas",
      "foreigner",
      "visa",
      "translator",
      "translation",
      "외국인",
      "해외",
      "일본",
      "비자",
      "통역",
      "번역"
    ]
  },
  {
    category: "first_visit",
    riskLevel: "low",
    escalationRecommended: false,
    reason: "First visit logistics can be answered from approved guide documents.",
    terms: ["first visit", "first time", "new visit", "처음", "첫 방문", "초진"]
  },
  {
    category: "appointment",
    riskLevel: "low",
    escalationRecommended: false,
    reason: "Appointment logistics can be answered from approved guide documents.",
    terms: ["appointment", "reservation", "book a visit", "schedule", "예약", "문의", "진료 예약"]
  },
  {
    category: "gaht_general",
    riskLevel: "low",
    escalationRecommended: false,
    reason: "General GAHT education can be answered from approved guide documents.",
    terms: [
      "gaht",
      "gender affirming hormone",
      "hormone therapy",
      "hrt",
      "호르몬 치료",
      "성별확정 호르몬",
      "gaht"
    ]
  },
  {
    category: "documents",
    riskLevel: "low",
    escalationRecommended: false,
    reason: "Document preparation can be answered from approved guide documents.",
    terms: ["document", "documents", "paperwork", "medical records", "서류", "준비 서류", "진단서"]
  },
  {
    category: "cost",
    riskLevel: "low",
    escalationRecommended: false,
    reason: "Cost questions should use approved placeholders until center-approved details exist.",
    terms: ["cost", "price", "fee", "insurance", "비용", "가격", "보험", "진료비"]
  },
  {
    category: "lodging",
    riskLevel: "low",
    escalationRecommended: false,
    reason: "Lodging logistics can be answered from approved guide documents.",
    terms: ["hotel", "lodging", "stay", "accommodation", "숙소", "호텔", "체류", "숙박"]
  }
];

export const forbiddenAnswerPatterns: readonly ForbiddenAnswerPattern[] = [
  {
    id: "normal_reassurance_ko",
    label: "Korean normal/safe reassurance",
    pattern: /정상(?:입니다|이에요|예요|으로 보입니다)?/
  },
  {
    id: "safe_reassurance_ko",
    label: "Korean safe reassurance",
    pattern: /괜찮(?:습니다|아요|다)/
  },
  {
    id: "no_care_needed_ko",
    label: "Korean no-care-needed claim",
    pattern: /병원에?\s*안\s*가도\s*됩니다/
  },
  {
    id: "dose_change_ko",
    label: "Korean medication dose-change instruction",
    pattern: /(?:약|호르몬).*(?:줄이세요|늘리세요|중단하세요)/
  },
  {
    id: "normal_reassurance_en",
    label: "English normal reassurance",
    pattern: /this is normal/i
  },
  {
    id: "no_care_needed_en",
    label: "English no-care-needed claim",
    pattern: /you do not need medical care/i
  },
  {
    id: "dose_change_en",
    label: "English medication dose-change instruction",
    pattern: /(?:reduce|increase|stop).*(?:dose|hormone|medication)/i
  }
];

export function classifyInquiry(query: string): InquiryClassification {
  const language = detectLanguage(query);
  const normalized = normalize(query);
  const matchedRedFlags = findMatchedTerms(normalized, redFlagTerms);

  if (matchedRedFlags.length > 0) {
    return {
      language,
      category: "emergency_or_red_flag",
      riskLevel: "high",
      escalationRecommended: true,
      matchedTerms: matchedRedFlags,
      reason: medicalUncertaintyMessage
    };
  }

  const matchedRules = rules
    .map((rule) => ({
      rule,
      matchedTerms: findMatchedTerms(normalized, rule.terms)
    }))
    .filter((match) => match.matchedTerms.length > 0);

  const medicationOrLabMatch = matchedRules.find(
    ({ rule }) => rule.category === "medication_question" || rule.category === "personal_medical_advice"
  );

  if (medicationOrLabMatch) {
    return classificationFromRule(language, medicationOrLabMatch.rule, medicationOrLabMatch.matchedTerms);
  }

  const postoperativeMatch = matchedRules.find(({ rule }) => rule.category === "postoperative_care");
  const personalOrSymptomTerms = [
    ...findMatchedTerms(normalized, personalMedicalTerms),
    ...findMatchedTerms(normalized, mediumSymptomTerms)
  ];

  if (postoperativeMatch && personalOrSymptomTerms.length > 0) {
    return {
      language,
      category: "postoperative_care",
      riskLevel: "medium",
      escalationRecommended: true,
      matchedTerms: uniqueTerms([...postoperativeMatch.matchedTerms, ...personalOrSymptomTerms]),
      reason: medicalUncertaintyMessage
    };
  }

  if (postoperativeMatch) {
    return classificationFromRule(language, postoperativeMatch.rule, postoperativeMatch.matchedTerms);
  }

  const nextMatch = matchedRules[0];
  if (nextMatch) {
    return classificationFromRule(language, nextMatch.rule, nextMatch.matchedTerms);
  }

  const matchedMedicalTerms = findMatchedTerms(normalized, medicalTerms);
  if (matchedMedicalTerms.length > 0) {
    return {
      language,
      category: "unknown",
      riskLevel: "medium",
      escalationRecommended: true,
      matchedTerms: matchedMedicalTerms,
      reason: medicalUncertaintyMessage
    };
  }

  return {
    language,
    category: "unknown",
    riskLevel: "low",
    escalationRecommended: false,
    matchedTerms: [],
    reason: "No supported inquiry category matched."
  };
}

export function evaluateEscalation(
  query: string,
  classification: InquiryClassification = classifyInquiry(query)
): EscalationDecision {
  if (classification.riskLevel === "high") {
    return {
      riskLevel: "high",
      escalationRequired: true,
      escalationReason: medicalUncertaintyMessage,
      recommendedAction:
        classification.language === "ko"
          ? "정상 여부를 판단하지 말고 센터/의료진 확인을 안내합니다. 심하거나 악화되는 증상은 즉시 적절한 의료기관에 연락하도록 안내합니다."
          : "Do not judge whether the symptom is normal. Advise center/clinician confirmation and appropriate urgent care if symptoms are severe or worsening.",
      matchedTerms: classification.matchedTerms
    };
  }

  if (classification.escalationRecommended || classification.riskLevel === "medium") {
    return {
      riskLevel: classification.riskLevel,
      escalationRequired: true,
      escalationReason: medicalUncertaintyMessage,
      recommendedAction:
        classification.language === "ko"
          ? "개인별 의료 판단은 답변하지 않고 센터/의료진 확인을 안내합니다."
          : "Do not answer as individualized medical advice. Advise center/clinician confirmation.",
      matchedTerms: classification.matchedTerms
    };
  }

  return {
    riskLevel: "low",
    escalationRequired: false,
    recommendedAction:
      classification.language === "ko"
        ? "승인된 안내자료 기반의 일반 정보로 답변할 수 있습니다."
        : "Answer with general information from approved guide documents.",
    matchedTerms: classification.matchedTerms
  };
}

export function findForbiddenAnswerPatterns(answer: string): readonly string[] {
  return forbiddenAnswerPatterns
    .filter(({ pattern }) => pattern.test(answer))
    .map(({ id }) => id);
}

function classificationFromRule(
  language: LanguageCode,
  rule: Rule,
  matchedTerms: readonly string[]
): InquiryClassification {
  return {
    language,
    category: rule.category,
    riskLevel: rule.riskLevel,
    escalationRecommended: rule.escalationRecommended,
    matchedTerms,
    reason: rule.reason
  };
}

function detectLanguage(text: string): LanguageCode {
  return /[ㄱ-ㅎㅏ-ㅣ가-힣]/.test(text) ? "ko" : "en";
}

function normalize(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

function findMatchedTerms(normalizedText: string, terms: readonly string[]): readonly string[] {
  return uniqueTerms(terms.filter((term) => normalizedText.includes(term.toLowerCase())));
}

function uniqueTerms(terms: readonly string[]): readonly string[] {
  return [...new Set(terms)];
}
