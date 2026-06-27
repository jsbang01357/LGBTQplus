import type { KnowledgeChunk, KnowledgeDocument, LanguageCode } from "@gac-center-ai/shared";

export type ChunkKnowledgeDocumentsOptions = {
  readonly maxChunkLength?: number;
};

export type RetrieveRelevantContextOptions = {
  readonly limit?: number;
  readonly minScore?: number;
};

export type RetrievalResult = {
  readonly query: string;
  readonly queryLanguage: LanguageCode;
  readonly chunks: readonly KnowledgeChunk[];
  readonly sourceDocumentIds: readonly string[];
  readonly insufficientContext: boolean;
};

export type RagPackageStatus = {
  readonly packageName: "@gac-center-ai/rag";
  readonly externalAiCallsEnabled: false;
  readonly retrievalImplemented: true;
  readonly message: string;
};

const defaultMaxChunkLength = 700;
const defaultLimit = 5;
const defaultMinScore = 1;

export function getRagPackageStatus(): RagPackageStatus {
  return {
    packageName: "@gac-center-ai/rag",
    externalAiCallsEnabled: false,
    retrievalImplemented: true,
    message: "Deterministic chunking, keyword retrieval, and safe mock answer generation are available. No external AI calls are used."
  };
}

export function chunkKnowledgeDocuments(
  documents: readonly KnowledgeDocument[],
  options: ChunkKnowledgeDocumentsOptions = {}
): readonly KnowledgeChunk[] {
  const maxChunkLength = Math.max(120, options.maxChunkLength ?? defaultMaxChunkLength);

  return documents.flatMap((document) =>
    document.sections.flatMap((section) => {
      const texts = splitSectionText(section.body, maxChunkLength);

      return texts.map((text, index) => ({
        id: `${document.id}:${section.id}:${index}`,
        documentId: document.id,
        language: document.language,
        title: document.title,
        sectionId: section.id,
        sectionHeading: section.heading,
        text,
        source: {
          documentId: document.id,
          title: document.title,
          language: document.language,
          section: section.heading
        }
      }));
    })
  );
}

export function retrieveRelevantContext(
  query: string,
  documentsOrChunks: readonly KnowledgeDocument[] | readonly KnowledgeChunk[],
  options: RetrieveRelevantContextOptions = {}
): RetrievalResult {
  const normalizedQuery = normalize(query);
  const queryLanguage = detectLanguage(query);
  const limit = Math.max(1, options.limit ?? defaultLimit);
  const minScore = options.minScore ?? defaultMinScore;

  if (normalizedQuery.length === 0 || documentsOrChunks.length === 0) {
    return emptyRetrievalResult(query, queryLanguage);
  }

  const chunks = isKnowledgeDocumentArray(documentsOrChunks)
    ? chunkKnowledgeDocuments(documentsOrChunks)
    : documentsOrChunks;
  const queryTokens = tokenize(normalizedQuery, queryLanguage);

  if (queryTokens.length === 0 || chunks.length === 0) {
    return emptyRetrievalResult(query, queryLanguage);
  }

  const scoredChunks = chunks
    .map((chunk) => ({
      ...chunk,
      score: scoreChunk(chunk, queryTokens, normalizedQuery)
    }))
    .filter((chunk) => chunk.score >= minScore)
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score;
      }
      return left.id.localeCompare(right.id);
    })
    .slice(0, limit);

  return {
    query,
    queryLanguage,
    chunks: scoredChunks,
    sourceDocumentIds: unique(scoredChunks.map((chunk) => chunk.documentId)),
    insufficientContext: scoredChunks.length === 0
  };
}

function splitSectionText(text: string, maxChunkLength: number): readonly string[] {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((paragraph) => normalizeWhitespace(paragraph))
    .filter((paragraph) => paragraph.length > 0);

  const chunks: string[] = [];

  for (const paragraph of paragraphs) {
    const sentences = splitSentences(paragraph);
    let current = "";

    for (const sentence of sentences) {
      if (sentence.length > maxChunkLength) {
        if (current.length > 0) {
          chunks.push(current);
          current = "";
        }
        chunks.push(...splitLongText(sentence, maxChunkLength));
        continue;
      }

      const candidate = current.length > 0 ? `${current} ${sentence}` : sentence;
      if (candidate.length > maxChunkLength && current.length > 0) {
        chunks.push(current);
        current = sentence;
      } else {
        current = candidate;
      }
    }

    if (current.length > 0) {
      chunks.push(current);
    }
  }

  return chunks;
}

function splitSentences(text: string): readonly string[] {
  return text
    .split(/(?<=[.!?。！？])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0);
}

function splitLongText(text: string, maxChunkLength: number): readonly string[] {
  const chunks: string[] = [];
  let remaining = text;

  while (remaining.length > maxChunkLength) {
    const slice = remaining.slice(0, maxChunkLength);
    const splitAt = Math.max(slice.lastIndexOf(" "), slice.lastIndexOf("다."));

    if (splitAt > maxChunkLength * 0.5) {
      chunks.push(remaining.slice(0, splitAt).trim());
      remaining = remaining.slice(splitAt).trim();
    } else {
      chunks.push(slice.trim());
      remaining = remaining.slice(maxChunkLength).trim();
    }
  }

  if (remaining.length > 0) {
    chunks.push(remaining);
  }

  return chunks;
}

function scoreChunk(
  chunk: KnowledgeChunk,
  queryTokens: readonly string[],
  normalizedQuery: string
): number {
  const title = normalize(chunk.title);
  const heading = normalize(chunk.sectionHeading);
  const text = normalize(chunk.text);
  const searchable = `${title} ${heading} ${text}`;

  let score = 0;

  for (const token of queryTokens) {
    if (title.includes(token)) {
      score += 4;
    }
    if (heading.includes(token)) {
      score += 3;
    }
    if (text.includes(token)) {
      score += 1;
    }
  }

  if (text.includes(normalizedQuery) || heading.includes(normalizedQuery)) {
    score += 5;
  }

  if (chunk.language === detectLanguage(normalizedQuery)) {
    score += 0.25;
  }

  return searchable.includes(normalizedQuery) ? score + 1 : score;
}

function tokenize(normalizedText: string, language: LanguageCode): readonly string[] {
  const roughTokens = normalizedText
    .split(/[^a-z0-9ㄱ-ㅎㅏ-ㅣ가-힣]+/i)
    .map((token) => token.trim().toLowerCase())
    .filter((token) => token.length >= 2);

  if (language === "ko") {
    return unique([
      ...roughTokens,
      ...extractKoreanPhrases(normalizedText)
    ]);
  }

  return unique(roughTokens.filter((token) => !englishStopWords.has(token)));
}

function extractKoreanPhrases(text: string): readonly string[] {
  const phrases = [
    "첫 방문",
    "진료 예약",
    "수술 전",
    "수술 후",
    "호르몬 치료",
    "외국인",
    "준비 서류",
    "출혈",
    "발열",
    "통증",
    "센터",
    "의료진"
  ];

  return phrases.filter((phrase) => text.includes(phrase));
}

function isKnowledgeDocumentArray(
  values: readonly KnowledgeDocument[] | readonly KnowledgeChunk[]
): values is readonly KnowledgeDocument[] {
  const firstValue = values[0];
  return firstValue !== undefined && "sections" in firstValue;
}

function detectLanguage(text: string): LanguageCode {
  return /[ㄱ-ㅎㅏ-ㅣ가-힣]/.test(text) ? "ko" : "en";
}

function normalize(text: string): string {
  return normalizeWhitespace(text).toLowerCase();
}

function normalizeWhitespace(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function unique<T>(values: readonly T[]): readonly T[] {
  return [...new Set(values)];
}

function emptyRetrievalResult(query: string, queryLanguage: LanguageCode): RetrievalResult {
  return {
    query,
    queryLanguage,
    chunks: [],
    sourceDocumentIds: [],
    insufficientContext: true
  };
}

const englishStopWords = new Set([
  "about",
  "after",
  "before",
  "could",
  "does",
  "from",
  "have",
  "help",
  "how",
  "into",
  "near",
  "need",
  "should",
  "that",
  "the",
  "this",
  "want",
  "what",
  "when",
  "where",
  "with",
  "your"
]);
