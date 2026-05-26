import type { ResumeProfile, TailoredResume } from "@/lib/schemas";

/**
 * Merges tailored bullets into a copy of the resume profile for display/scoring.
 * Matches experience rows by company + title.
 */
export function applyTailored(
  resume: ResumeProfile,
  tailored: TailoredResume,
): ResumeProfile {
  const experience = resume.experience.map((entry) => {
    const match = tailored.tailoredExperience.find(
      (t) => t.company === entry.company && t.title === entry.title,
    );
    if (!match) return entry;
    return {
      ...entry,
      bullets: match.bullets.map((b) => b.tailored),
    };
  });

  return {
    ...resume,
    summary: tailored.tailoredSummary || resume.summary,
    skills:
      tailored.tailoredSkills.length > 0
        ? tailored.tailoredSkills
        : resume.skills,
    experience,
  };
}
