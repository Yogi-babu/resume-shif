import "server-only";

// services/jd-parser.ts
// ---------------------------------------------------------------------------
// Service: Parse raw job-description text → validated JobDescriptionProfile.
// ---------------------------------------------------------------------------

import { callStructured } from "@/lib/llm";
import {
  JobDescriptionProfileSchema,
  type JobDescriptionProfile,
} from "@/lib/schemas";
import {
  JD_EXTRACTION_SYSTEM_PROMPT,
  buildJDExtractionUserPrompt,
} from "@/prompts/jd-extraction";

/**
 * Parse raw job-description text into a structured, validated
 * {@link JobDescriptionProfile}.
 *
 * Steps:
 * 1. Truncate input to 30 000 chars (edge case P2-JD-06).
 * 2. Call the LLM with structured-output enforcement.
 * 3. Post-process: case-insensitive deduplication of array fields.
 */
export async function parseJD(
  jdText: string,
): Promise<JobDescriptionProfile> {
  // Truncate extremely long JDs (edge case P2-JD-06: 30k chars)
  const truncated =
    jdText.length > 30_000 ? jdText.slice(0, 30_000) : jdText;

  const result = await callStructured(
    JD_EXTRACTION_SYSTEM_PROMPT,
    buildJDExtractionUserPrompt(truncated),
    JobDescriptionProfileSchema,
    "job_description_profile",
    { temperature: 0.1 },
  );

  // Post-process: dedupe skills case-insensitive
  return {
    ...result,
    requiredSkills: dedupeStrings(result.requiredSkills),
    preferredSkills: dedupeStrings(result.preferredSkills),
    tools: dedupeStrings(result.tools),
    keywords: dedupeStrings(result.keywords),
  };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Remove duplicate strings (case-insensitive, preserving first occurrence). */
function dedupeStrings(arr: string[]): string[] {
  const seen = new Set<string>();
  return arr.filter((s) => {
    const lower = s.toLowerCase().trim();
    if (seen.has(lower)) return false;
    seen.add(lower);
    return true;
  });
}
