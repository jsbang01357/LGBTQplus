import { describe, expect, it } from "vitest";
import { getRagPackageStatus } from "../src/index";

describe("rag package skeleton", () => {
  it("does not enable external AI calls in Week 1", () => {
    expect(getRagPackageStatus()).toMatchObject({
      packageName: "@lgbtq/rag",
      externalAiCallsEnabled: false,
      retrievalImplemented: true
    });
  });
});
