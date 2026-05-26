import { z } from "zod";

/** Schema version for client sessionStorage migration (Phase 1+). */
export const RUN_SCHEMA_VERSION = 1;

const scoreField = z.number().min(0).max(100);

export const ConfidenceSchema = z.enum(["high", "medium", "low"]);
export const GapImportanceSchema = z.enum(["high", "medium", "low"]);
export const TailoringRunStatusSchema = z.enum([
  "draft",
  "analyzed",
  "tailored",
  "exported",
]);

export const ContactInfoSchema = z
  .object({
    name: z.string().optional(),
    email: z.string().optional(),
    phone: z.string().optional(),
    location: z.string().optional(),
    linkedin: z.string().optional(),
    website: z.string().optional(),
  })
  .strict();

export const ExperienceEntrySchema = z
  .object({
    company: z.string().min(1),
    title: z.string().min(1),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    bullets: z.array(z.string()),
  })
  .strict();

export const ProjectEntrySchema = z
  .object({
    name: z.string().min(1),
    description: z.string().optional(),
    bullets: z.array(z.string()).default([]),
    technologies: z.array(z.string()).optional(),
  })
  .strict();

export const EducationEntrySchema = z
  .object({
    institution: z.string().min(1),
    degree: z.string().optional(),
    field: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
  })
  .strict();

export const CertificationEntrySchema = z
  .object({
    name: z.string().min(1),
    issuer: z.string().optional(),
    date: z.string().optional(),
  })
  .strict();

export const ResumeProfileSchema = z
  .object({
    contact: ContactInfoSchema,
    summary: z.string(),
    skills: z.array(z.string()),
    experience: z.array(ExperienceEntrySchema),
    projects: z.array(ProjectEntrySchema),
    education: z.array(EducationEntrySchema),
    certifications: z.array(CertificationEntrySchema),
  })
  .strict();

export const JobDescriptionProfileSchema = z
  .object({
    jobTitle: z.string().min(1),
    company: z.string().optional(),
    requiredSkills: z.array(z.string()),
    preferredSkills: z.array(z.string()),
    responsibilities: z.array(z.string()),
    qualifications: z.array(z.string()),
    tools: z.array(z.string()),
    keywords: z.array(z.string()),
    seniorityLevel: z.string(),
    domainSignals: z.array(z.string()),
  })
  .strict();

export const MatchScoreSchema = z
  .object({
    overallScore: scoreField,
    skillCoverageScore: scoreField,
    responsibilityAlignmentScore: scoreField,
    keywordScore: scoreField,
    seniorityScore: scoreField,
    criticalMissingRequirements: z.array(z.string()),
    explanation: z.string().min(1),
  })
  .strict();

export const TailoredBulletSchema = z
  .object({
    original: z.string().min(1),
    tailored: z.string().min(1),
    changeReason: z.string().min(1),
    keywordsAddressed: z.array(z.string()),
    confidence: ConfidenceSchema,
    riskFlag: z.string().optional(),
  })
  .strict();

export const TailoredExperienceEntrySchema = z
  .object({
    company: z.string().min(1),
    title: z.string().min(1),
    bullets: z.array(TailoredBulletSchema),
  })
  .strict();

export const TailoredResumeSchema = z
  .object({
    tailoredSummary: z.string(),
    tailoredSkills: z.array(z.string()),
    tailoredExperience: z.array(TailoredExperienceEntrySchema),
  })
  .strict();

export const ResumeGapSchema = z
  .object({
    name: z.string().min(1),
    importance: GapImportanceSchema,
    jdEvidence: z.string().min(1),
    resumeEvidence: z.string().min(1),
    suggestedAction: z.string().min(1),
    canSafelyAdd: z.boolean(),
  })
  .strict();

export const GapAnalysisSchema = z
  .object({
    gaps: z.array(ResumeGapSchema),
  })
  .strict();

export const TailoringRunSchema = z
  .object({
    id: z.string().uuid(),
    createdAt: z.string().datetime(),
    resume: ResumeProfileSchema,
    jobDescription: JobDescriptionProfileSchema,
    originalMatch: MatchScoreSchema,
    tailoredResume: TailoredResumeSchema,
    tailoredMatch: MatchScoreSchema,
    gapAnalysis: GapAnalysisSchema,
    status: TailoringRunStatusSchema,
    warnings: z.array(z.string()).optional(),
  })
  .strict();

export type ContactInfo = z.infer<typeof ContactInfoSchema>;
export type ExperienceEntry = z.infer<typeof ExperienceEntrySchema>;
export type ProjectEntry = z.infer<typeof ProjectEntrySchema>;
export type EducationEntry = z.infer<typeof EducationEntrySchema>;
export type CertificationEntry = z.infer<typeof CertificationEntrySchema>;
export type ResumeProfile = z.infer<typeof ResumeProfileSchema>;
export type JobDescriptionProfile = z.infer<typeof JobDescriptionProfileSchema>;
export type MatchScore = z.infer<typeof MatchScoreSchema>;
export type TailoredBullet = z.infer<typeof TailoredBulletSchema>;
export type TailoredExperienceEntry = z.infer<typeof TailoredExperienceEntrySchema>;
export type TailoredResume = z.infer<typeof TailoredResumeSchema>;
export type ResumeGap = z.infer<typeof ResumeGapSchema>;
export type GapAnalysis = z.infer<typeof GapAnalysisSchema>;
export type TailoringRun = z.infer<typeof TailoringRunSchema>;
export type Confidence = z.infer<typeof ConfidenceSchema>;
export type GapImportance = z.infer<typeof GapImportanceSchema>;
export type TailoringRunStatus = z.infer<typeof TailoringRunStatusSchema>;
