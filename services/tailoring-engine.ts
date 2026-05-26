import 'server-only';
import { callStructured } from '@/lib/llm';
import {
  TailoredExperienceEntrySchema,
  type TailoredResume,
  type ResumeProfile,
  type JobDescriptionProfile,
  type GapAnalysis,
  type TailoredExperienceEntry,
} from '@/lib/schemas';
import {
  BULLET_REWRITER_SYSTEM_PROMPT,
  buildBulletRewriterUserPrompt,
} from '@/prompts/bullet-rewriter';
import {
  FINAL_ASSEMBLY_SYSTEM_PROMPT,
  buildFinalAssemblyUserPrompt,
  FinalAssemblyOutputSchema,
} from '@/prompts/final-assembly';

/**
 * Tailoring Engine — Phase 2
 *
 * Orchestrates the full resume tailoring pipeline:
 * 1. Rewrites experience bullets per-role via the bullet rewriter LLM prompt.
 * 2. Performs final assembly (summary + skills ordering) via a second LLM call.
 * 3. Validates outputs and collects warnings for the UI to surface.
 */
export async function tailorResume(
  resume: ResumeProfile,
  jd: JobDescriptionProfile,
  gaps: GapAnalysis,
): Promise<{ tailored: TailoredResume; warnings: string[] }> {
  const warnings: string[] = [];
  const tailoredExperience: TailoredExperienceEntry[] = [];

  // -------------------------------------------------------------------------
  // Step 1 — Batch bullet rewriting (one LLM call per role)
  // -------------------------------------------------------------------------
  for (const entry of resume.experience) {
    // Edge case P2-TAIL-01: skip roles with 0 bullets
    if (entry.bullets.length === 0) {
      warnings.push(
        `Skipped ${entry.company} / ${entry.title}: no bullets to rewrite.`,
      );
      continue;
    }

    const result = await callStructured(
      BULLET_REWRITER_SYSTEM_PROMPT,
      buildBulletRewriterUserPrompt(
        JSON.stringify(entry, null, 2),
        JSON.stringify(jd, null, 2),
        JSON.stringify(gaps, null, 2),
      ),
      TailoredExperienceEntrySchema,
      'tailored_experience_entry',
      { temperature: 0.4, maxTokens: 4096 },
    );

    // Edge case P2-TAIL-02: validate that output bullets reference actual originals
    for (const bullet of result.bullets) {
      if (!entry.bullets.includes(bullet.original)) {
        // Try fuzzy match — check if one string is a prefix-substring of the other
        const closest = entry.bullets.find(
          (b) =>
            b.toLowerCase().includes(
              bullet.original.toLowerCase().slice(0, 30),
            ) ||
            bullet.original.toLowerCase().includes(
              b.toLowerCase().slice(0, 30),
            ),
        );
        if (closest) {
          bullet.original = closest;
          bullet.confidence = 'low';
          bullet.riskFlag =
            'Original bullet was fuzzy-matched; verify accuracy.';
        } else {
          bullet.confidence = 'low';
          bullet.riskFlag =
            'Original bullet not found in resume; may be fabricated.';
        }
      }
    }

    // Edge case P2-TAIL-06: strip keywordsAddressed entries not in JD
    const jdKeywords = new Set(
      [...jd.requiredSkills, ...jd.preferredSkills, ...jd.tools, ...jd.keywords]
        .map((k) => k.toLowerCase()),
    );

    for (const bullet of result.bullets) {
      bullet.keywordsAddressed = bullet.keywordsAddressed.filter((k) =>
        jdKeywords.has(k.toLowerCase()),
      );
    }

    tailoredExperience.push(result);
  }

  // -------------------------------------------------------------------------
  // Step 2 — Final assembly: polish summary and reorder skills
  // -------------------------------------------------------------------------
  const assembly = await callStructured(
    FINAL_ASSEMBLY_SYSTEM_PROMPT,
    buildFinalAssemblyUserPrompt(
      JSON.stringify(resume, null, 2),
      JSON.stringify(jd, null, 2),
      JSON.stringify(tailoredExperience, null, 2),
    ),
    FinalAssemblyOutputSchema,
    'final_assembly',
    { temperature: 0.3 },
  );

  // -------------------------------------------------------------------------
  // Step 3 — Post-validation: ensure no new skills were hallucinated
  // -------------------------------------------------------------------------
  const originalSkillsLower = new Set(
    resume.skills.map((s) => s.toLowerCase()),
  );
  const validSkills = assembly.tailoredSkills.filter((s) =>
    originalSkillsLower.has(s.toLowerCase()),
  );
  if (validSkills.length < assembly.tailoredSkills.length) {
    warnings.push(
      'Some skills in the tailored output were not in the original resume and were removed.',
    );
  }

  return {
    tailored: {
      tailoredSummary: assembly.tailoredSummary,
      tailoredSkills: validSkills.length > 0 ? validSkills : resume.skills,
      tailoredExperience,
    },
    warnings,
  };
}
