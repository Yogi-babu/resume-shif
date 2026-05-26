import { describe, expect, it } from "vitest";
import {
  mergeAnalyzeIntoRun,
  mockAnalyze,
  validateInputText,
} from "@/lib/mock-orchestrator";
import { TailoringRunSchema } from "@/lib/schemas";

describe("mockAnalyze", () => {
  it("rejects empty resume", () => {
    expect(validateInputText("", "some jd")).toMatch(/resume/i);
  });

  it("returns analyze response with new runId", async () => {
    const res = await mockAnalyze("resume text", "jd text");
    expect(res.runId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
    expect(res.originalMatch.overallScore).toBeGreaterThan(0);
    expect(res.gapAnalysis.gaps.length).toBeGreaterThan(0);
  });

  it("mergeAnalyzeIntoRun produces valid TailoringRun", async () => {
    const res = await mockAnalyze("resume", "jd");
    const run = mergeAnalyzeIntoRun(res);
    expect(TailoringRunSchema.safeParse(run).success).toBe(true);
    expect(run.status).toBe("analyzed");
  });
});
