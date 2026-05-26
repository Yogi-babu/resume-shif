import type { TailoredResume, ResumeProfile, JobDescriptionProfile, GapAnalysis } from '@/lib/schemas';

export type GuardrailResult = {
  modifiedTailored: TailoredResume;
  warnings: string[];
};

/**
 * Very small set of deterministic guardrails:
 * - Flag new company/title not present in original resume
 * - Flag added numeric metrics in tailored bullets absent from original
 * - Flag added technologies/skills that were not in resume and not allowed by gaps
 *
 * The function returns a possibly modified tailored resume (bullets may be marked with `riskFlag`)
 * and a list of warning messages for the UI.
 */
export function runGuardrails(
  tailored: TailoredResume,
  resume: ResumeProfile,
  jd: JobDescriptionProfile,
  gapAnalysis: GapAnalysis,
): GuardrailResult {
  const warnings: string[] = [];

  // Helper sets
  const resumeCompanies = new Set(resume.experience.map((e) => e.company.toLowerCase()));
  const resumeTitles = new Set(resume.experience.map((e) => e.title.toLowerCase()));
  const resumeSkills = new Set((resume.skills || []).map((s) => s.toLowerCase()));

  // Map of gap names to canSafelyAdd
  const gapMap = new Map<string, boolean>();
  for (const g of gapAnalysis.gaps) gapMap.set(g.name.toLowerCase(), g.canSafelyAdd);

  // Shallow clone tailored to avoid mutating caller
  const modified: TailoredResume = {
    tailoredSummary: tailored.tailoredSummary,
    tailoredSkills: [...tailored.tailoredSkills],
    tailoredExperience: tailored.tailoredExperience.map((role) => ({
      ...role,
      bullets: role.bullets.map((b) => ({ ...b })),
    })),
  };

  // Rule 1: New employer / title
  for (const role of modified.tailoredExperience) {
    const companyLower = role.company.toLowerCase();
    const titleLower = role.title.toLowerCase();

    if (!resumeCompanies.has(companyLower)) {
      warnings.push(
        `Guardrail: added new employer '${role.company}'. Verify you actually worked there.`,
      );
      // Mark all bullets for this role
      for (const b of role.bullets) {
        b.riskFlag = (b.riskFlag ? b.riskFlag + '; ' : '') + 'new_employer';
        if (b.confidence === 'high') b.confidence = 'medium';
      }
    }

    if (!resumeTitles.has(titleLower)) {
      warnings.push(
        `Guardrail: added new title '${role.title}'. Confirm accuracy before export.`,
      );
      for (const b of role.bullets) {
        b.riskFlag = (b.riskFlag ? b.riskFlag + '; ' : '') + 'new_title';
        if (b.confidence === 'high') b.confidence = 'medium';
      }
    }
  }

  // Rule 2: Numeric metrics added
  const numberRegex = /\b\d{1,3}(?:,\d{3})*(?:\.\d+)?%?\b/g;
  for (const role of modified.tailoredExperience) {
    const originalRole = resume.experience.find(
      (r) => r.company.toLowerCase() === role.company.toLowerCase() && r.title.toLowerCase() === role.title.toLowerCase(),
    );

    for (const b of role.bullets) {
      const numbers = b.tailored.match(numberRegex);
      if (numbers && numbers.length > 0) {
        // If original role exists and none of original bullets had numbers, flag
        const originalHasNumbers = originalRole?.bullets.some((ob) => !!ob.match(numberRegex));
        if (!originalHasNumbers) {
          b.riskFlag = (b.riskFlag ? b.riskFlag + '; ' : '') + 'added_numbers';
          warnings.push(
            `Guardrail: bullet added numeric metric (${numbers.join(', ')}). Verify numbers are accurate and defensible.`,
          );
          if (b.confidence === 'high') b.confidence = 'medium';
        }
      }
    }
  }

  // Rule 3: Unknown technologies / skills
  // If tailored adds a skill/tool not present in resume and gapAnalysis indicates it's not safe to add, flag it.
  for (const skill of modified.tailoredSkills) {
    const s = skill.toLowerCase();
    if (!resumeSkills.has(s)) {
      // check gap map for this skill name
      const gapSafe = gapMap.get(s);
      if (gapSafe === false) {
        warnings.push(
          `Guardrail: added skill '${skill}' not present in resume and not supported by JD evidence. Consider removing or confirming experience.`,
        );
      }
    }
  }

  // Also inspect bullets keywordsAddressed for tools
  for (const role of modified.tailoredExperience) {
    for (const b of role.bullets) {
      for (const kw of b.keywordsAddressed) {
        const s = kw.toLowerCase();
        if (!resumeSkills.has(s)) {
          const gapSafe = gapMap.get(s);
          if (gapSafe === false) {
            b.riskFlag = (b.riskFlag ? b.riskFlag + '; ' : '') + 'unsupported_skill';
            warnings.push(
              `Guardrail: bullet references '${kw}' which isn't on the resume and isn't safe to add per gap analysis.`,
            );
            if (b.confidence === 'high') b.confidence = 'medium';
          }
        }
      }
    }
  }

  return { modifiedTailored: modified, warnings };
}
