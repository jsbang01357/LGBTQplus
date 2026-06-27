import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { KnowledgeChunk, KnowledgeDocument } from "@gac-center-ai/shared";
import { chunkKnowledgeDocuments } from "./core.js";

export const publicRagExportSchemaVersion = "gac-public-rag/v1" as const;

export type PublicRagExportManifest = {
  readonly schemaVersion: typeof publicRagExportSchemaVersion;
  readonly packageName: string;
  readonly generatedAt: string;
  readonly sourceLabel: string;
  readonly documentCount: number;
  readonly chunkCount: number;
  readonly files: {
    readonly manifest: "manifest.json";
    readonly documents: "documents.jsonl";
    readonly chunks: "chunks.jsonl";
  };
  readonly safety: {
    readonly intendedUse: string;
    readonly medicalLimitations: readonly string[];
    readonly piiPolicy: string;
  };
};

export type PublicRagExportPackage = {
  readonly manifest: PublicRagExportManifest;
  readonly documents: readonly KnowledgeDocument[];
  readonly chunks: readonly KnowledgeChunk[];
};

export type PublicRagExportFiles = {
  readonly "manifest.json": string;
  readonly "documents.jsonl": string;
  readonly "chunks.jsonl": string;
};

export type CreatePublicRagExportOptions = {
  readonly packageName?: string;
  readonly generatedAt?: string;
  readonly sourceLabel?: string;
  readonly approvedOnly?: boolean;
  readonly maxChunkLength?: number;
};

export type WritePublicRagExportResult = {
  readonly outputDirectory: string;
  readonly manifestPath: string;
  readonly documentsPath: string;
  readonly chunksPath: string;
  readonly zipPath: string;
  readonly manifest: PublicRagExportManifest;
};

const defaultPackageName = "trans-medical-public-rag";
const defaultSourceLabel = "curated transgender medical knowledge base";

export function createPublicRagExportPackage(
  documents: readonly KnowledgeDocument[],
  options: CreatePublicRagExportOptions = {}
): PublicRagExportPackage {
  const exportDocuments = options.approvedOnly
    ? documents.filter((document) => document.approvedForDemo)
    : documents;
  const chunks = chunkKnowledgeDocuments(
    exportDocuments,
    options.maxChunkLength === undefined ? {} : { maxChunkLength: options.maxChunkLength }
  );

  return {
    manifest: {
      schemaVersion: publicRagExportSchemaVersion,
      packageName: options.packageName ?? defaultPackageName,
      generatedAt: options.generatedAt ?? new Date().toISOString(),
      sourceLabel: options.sourceLabel ?? defaultSourceLabel,
      documentCount: exportDocuments.length,
      chunkCount: chunks.length,
      files: {
        manifest: "manifest.json",
        documents: "documents.jsonl",
        chunks: "chunks.jsonl"
      },
      safety: {
        intendedUse: "General-information retrieval for transgender health education and navigation.",
        medicalLimitations: [
          "Not for diagnosis, prescriptions, hormone dose changes, lab interpretation, or postoperative safety judgments.",
          "Personal medical questions require clinician confirmation.",
          "Generated answers must cite retrieved sources and preserve uncertainty."
        ],
        piiPolicy: "The public RAG package must not contain real patient identifiers, EMR text, contact details, or surgical images."
      }
    },
    documents: exportDocuments,
    chunks
  };
}

export function writePublicRagExportPackage(
  outputDirectory: string,
  ragPackage: PublicRagExportPackage
): WritePublicRagExportResult {
  mkdirSync(outputDirectory, { recursive: true });

  const manifestPath = join(outputDirectory, ragPackage.manifest.files.manifest);
  const documentsPath = join(outputDirectory, ragPackage.manifest.files.documents);
  const chunksPath = join(outputDirectory, ragPackage.manifest.files.chunks);
  const zipPath = join(outputDirectory, "trans-medical-rag-package.zip");

  const files = createPublicRagExportFiles(ragPackage);

  writeFileSync(manifestPath, files["manifest.json"], "utf8");
  writeFileSync(documentsPath, files["documents.jsonl"], "utf8");
  writeFileSync(chunksPath, files["chunks.jsonl"], "utf8");
  writeFileSync(zipPath, createPublicRagExportZip(ragPackage));

  return {
    outputDirectory,
    manifestPath,
    documentsPath,
    chunksPath,
    zipPath,
    manifest: ragPackage.manifest
  };
}

export function createPublicRagExportFiles(
  ragPackage: PublicRagExportPackage
): PublicRagExportFiles {
  return {
    "manifest.json": `${JSON.stringify(ragPackage.manifest, null, 2)}\n`,
    "documents.jsonl": toJsonLines(ragPackage.documents),
    "chunks.jsonl": toJsonLines(ragPackage.chunks)
  };
}

export function createPublicRagExportZip(ragPackage: PublicRagExportPackage): Buffer {
  return createZipArchive(createPublicRagExportFiles(ragPackage));
}

function toJsonLines(values: readonly unknown[]): string {
  return `${values.map((value) => JSON.stringify(value)).join("\n")}\n`;
}

function createZipArchive(files: PublicRagExportFiles): Buffer {
  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const [fileName, content] of Object.entries(files)) {
    const fileNameBuffer = Buffer.from(fileName, "utf8");
    const data = Buffer.from(content, "utf8");
    const crc = crc32(data);
    const localHeader = createLocalFileHeader(fileNameBuffer, data, crc);
    const centralHeader = createCentralDirectoryHeader(fileNameBuffer, data, crc, offset);

    localParts.push(localHeader, data);
    centralParts.push(centralHeader);
    offset += localHeader.length + data.length;
  }

  const centralDirectory = Buffer.concat(centralParts);
  const endRecord = createEndOfCentralDirectoryRecord(
    centralParts.length,
    centralDirectory.length,
    offset
  );

  return Buffer.concat([...localParts, centralDirectory, endRecord]);
}

function createLocalFileHeader(fileName: Buffer, data: Buffer, crc: number): Buffer {
  const header = Buffer.alloc(30);
  header.writeUInt32LE(0x04034b50, 0);
  header.writeUInt16LE(20, 4);
  header.writeUInt16LE(0x0800, 6);
  header.writeUInt16LE(0, 8);
  header.writeUInt16LE(0, 10);
  header.writeUInt16LE(33, 12);
  header.writeUInt32LE(crc, 14);
  header.writeUInt32LE(data.length, 18);
  header.writeUInt32LE(data.length, 22);
  header.writeUInt16LE(fileName.length, 26);
  header.writeUInt16LE(0, 28);

  return Buffer.concat([header, fileName]);
}

function createCentralDirectoryHeader(
  fileName: Buffer,
  data: Buffer,
  crc: number,
  localHeaderOffset: number
): Buffer {
  const header = Buffer.alloc(46);
  header.writeUInt32LE(0x02014b50, 0);
  header.writeUInt16LE(20, 4);
  header.writeUInt16LE(20, 6);
  header.writeUInt16LE(0x0800, 8);
  header.writeUInt16LE(0, 10);
  header.writeUInt16LE(0, 12);
  header.writeUInt16LE(33, 14);
  header.writeUInt32LE(crc, 16);
  header.writeUInt32LE(data.length, 20);
  header.writeUInt32LE(data.length, 24);
  header.writeUInt16LE(fileName.length, 28);
  header.writeUInt16LE(0, 30);
  header.writeUInt16LE(0, 32);
  header.writeUInt16LE(0, 34);
  header.writeUInt16LE(0, 36);
  header.writeUInt32LE(0, 38);
  header.writeUInt32LE(localHeaderOffset, 42);

  return Buffer.concat([header, fileName]);
}

function createEndOfCentralDirectoryRecord(
  fileCount: number,
  centralDirectorySize: number,
  centralDirectoryOffset: number
): Buffer {
  const record = Buffer.alloc(22);
  record.writeUInt32LE(0x06054b50, 0);
  record.writeUInt16LE(0, 4);
  record.writeUInt16LE(0, 6);
  record.writeUInt16LE(fileCount, 8);
  record.writeUInt16LE(fileCount, 10);
  record.writeUInt32LE(centralDirectorySize, 12);
  record.writeUInt32LE(centralDirectoryOffset, 16);
  record.writeUInt16LE(0, 20);

  return record;
}

function crc32(data: Buffer): number {
  let crc = 0xffffffff;

  for (const byte of data) {
    crc = (crc32Table[(crc ^ byte) & 0xff] ?? 0) ^ (crc >>> 8);
  }

  return (crc ^ 0xffffffff) >>> 0;
}

const crc32Table = createCrc32Table();

function createCrc32Table(): readonly number[] {
  return Array.from({ length: 256 }, (_, index) => {
    let value = index;

    for (let bit = 0; bit < 8; bit += 1) {
      value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
    }

    return value >>> 0;
  });
}
