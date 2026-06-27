export const languageCodes = ["ko", "en"] as const;
export type LanguageCode = (typeof languageCodes)[number];

export const inquiryCategories = [
  "appointment",
  "first_visit",
  "international_patient",
  "gaht_general",
  "surgery_preparation",
  "postoperative_care",
  "medication_question",
  "emergency_or_red_flag",
  "personal_medical_advice",
  "cost",
  "documents",
  "lodging",
  "unknown"
] as const;
export type InquiryCategory = (typeof inquiryCategories)[number];

export const riskLevels = ["low", "medium", "high"] as const;
export type RiskLevel = (typeof riskLevels)[number];

export const answerTypes = [
  "general_information",
  "insufficient_context",
  "escalation_required",
  "unsupported"
] as const;
export type AnswerType = (typeof answerTypes)[number];

export type SourceMetadata = {
  readonly documentId: string;
  readonly title: string;
  readonly language: LanguageCode;
  readonly section?: string;
};

export type KnowledgeDocument = {
  readonly id: string;
  readonly language: LanguageCode;
  readonly title: string;
  readonly category: InquiryCategory;
  readonly sections: readonly {
    readonly id: string;
    readonly heading: string;
    readonly body: string;
  }[];
  readonly approvedForDemo: boolean;
  readonly sourceLabel?: string;
  readonly updatedAt?: string;
};

export type KnowledgeChunk = {
  readonly id: string;
  readonly documentId: string;
  readonly language: LanguageCode;
  readonly title: string;
  readonly sectionId: string;
  readonly sectionHeading: string;
  readonly text: string;
  readonly score?: number;
  readonly source: SourceMetadata;
};

export type FAQItem = {
  readonly id: string;
  readonly language: LanguageCode;
  readonly question: string;
  readonly answer: string;
  readonly category: InquiryCategory;
  readonly sourceDocumentId?: string;
  readonly approvedForDemo: boolean;
};

export type SafetyRule = {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly forbiddenPatterns?: readonly string[];
  readonly requiredResponse?: string;
  readonly riskLevel: RiskLevel;
};

export type EscalationRule = {
  readonly id: string;
  readonly category: InquiryCategory;
  readonly riskLevel: RiskLevel;
  readonly triggerTerms: readonly string[];
  readonly escalationRequired: boolean;
  readonly recommendedAction: string;
};

export type ChatRole = "user" | "assistant" | "system";

export type ChatMessage = {
  readonly id: string;
  readonly role: ChatRole;
  readonly language: LanguageCode;
  readonly content: string;
  readonly createdAt: string;
};

export type ChatResponse = {
  readonly answer: string;
  readonly language: LanguageCode;
  readonly category: InquiryCategory;
  readonly riskLevel: RiskLevel;
  readonly escalationRequired: boolean;
  readonly escalationReason?: string;
  readonly sourceDocumentIds: readonly string[];
  readonly answerType: AnswerType;
};

export type InquiryLog = {
  readonly id: string;
  readonly timestamp: string;
  readonly language: LanguageCode;
  readonly category: InquiryCategory;
  readonly riskLevel: RiskLevel;
  readonly escalationRequired: boolean;
  readonly escalationReason?: string;
  readonly sourceDocumentIds: readonly string[];
  readonly answerType: AnswerType;
  readonly redactedMessagePreview: string;
  readonly piiDetected: boolean;
  readonly feedback?: "helpful" | "not_helpful" | "needs_review";
};

export type RedactionResult = {
  readonly redactedText: string;
  readonly piiDetected: boolean;
  readonly matchedTypes: readonly string[];
};

export const medicalUncertaintyMessage = "센터/의료진 확인이 필요합니다";

export function isLanguageCode(value: string): value is LanguageCode {
  return (languageCodes as readonly string[]).includes(value);
}

export function isInquiryCategory(value: string): value is InquiryCategory {
  return (inquiryCategories as readonly string[]).includes(value);
}

export function isRiskLevel(value: string): value is RiskLevel {
  return (riskLevels as readonly string[]).includes(value);
}

export function isAnswerType(value: string): value is AnswerType {
  return (answerTypes as readonly string[]).includes(value);
}

export function createSafeInquiryLog(input: InquiryLog): InquiryLog {
  return {
    ...input,
    redactedMessagePreview: input.redactedMessagePreview.slice(0, 240)
  };
}

export {
  classifyInquiry,
  evaluateEscalation,
  findForbiddenAnswerPatterns,
  forbiddenAnswerPatterns,
  type EscalationDecision,
  type ForbiddenAnswerPattern,
  type InquiryClassification
} from "./classifier";
