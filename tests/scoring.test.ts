import { describe, it, expect } from "vitest";
import {
  tokenize,
  normalizeSkill,
  skillCoverage,
  keywordOverlap,
  buildBulletCorpus,
  ratioToScore,
} from "@/lib/scoring";

describe("tokenize", () => {
  it("lowercases and splits on whitespace", () => {
    expect(tokenize("Hello World")).toEqual(["hello", "world"]);
  });

  it("strips punctuation but keeps # + .", () => {
    expect(tokenize("C#, Node.js, C++")).toEqual(["c#", "node.js", "c++"]);
  });

  it("returns empty array for empty string", () => {
    expect(tokenize("")).toEqual([]);
  });
});

describe("normalizeSkill", () => {
  it("trims and lowercases", () => {
    expect(normalizeSkill("  React.js ")).toBe("react.js");
  });

  it("collapses internal whitespace", () => {
    expect(normalizeSkill("Machine  Learning")).toBe("machine learning");
  });
});

describe("skillCoverage", () => {
  it("matches exact skills", () => {
    const result = skillCoverage(
      ["React", "TypeScript", "Python"],
      ["react", "typescript"],
      "",
    );
    expect(result.matched).toEqual(["React", "TypeScript"]);
    expect(result.missing).toEqual(["Python"]);
    expect(result.coverageRatio).toBeCloseTo(2 / 3);
  });

  it("matches synonyms (K8s → Kubernetes)", () => {
    const result = skillCoverage(["Kubernetes"], ["k8s"], "");
    expect(result.matched).toEqual(["Kubernetes"]);
    expect(result.missing).toEqual([]);
  });

  it("finds skills in bullet corpus", () => {
    const result = skillCoverage(
      ["Docker"],
      [],
      "Deployed services using Docker containers",
    );
    expect(result.matched).toEqual(["Docker"]);
  });

  it("returns coverageRatio 1 for empty required list", () => {
    const result = skillCoverage([], [], "");
    expect(result.coverageRatio).toBe(1);
  });
});

describe("keywordOverlap", () => {
  it("finds keywords in text (case-insensitive)", () => {
    const result = keywordOverlap(
      ["agile", "microservices", "testing"],
      "We use Agile methodology and microservices architecture",
    );
    expect(result.found).toEqual(["agile", "microservices"]);
    expect(result.missing).toEqual(["testing"]);
    expect(result.ratio).toBeCloseTo(2 / 3);
  });

  it("returns ratio 1 for empty keywords list", () => {
    const result = keywordOverlap([], "some text");
    expect(result.ratio).toBe(1);
  });
});

describe("buildBulletCorpus", () => {
  it("combines experience and project bullets", () => {
    const corpus = buildBulletCorpus(
      [{ bullets: ["Built API", "Led team"] }],
      [{ bullets: ["Open source CLI"] }],
    );
    expect(corpus).toBe("Built API Led team Open source CLI");
  });

  it("handles empty arrays", () => {
    const corpus = buildBulletCorpus([], []);
    expect(corpus).toBe("");
  });
});

describe("ratioToScore", () => {
  it("converts 0.75 to 75", () => {
    expect(ratioToScore(0.75)).toBe(75);
  });

  it("clamps above 1", () => {
    expect(ratioToScore(1.5)).toBe(100);
  });

  it("clamps below 0", () => {
    expect(ratioToScore(-0.1)).toBe(0);
  });
});
