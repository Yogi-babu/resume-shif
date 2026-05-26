/**
 * Real orchestrator for Phase 2+.
 *
 * Replaces mock-orchestrator for actual LLM pipeline:
 *   parse → score → gap → tailor → re-score → return
 */
import "server-only";

import { v4 as uuid } from "uuid";
import { parseResume } from "@/services/resume-parser";
import { parseJD } from "@/services/jd-parser";
import { scoreMatch } from "@/services/match-engine";
import { analyzeGaps } from "@/services/gap-engine";
import { tailorResume } from "@/services/tailoring-engine";
import { checkGuardrails } from "@/services/guardrail-checker";
import { applyTailored } from "@/lib/apply-tailored";
import {
  setServerRun,
  getServerRun,
} from "@/lib/server-run-store";
import type {
  AnalyzeResponse,
  TailorResponse,
} from "@/lib/api-types";
import type {
  TailoringRun,
  MatchScore,
  TailoredResume,
} from "@/lib/schemas";

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

function emptyTailoredMatch(): MatchScore {
  return {
    overallScore: 0,
    skillCoverageScore: 0,
    responsibilityAlignmentScore: 0,
    keywordScore: 0,
    seniorityScore: 0,
    criticalMissingRequirements: [],
    explanation: "Not yet scored.",
  };
}

function emptyTailoredResume(): TailoredResume {
  return {
    tailoredSummary: "",
    tailoredSkills: [],
    tailoredExperience: [],
  };
}

// ---------------------------------------------------------------------------
// analyzeRun
// ---------------------------------------------------------------------------

/**
 * Full analyze pipeline:
 *   1. Parse resume text → ResumeProfile (+ rawText, warnings)
 *   2. Parse JD text     → JobDescriptionProfile
 *   3. Score original match
 *   4. Analyze gaps
 *   5. Persist TailoringRun (status: "analyzed")
 *   6. Return AnalyzeResponse
 */
export async function analyzeRun(
  resumeText: string,
  jdText: string,
): Promise<AnalyzeResponse> {
  // 1 — parse resume
  const { profile: resume, warnings: parseWarnings } =
    await parseResume(resumeText);

  // 2 — parse JD
  const jobDescription = await parseJD(jdText);

  // 3 + 4 — score + gaps (independent, can run concurrently)
  const [originalMatch, gapAnalysis] = await Promise.all([
    scoreMatch(resume, jobDescription),
    analyzeGaps(resume, jobDescription),
  ]);

  // 5 — build and persist run
  const runId = uuid();
  const run: TailoringRun = {
    id: runId,
    createdAt: new Date().toISOString(),
    resume,
    jobDescription,
    originalMatch,
    tailoredResume: emptyTailoredResume(),
    tailoredMatch: emptyTailoredMatch(),
    gapAnalysis,
    status: "analyzed",
  };
  setServerRun(run);

  // 6 — response
  return {
    runId,
    resume,
    jobDescription,
    originalMatch,
    gapAnalysis,
    warnings: parseWarnings,
  };
}

// ---------------------------------------------------------------------------
// tailorRun
// ---------------------------------------------------------------------------

/**
 * Tailor pipeline (requires a prior analyzeRun):
 *   1. Load run from server store
 *   2. Tailor resume (batch bullets + final assembly)
 *   3. Re-score tailored resume against JD
 *   4. Update run (status: "tailored")
 *   5. Return TailorResponse
 */
export async function tailorRun(runId: string): Promise<TailorResponse> {
  const run = getServerRun(runId);
  if (!run) {
    throw new Error(
      `Run ${runId} not found. The server may have restarted (in-memory store is volatile). Re-analyze to create a new run.`,
    );
  }

  // 1 — tailor
  const { tailored, warnings } = await tailorResume(
    run.resume,
    run.jobDescription,
    run.gapAnalysis,
  );
  // 1.5 — guardrails check (modify tailored content or flag warnings)
  const { modifiedTailored, warnings: guardrailWarnings } = await checkGuardrails(
    tailored,
    run.resume,
    run.jobDescription,
    run.gapAnalysis,
  );

  const combinedWarnings = Array.isArray(warnings) ? [...warnings, ...guardrailWarnings] : guardrailWarnings;

  // 2 — re-score using possibly modified tailored bullets applied to resume
  const tailoredProfile = applyTailored(run.resume, modifiedTailored);
  const tailoredMatch = await scoreMatch(tailoredProfile, run.jobDescription);

  // 3 — update run
  const updatedRun: TailoringRun = {
    ...run,
    tailoredResume: modifiedTailored,
    tailoredMatch,
    status: "tailored",
    warnings: combinedWarnings,
  };
  setServerRun(updatedRun);

  return {
    runId,
    tailoredResume: modifiedTailored,
    tailoredMatch,
    warnings: combinedWarnings,
  };
}
