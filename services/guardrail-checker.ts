import { runGuardrails } from '@/lib/guardrails';
import type { TailoredResume, ResumeProfile, JobDescriptionProfile, GapAnalysis } from '@/lib/schemas';

export async function checkGuardrails(
  tailored: TailoredResume,
  resume: ResumeProfile,
  jd: JobDescriptionProfile,
  gapAnalysis: GapAnalysis,
): Promise<{ modifiedTailored: TailoredResume; warnings: string[] }> {
  // Synchronous checks for now; kept as async for future LLM-assisted checks
  const result = runGuardrails(tailored, resume, jd, gapAnalysis);
  return { modifiedTailored: result.modifiedTailored, warnings: result.warnings };
}
