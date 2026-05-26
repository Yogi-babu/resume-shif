import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  MatchScoreSchema,
  ResumeProfileSchema,
  TailoringRunSchema,
} from "@/lib/schemas";

const fixturesDir = join(__dirname, "fixtures");

function loadJson(name: string): unknown {
  return JSON.parse(readFileSync(join(fixturesDir, name), "utf-8"));
}

describe("ResumeProfileSchema", () => {
  it("accepts minimal empty sections", () => {
    const result = ResumeProfileSchema.safeParse(
      loadJson("minimal-resume-profile.json"),
    );
    expect(result.success).toBe(true);
  });

  it("rejects unknown keys (strict mode)", () => {
    const minimal = loadJson("minimal-resume-profile.json") as Record<
      string,
      unknown
    >;
    const result = ResumeProfileSchema.safeParse({
      ...minimal,
      foo: 1,
    });
    expect(result.success).toBe(false);
  });
});

describe("MatchScoreSchema", () => {
  it("rejects overallScore above 100", () => {
    const result = MatchScoreSchema.safeParse(
      loadJson("invalid-match-score.json"),
    );
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.includes("overallScore"))).toBe(
        true,
      );
    }
  });
});

describe("TailoringRunSchema", () => {
  it("parses mock-tailoring-run.json fixture", () => {
    const result = TailoringRunSchema.safeParse(
      loadJson("mock-tailoring-run.json"),
    );
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.status).toBe("tailored");
      expect(result.data.resume.experience).toHaveLength(2);
      expect(result.data.gapAnalysis.gaps.length).toBeGreaterThan(0);
    }
  });

  it("rejects invalid confidence on tailored bullets", () => {
    const run = loadJson("mock-tailoring-run.json") as Record<string, unknown>;
    const tailoredResume = run.tailoredResume as {
      tailoredExperience: Array<{ bullets: Array<{ confidence: string }> }>;
    };
    tailoredResume.tailoredExperience[0].bullets[0].confidence = "very-high";

    const result = TailoringRunSchema.safeParse(run);
    expect(result.success).toBe(false);
  });
});

describe("fixture text files", () => {
  it("sample-resume.txt and sample-jd.txt exist for Phase 1 demo", () => {
    const resume = readFileSync(join(fixturesDir, "sample-resume.txt"), "utf-8");
    const jd = readFileSync(join(fixturesDir, "sample-jd.txt"), "utf-8");
    expect(resume.length).toBeGreaterThan(100);
    expect(jd.length).toBeGreaterThan(100);
  });
});
