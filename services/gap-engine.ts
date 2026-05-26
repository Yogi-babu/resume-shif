import 'server-only';

import { callStructured } from '@/lib/llm';
import { GapAnalysisSchema, type GapAnalysis, type ResumeProfile, type JobDescriptionProfile } from '@/lib/schemas';
import { GAP_ANALYSIS_SYSTEM_PROMPT, buildGapAnalysisUserPrompt } from '@/prompts/gap-analysis';

/**
 * LLM-based gap analysis between a resume and job description.
 *
 * Identifies missing, weak, and unsupported gaps, then dedupes by
 * normalized name before returning.
 */
export async function analyzeGaps(
  resume: ResumeProfile,
  jd: JobDescriptionProfile,
): Promise<GapAnalysis> {
  const result = await callStructured(
    GAP_ANALYSIS_SYSTEM_PROMPT,
    buildGapAnalysisUserPrompt(
      JSON.stringify(resume, null, 2),
      JSON.stringify(jd, null, 2),
    ),
    GapAnalysisSchema,
    'gap_analysis',
    { temperature: 0.15 },
  );

  // Dedupe gaps by normalized name (edge case P2-GAP-03)
  const seen = new Set<string>();
  const dedupedGaps = result.gaps.filter(g => {
    const key = g.name.toLowerCase().trim();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return { gaps: dedupedGaps };
}
