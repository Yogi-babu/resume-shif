/**
 * Final Assembly Prompts — Phase 2 Tailoring Pipeline
 *
 * Polishes the tailored summary and reorders skills to maximize
 * alignment with the target job description.
 */

import { z } from 'zod';

// ---------------------------------------------------------------------------
// Output schema
// ---------------------------------------------------------------------------

export const FinalAssemblyOutputSchema = z.object({
  tailoredSummary: z.string(),
  tailoredSkills: z.array(z.string()),
}).strict();

export type FinalAssemblyOutput = z.infer<typeof FinalAssemblyOutputSchema>;

// ---------------------------------------------------------------------------
// System prompt
// ---------------------------------------------------------------------------

export const FINAL_ASSEMBLY_SYSTEM_PROMPT = `You are an expert resume strategist performing the final polish on a tailored resume. Your task is to produce a refined professional summary and an optimally ordered skills list.

## Output Format
Return valid JSON with exactly two keys:
- "tailoredSummary": a polished 2-3 sentence professional summary
- "tailoredSkills": the candidate's skills reordered for maximum JD alignment

## Rules — MANDATORY
1. The tailored summary must align with the JD's job title and key requirements.
2. Keep the summary concise — exactly 2-3 sentences, no more.
3. The summary should highlight the candidate's most JD-relevant strengths and experience.
4. Mirror terminology from the JD where appropriate, but remain authentic to the candidate's background.
5. NEVER add skills that are not present in the original resume's skills list — you may only REORDER them.
6. Place skills most relevant to the JD first in the tailoredSkills array.
7. Do not remove any skills from the original list — all original skills must appear in the output.
8. The summary should incorporate context from the tailored experience bullets where possible.`;

// ---------------------------------------------------------------------------
// User prompt builder
// ---------------------------------------------------------------------------

/**
 * Builds the user prompt for final assembly (summary + skills ordering).
 *
 * @param resumeJson — JSON string of the full original ResumeProfile
 * @param jdJson — JSON string of the parsed JobDescriptionProfile
 * @param tailoredExperienceJson — JSON string of the tailored experience entries
 */
export function buildFinalAssemblyUserPrompt(
  resumeJson: string,
  jdJson: string,
  tailoredExperienceJson: string,
): string {
  return `## Original Resume
\`\`\`json
${resumeJson}
\`\`\`

## Target Job Description (Parsed)
\`\`\`json
${jdJson}
\`\`\`

## Tailored Experience (Already Rewritten)
\`\`\`json
${tailoredExperienceJson}
\`\`\`

Using the information above, produce:
1. A tailored professional summary (2-3 sentences) aligned with the job description.
2. The candidate's skills list reordered so the most JD-relevant skills appear first. Include ALL original skills — do not add or remove any.

Return the result as JSON conforming to the schema.`;
}
