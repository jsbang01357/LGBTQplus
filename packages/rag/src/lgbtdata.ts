import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { KnowledgeDocument } from "@gac-center-ai/shared";
import {
  chunkKnowledgeDocuments,
  retrieveRelevantContext,
  type RetrievalResult
} from "./core.js";
import { parseMarkdownKnowledgeDocument } from "./markdown.js";
import {
  createPublicRagExportPackage,
  writePublicRagExportPackage,
  type CreatePublicRagExportOptions,
  type PublicRagExportPackage,
  type WritePublicRagExportResult
} from "./public-export.js";

const moduleDirectory = dirname(fileURLToPath(import.meta.url));
const workspaceLgbtqdataRoot = resolve(moduleDirectory, "../../../..", "LGBTQdata");
const repoLocalLgbtdataRoot = resolve(moduleDirectory, "../../../lgbtdata");
const legacyExternalLgbtdataRoot = "/Users/jsbang/Developer/lgbtdata";
const topicDirectoryParts = ["medical_info", "topics"] as const;

export const defaultLgbtdataRoot = resolveDefaultLgbtdataRoot();

export type LoadLgbtdataTopicDocumentsOptions = {
  readonly rootPath?: string;
  readonly approvedForDemo?: boolean;
};

export type LgbtdataTopicLoadResult = {
  readonly rootPath: string;
  readonly topicDirectory: string;
  readonly files: readonly string[];
  readonly documents: readonly KnowledgeDocument[];
};

export type LgbtdataRetrievalSmokeQuery = {
  readonly label: string;
  readonly query: string;
};

export type LgbtdataRetrievalSmokeResult = {
  readonly rootPath: string;
  readonly documentCount: number;
  readonly chunkCount: number;
  readonly queryResults: readonly {
    readonly label: string;
    readonly query: string;
    readonly insufficientContext: boolean;
    readonly sourceDocumentIds: readonly string[];
    readonly topChunk?: {
      readonly id: string;
      readonly title: string;
      readonly sectionHeading: string;
      readonly score?: number;
    };
  }[];
};

export type CreateLgbtdataPublicRagExportOptions =
  LoadLgbtdataTopicDocumentsOptions &
  CreatePublicRagExportOptions;

export type WriteLgbtdataPublicRagExportOptions = CreateLgbtdataPublicRagExportOptions & {
  readonly outputDirectory: string;
};

export function resolveDefaultLgbtdataRoot() {
  const envRoot = process.env.LGBTDATA_ROOT?.trim();

  if (envRoot !== undefined && envRoot.length > 0) {
    return envRoot;
  }

  const candidateRoots = [
    workspaceLgbtqdataRoot,
    resolve(process.cwd(), "lgbtdata"),
    repoLocalLgbtdataRoot,
    legacyExternalLgbtdataRoot
  ];

  return (
    candidateRoots.find((candidateRoot) =>
      existsSync(join(candidateRoot, ...topicDirectoryParts))
    ) ?? legacyExternalLgbtdataRoot
  );
}

const defaultSmokeQueries: readonly LgbtdataRetrievalSmokeQuery[] = [
  {
    label: "수술 전 준비",
    query: "질형성술 수술 전 호르몬 중단과 금식 준비"
  },
  {
    label: "수술 후 관리",
    query: "질형성술 후 입원 초기 회복 통증 조절"
  },
  {
    label: "의료관광 접근",
    query: "외국인 한국 의료관광 상담 조율 숙소 통역"
  }
];

export function loadLgbtdataTopicDocuments(
  options: LoadLgbtdataTopicDocumentsOptions = {}
): LgbtdataTopicLoadResult {
  const rootPath = options.rootPath ?? resolveDefaultLgbtdataRoot();
  const topicDirectory = join(rootPath, ...topicDirectoryParts);
  const files = findMarkdownTopicFiles(topicDirectory);

  const documents = files.map((filePath) => {
    const markdown = readFileSync(filePath, "utf8");

    return parseMarkdownKnowledgeDocument(markdown, {
      idPrefix: "lgbtdata",
      sourcePath: relative(rootPath, filePath),
      approvedForDemo: options.approvedForDemo ?? false
    });
  });

  return {
    rootPath,
    topicDirectory,
    files,
    documents
  };
}

export function createLgbtdataRetrievalSmokeResult(
  options: LoadLgbtdataTopicDocumentsOptions & {
    readonly queries?: readonly LgbtdataRetrievalSmokeQuery[];
  } = {}
): LgbtdataRetrievalSmokeResult {
  const loaded = loadLgbtdataTopicDocuments(options);
  const chunks = chunkKnowledgeDocuments(loaded.documents);
  const queries = options.queries ?? defaultSmokeQueries;
  const queryResults = queries.map(({ label, query }) => {
    const result = retrieveRelevantContext(query, chunks, {
      limit: 3,
      minScore: 1
    });

    return summarizeRetrieval(label, result);
  });

  return {
    rootPath: loaded.rootPath,
    documentCount: loaded.documents.length,
    chunkCount: chunks.length,
    queryResults
  };
}

export function createLgbtdataPublicRagExportPackage(
  options: CreateLgbtdataPublicRagExportOptions = {}
): PublicRagExportPackage {
  const loaded = loadLgbtdataTopicDocuments(options);

  return createPublicRagExportPackage(loaded.documents, {
    ...options,
    sourceLabel: options.sourceLabel ?? "lgbtdata medical_info/topics"
  });
}

export function writeLgbtdataPublicRagExportPackage(
  options: WriteLgbtdataPublicRagExportOptions
): WritePublicRagExportResult {
  return writePublicRagExportPackage(
    options.outputDirectory,
    createLgbtdataPublicRagExportPackage(options)
  );
}

function summarizeRetrieval(label: string, result: RetrievalResult) {
  const topChunk = result.chunks[0];

  return {
    label,
    query: result.query,
    insufficientContext: result.insufficientContext,
    sourceDocumentIds: result.sourceDocumentIds,
    ...(topChunk === undefined
      ? {}
      : {
          topChunk: {
            id: topChunk.id,
            title: topChunk.title,
            sectionHeading: topChunk.sectionHeading,
            ...(topChunk.score === undefined ? {} : { score: topChunk.score })
          }
        })
  };
}

function findMarkdownTopicFiles(topicDirectory: string): readonly string[] {
  return readdirSync(topicDirectory)
    .map((fileName) => join(topicDirectory, fileName))
    .filter((filePath) => statSync(filePath).isFile())
    .filter((filePath) => filePath.endsWith(".md"))
    .filter((filePath) => !filePath.endsWith("00_index.md"))
    .sort((left, right) => left.localeCompare(right));
}

function hasTopicDirectory(rootPath: string): boolean {
  return existsSync(join(rootPath, ...topicDirectoryParts));
}
