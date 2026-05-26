import 'server-only';

import { callStructured } from '@/lib/llm';
import { MatchScoreSchema, type MatchScore, type ResumeProfile, type JobDescriptionProfile } from '@/lib/schemas';
import { MATCH_SCORING_SYSTEM_PROMPT, buildMatchScoringUserPrompt } from '@/prompts/match-scoring';
import { skillCoverage, keywordOverlap, buildBulletCorpus, ratioToScore } from '@/lib/scoring';

/**
 * Hybrid deterministic + LLM scoring for resume-JD alignment.
 *
 * 1. Run deterministic pre-checks (skill coverage, keyword overlap).
 * 2. Feed the hints into the LLM prompt so it stays grounded.
 * 3. Return the validated MatchScore.
 */
export async function scoreMatch(
  resume: ResumeProfile,
  jd: JobDescriptionProfile,
): Promise<MatchScore> {
  // Step 1: Deterministic pre-checks
  const corpus = buildBulletCorpus(resume.experience, resume.projects);
  const skillCov = skillCoverage(jd.requiredSkills, resume.skills, corpus);
  const kwOverlap = keywordOverlap(jd.keywords, corpus + ' ' + resume.skills.join(' '));

  const deterministicHints = [
    `Deterministic skill coverage: ${skillCov.matched.length}/${jd.requiredSkills.length} required skills found (${ratioToScore(skillCov.coverageRatio)}%)`,
    `Matched skills: ${skillCov.matched.join(', ') || 'none'}`,
    `Missing skills: ${skillCov.missing.join(', ') || 'none'}`,
    `Keyword overlap: ${kwOverlap.found.length}/${jd.keywords.length} keywords found (${ratioToScore(kwOverlap.ratio)}%)`,
  ].join('\n');

  // Step 2: LLM scoring with deterministic hints
  const result = await callStructured(
    MATCH_SCORING_SYSTEM_PROMPT,
    buildMatchScoringUserPrompt(
      JSON.stringify(resume, null, 2),
      JSON.stringify(jd, null, 2),
      deterministicHints,
    ),
    MatchScoreSchema,
    'match_score',
    { temperature: 0.15 },
  );

  return result;
}
