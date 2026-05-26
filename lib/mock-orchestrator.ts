import type { AnalyzeResponse, TailorResponse } from "@/lib/api-types";
import { MOCK_DELAY_MS } from "@/lib/api-types";
import { getMockTailoringRun } from "@/lib/mock-data";
import type { MatchScore, TailoringRun } from "@/lib/schemas";
import { getServerRun, setServerRun } from "@/lib/server-run-store";

function delay(ms: number = MOCK_DELAY_MS): Promise<void> {
  const wait = process.env.VITEST ? 0 : ms;
  if (wait <= 0) return Promise.resolve();
  return new Promise((resolve) => setTimeout(resolve, wait));
}

function emptyTailoredMatchFrom(original: MatchScore): MatchScore {
  return {
    ...original,
    overallScore: 0,
    explanation: "Tailoring not run yet.",
  };
}

function buildAnalyzedRun(runId: string, fixture: TailoringRun): TailoringRun {
  return {
    ...fixture,
    id: runId,
    createdAt: new Date().toISOString(),
    status: "analyzed",
    tailoredResume: {
      tailoredSummary: "",
      tailoredSkills: [],
      tailoredExperience: [],
    },
    tailoredMatch: emptyTailoredMatchFrom(fixture.originalMatch),
  };
}

export function validateInputText(
  resumeText: string,
  jdText: string,
): string | null {
  if (!resumeText.trim()) return "Resume text is required.";
  if (!jdText.trim()) return "Job description text is required.";
  return null;
}

/** Phase 1: ignores pasted content; returns deterministic fixture data. */
export async function mockAnalyze(
  resumeText: string,
  jdText: string,
): Promise<AnalyzeResponse> {
  const validationError = validateInputText(resumeText, jdText);
  if (validationError) {
    throw new Error(validationError);
  }

  await delay();

  const fixture = getMockTailoringRun();
  const runId = crypto.randomUUID();
  const analyzed = buildAnalyzedRun(runId, fixture);

  setServerRun(analyzed);

  return {
    runId,
    resume: analyzed.resume,
    jobDescription: analyzed.jobDescription,
    originalMatch: analyzed.originalMatch,
    gapAnalysis: analyzed.gapAnalysis,
  };
}

export async function mockTailor(runId: string): Promise<TailorResponse> {
  await delay();

  const existing = getServerRun(runId);
  if (!existing) {
    throw new Error("Run not found. Run analyze first.");
  }

  const fixture = getMockTailoringRun();

  const tailored: TailoringRun = {
    ...existing,
    tailoredResume: fixture.tailoredResume,
    tailoredMatch: fixture.tailoredMatch,
    status: "tailored",
  };

  setServerRun(tailored);

  return {
    runId,
    tailoredResume: tailored.tailoredResume,
    tailoredMatch: tailored.tailoredMatch,
    warnings: [
      "Phase 1 mock: review all bullets before use. Guardrails ship in Phase 4.",
    ],
  };
}

export function mergeAnalyzeIntoRun(
  response: AnalyzeResponse,
): TailoringRun {
  return {
    id: response.runId,
    createdAt: new Date().toISOString(),
    resume: response.resume,
    jobDescription: response.jobDescription,
    originalMatch: response.originalMatch,
    gapAnalysis: response.gapAnalysis,
    tailoredResume: {
      tailoredSummary: "",
      tailoredSkills: [],
      tailoredExperience: [],
    },
    tailoredMatch: emptyTailoredMatchFrom(response.originalMatch),
    status: "analyzed",
  };
}

export function mergeTailorIntoRun(
  run: TailoringRun,
  response: TailorResponse,
): TailoringRun {
  return {
    ...run,
    tailoredResume: response.tailoredResume,
    tailoredMatch: response.tailoredMatch,
    status: "tailored",
  };
}
