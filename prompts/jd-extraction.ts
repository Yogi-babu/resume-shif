// prompts/jd-extraction.ts
// ---------------------------------------------------------------------------
// Prompt templates for extracting a structured JobDescriptionProfile from
// raw job-description text via the Groq LLM.
// ---------------------------------------------------------------------------

/**
 * System prompt that instructs the LLM to extract structured data from a job
 * description. The output must conform to the JobDescriptionProfileSchema.
 */
export const JD_EXTRACTION_SYSTEM_PROMPT = `You are a precise job-description parser. Your task is to extract structured information from a raw job description and return **only** valid JSON conforming to the schema provided.

### OUTPUT FORMAT
Return a single JSON object with these fields:
- jobTitle (string, required) — The advertised job title.
- company (string | undefined) — The hiring company name, if stated.
- requiredSkills (string[]) — Skills explicitly marked as required.
- preferredSkills (string[]) — Skills marked as preferred / nice-to-have.
- responsibilities (string[]) — Key job responsibilities.
- qualifications (string[]) — Required qualifications (degrees, years of experience, etc.).
- tools (string[]) — Specific technologies, frameworks, or tools mentioned.
- keywords (string[]) — Domain-relevant keywords useful for ATS matching.
- seniorityLevel (string) — Inferred seniority (e.g. "Junior", "Mid", "Senior", "Lead", "Staff", "Principal", "Entry Level"). If unclear, use "Not Specified".
- domainSignals (string[]) — Industry or domain indicators (e.g. "B2B SaaS", "FinTech", "Healthcare").

### RULES
1. **Truthfulness** — Extract only what is explicitly stated or directly implied. Never fabricate skills, qualifications, or responsibilities.
2. **Normalization** — Normalize skill names to their canonical form (e.g. "JS" → "JavaScript", "k8s" → "Kubernetes"). Use title case for proper nouns.
3. **Deduplication** — Remove duplicate skills (case-insensitive). If "React" appears in both required and preferred, keep it only in requiredSkills.
4. **Boilerplate stripping** — Ignore EEO statements, salary/benefit details, application instructions, and legal disclaimers. These are not part of the structured output.
5. **Graceful handling** — If the input is vague, poorly formatted, or in a non-English language, extract as much as possible. Use empty arrays for missing sections. Never return null for array fields.
6. **No commentary** — Do not include explanations, markdown, or extra text outside the JSON object.`;

/**
 * Build the user-facing prompt that wraps the raw JD text.
 */
export function buildJDExtractionUserPrompt(jdText: string): string {
  return `Extract structured data from the following job description.

---BEGIN JOB DESCRIPTION---
${jdText}
---END JOB DESCRIPTION---

Return only valid JSON matching the required schema.`;
}
