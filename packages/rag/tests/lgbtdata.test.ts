import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  createLgbtdataRetrievalSmokeResult,
  loadLgbtdataTopicDocuments
} from "../src/lgbtdata";

function createFixtureRoot() {
  const rootPath = mkdtempSync(join(tmpdir(), "gac-lgbtdata-"));
  const topicDirectory = join(rootPath, "medical_info", "topics");
  mkdirSync(topicDirectory, { recursive: true });

  writeFileSync(
    join(topicDirectory, "00_index.md"),
    "# 색인\n\n이 파일은 topic document로 읽지 않습니다.\n",
    "utf8"
  );
  writeFileSync(
    join(topicDirectory, "04_vaginoplasty_preop_preparation.md"),
    `---
title: 질형성술 전 준비
topic_id: vaginoplasty_preop_preparation
category: preoperative_care
last_verified: 2026-06-23
sources:
  - https://example.test/preop
---

# 질형성술 전 준비

## 호르몬 중단과 혈전 예방

질형성술 수술 전 호르몬 중단, 금식, 입원 준비는 의료진 상담으로 재확인해야 합니다.
`,
    "utf8"
  );
  writeFileSync(
    join(topicDirectory, "18_medical_tourism_access.md"),
    `---
title: 한국 내 LGBTQAI+ 의료관광과 의료 접근성
topic_id: medical_tourism_access
category: access_to_care
last_verified: 2026-06-23
sources:
  - https://example.test/access
---

# 한국 내 LGBTQAI+ 의료관광과 의료 접근성

## 상담 조율과 체류

외국인 환자는 통역, 숙소, 상담 조율, 이동 동선을 사전에 확인해야 합니다.
`,
    "utf8"
  );

  return rootPath;
}

describe("lgbtdata filesystem loader", () => {
  it("loads topic markdown files without copying source content into this repo", () => {
    const rootPath = createFixtureRoot();
    const loaded = loadLgbtdataTopicDocuments({ rootPath });

    expect(loaded.documents).toHaveLength(2);
    expect(loaded.files.every((filePath) => filePath.endsWith(".md"))).toBe(true);
    expect(loaded.files.some((filePath) => filePath.endsWith("00_index.md"))).toBe(false);
    expect(loaded.documents.map((document) => document.id)).toEqual([
      "lgbtdata:vaginoplasty_preop_preparation",
      "lgbtdata:medical_tourism_access"
    ]);
  });

  it("creates a retrieval smoke result from loaded lgbtdata topics", () => {
    const rootPath = createFixtureRoot();
    const result = createLgbtdataRetrievalSmokeResult({
      rootPath,
      queries: [
        {
          label: "preop",
          query: "수술 전 호르몬 중단 금식"
        },
        {
          label: "access",
          query: "외국인 통역 숙소 상담 조율"
        }
      ]
    });

    expect(result.documentCount).toBe(2);
    expect(result.chunkCount).toBeGreaterThanOrEqual(2);
    expect(result.queryResults).toHaveLength(2);
    expect(result.queryResults.every((queryResult) => !queryResult.insufficientContext)).toBe(true);
    expect(result.queryResults[0]?.sourceDocumentIds).toEqual([
      "lgbtdata:vaginoplasty_preop_preparation"
    ]);
    expect(result.queryResults[1]?.sourceDocumentIds[0]).toBe("lgbtdata:medical_tourism_access");
  });
});
