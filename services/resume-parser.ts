import "server-only";

// services/resume-parser.ts
// ---------------------------------------------------------------------------
// Service: Parse raw resume text → validated ResumeProfile with warnings.
// ---------------------------------------------------------------------------

import { callStructured } from "@/lib/llm";
import { ResumeProfileSchema, type ResumeProfile } from "@/lib/schemas";
import {
  RESUME_PARSER_SYSTEM_PROMPT,
  buildResumeParserUserPrompt,
} from "@/prompts/resume-parser";

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export interface ResumeParseResult {
  /** The structured, validated resume profile. */
  profile: ResumeProfile;
  /** The original raw text — retained for guardrail checks (P2-PARSE-11). */
  rawText: string;
  /** Non-fatal warnings encountered during parsing. */
  warnings: string[];
}

/**
 * Parse raw resume text into a structured {@link ResumeProfile}.
 *
 * Steps:
 * 1. Validate input is non-empty (edge case P2-PARSE-08).
 * 2. Run heuristic section detection to pre-screen the content.
 * 3. Call the LLM with structured-output enforcement for cleanup.
 * 4. Return `{ profile, rawText, warnings }`.
 */
export async function parseResume(
  resumeText: string,
): Promise<ResumeParseResult> {
  const warnings: string[] = [];

  // --- P2-PARSE-08: Validate non-empty input ---
  const trimmed = resumeText.trim();
  if (trimmed.length === 0) {
    throw new Error(
      "RESUME_EMPTY: Cannot parse an empty resume. Please provide resume text.",
    );
  }

  // --- Heuristic section detection (pre-screening) ---
  const detectedSections = detectSections(trimmed);

  if (!detectedSections.has("experience")) {
    warnings.push(
      "No explicit Experience section detected. The LLM will attempt to infer experience from the content.",
    );
  }

  if (!detectedSections.has("skills")) {
    warnings.push(
      "No explicit Skills section detected. Skills will be inferred from context.",
    );
  }

  if (!detectedSections.has("education")) {
    warnings.push(
      "No explicit Education section detected.",
    );
  }

  // --- LLM structured extraction ---
  const profile = await callStructured(
    RESUME_PARSER_SYSTEM_PROMPT,
    buildResumeParserUserPrompt(trimmed),
    ResumeProfileSchema,
    "resume_profile",
    { temperature: 0.1 },
  );

  // --- Post-parse validation warnings ---
  if (profile.experience.length === 0) {
    warnings.push(
      "Parsed resume contains no experience entries. Verify that the resume includes work history.",
    );
  }

  if (profile.skills.length === 0) {
    warnings.push(
      "No skills were extracted. The resume may lack a dedicated skills section.",
    );
  }

  if (!profile.contact.name) {
    warnings.push(
      "Could not extract candidate name from the resume.",
    );
  }

  // P2-PARSE-11: Always retain rawText for guardrail comparison
  return { profile, rawText: trimmed, warnings };
}

// ---------------------------------------------------------------------------
// Heuristic section detection
// ---------------------------------------------------------------------------

/** Common resume section header patterns (case-insensitive). */
const SECTION_PATTERNS: Record<string, RegExp> = {
  contact: /\b(contact|personal\s+info(rmation)?)\b/i,
  summary:
    /\b(summary|objective|profile|about(\s+me)?|professional\s+summary)\b/i,
  skills:
    /\b(skills|technical\s+skills|core\s+competencies|technologies|tech\s+stack)\b/i,
  experience:
    /\b(experience|work\s+experience|employment|professional\s+experience|work\s+history)\b/i,
  projects: /\b(projects|personal\s+projects|portfolio)\b/i,
  education: /\b(education|academic|degrees?)\b/i,
  certifications:
    /\b(certifications?|licenses?|credentials?|professional\s+development)\b/i,
};

/**
 * Detect which broad resume sections are present by scanning for header
 * patterns. Returns a set of lowercase section keys.
 */
function detectSections(text: string): Set<string> {
  const found = new Set<string>();
  for (const [section, pattern] of Object.entries(SECTION_PATTERNS)) {
    if (pattern.test(text)) {
      found.add(section);
    }
  }
  return found;
}
