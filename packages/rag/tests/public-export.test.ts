import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { KnowledgeDocument } from "@gac-center-ai/shared";
import { describe, expect, it } from "vitest";
import {
  createPublicRagExportZip,
  createPublicRagExportPackage,
  writePublicRagExportPackage
} from "../src";

const documents: readonly KnowledgeDocument[] = [
  {
    id: "approved-topic",
    language: "ko",
    title: "승인된 주제",
    category: "gaht_general",
    approvedForDemo: true,
    sourceLabel: "medical_info/topics/approved.md; https://example.test/approved",
    updatedAt: "2026-06-23",
    sections: [
      {
        id: "overview",
        heading: "개요",
        body: "성별확정 진료 안내는 승인된 근거와 일반 정보 범위에서 제공한다."
      }
    ]
  },
  {
    id: "draft-topic",
    language: "ko",
    title: "검토 중 주제",
    category: "unknown",
    approvedForDemo: false,
    sections: [
      {
        id: "overview",
        heading: "개요",
        body: "검토 중 문서는 승인 전 공개 패키지에서 제외할 수 있다."
      }
    ]
  }
];

describe("public RAG export", () => {
  it("creates a manifest, documents, and chunks", () => {
    const ragPackage = createPublicRagExportPackage(documents, {
      generatedAt: "2026-06-27T00:00:00.000Z",
      sourceLabel: "test source"
    });

    expect(ragPackage.manifest).toMatchObject({
      schemaVersion: "gac-public-rag/v1",
      packageName: "trans-medical-public-rag",
      generatedAt: "2026-06-27T00:00:00.000Z",
      sourceLabel: "test source",
      documentCount: 2,
      files: {
        manifest: "manifest.json",
        documents: "documents.jsonl",
        chunks: "chunks.jsonl"
      }
    });
    expect(ragPackage.chunks.length).toBeGreaterThanOrEqual(2);
  });

  it("can restrict exports to approved documents", () => {
    const ragPackage = createPublicRagExportPackage(documents, {
      approvedOnly: true,
      generatedAt: "2026-06-27T00:00:00.000Z"
    });

    expect(ragPackage.documents.map((document) => document.id)).toEqual(["approved-topic"]);
    expect(ragPackage.manifest.documentCount).toBe(1);
    expect(ragPackage.chunks.every((chunk) => chunk.documentId === "approved-topic")).toBe(true);
  });

  it("writes JSONL export files", () => {
    const outputDirectory = mkdtempSync(join(tmpdir(), "gac-public-rag-"));
    const ragPackage = createPublicRagExportPackage(documents, {
      generatedAt: "2026-06-27T00:00:00.000Z"
    });
    const result = writePublicRagExportPackage(outputDirectory, ragPackage);

    expect(existsSync(result.manifestPath)).toBe(true);
    expect(existsSync(result.documentsPath)).toBe(true);
    expect(existsSync(result.chunksPath)).toBe(true);
    expect(existsSync(result.zipPath)).toBe(true);

    const documentLines = readFileSync(result.documentsPath, "utf8").trim().split("\n");
    expect(documentLines).toHaveLength(2);
    expect(JSON.parse(documentLines[0] ?? "{}")).toMatchObject({
      id: "approved-topic"
    });
  });

  it("creates a ZIP archive with the public package files", () => {
    const ragPackage = createPublicRagExportPackage(documents, {
      generatedAt: "2026-06-27T00:00:00.000Z"
    });
    const zip = createPublicRagExportZip(ragPackage);
    const zipText = zip.toString("latin1");

    expect(zip.readUInt32LE(0)).toBe(0x04034b50);
    expect(zipText).toContain("manifest.json");
    expect(zipText).toContain("documents.jsonl");
    expect(zipText).toContain("chunks.jsonl");
  });
});
