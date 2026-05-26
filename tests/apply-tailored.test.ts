import { describe, expect, it } from "vitest";
import { applyTailored } from "@/lib/apply-tailored";
import { getMockTailoringRun } from "@/lib/mock-data";

describe("applyTailored", () => {
  it("replaces bullets for matching company and title", () => {
    const mock = getMockTailoringRun();
    const result = applyTailored(mock.resume, mock.tailoredResume);
    const northwind = result.experience.find((e) => e.company === "Northwind Labs");
    expect(northwind?.bullets[0]).toContain("analytics-style dashboards");
    expect(northwind?.bullets[0]).not.toBe(
      mock.resume.experience[0].bullets[0],
    );
  });

  it("uses tailored skills when provided", () => {
    const mock = getMockTailoringRun();
    const result = applyTailored(mock.resume, mock.tailoredResume);
    expect(result.skills).toEqual(mock.tailoredResume.tailoredSkills);
  });
});
