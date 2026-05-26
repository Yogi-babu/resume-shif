import type {
  GapAnalysis,
  JobDescriptionProfile,
  MatchScore,
  ResumeProfile,
  TailoredResume,
  TailoringRun,
} from "@/lib/schemas";

export type ApiErrorBody = {
  error: string;
  code: string;
  details?: unknown;
};

export type AnalyzeRequest = {
  resumeText: string;
  jdText: string;
};

export type AnalyzeResponse = {
  runId: string;
  resume: ResumeProfile;
  jobDescription: JobDescriptionProfile;
  originalMatch: MatchScore;
  gapAnalysis: GapAnalysis;
  warnings?: string[];
};

export type TailorRequest = {
  runId: string;
};

export type ExportRequest = {
  runId: string;
};

export type ExportResponse = {
  tailoredPdf: string;
  comparisonPdf: string;
  runId: string;
  generated: string;
};

export type TailorResponse = {
  runId: string;
  tailoredResume: TailoredResume;
  tailoredMatch: MatchScore;
  warnings: string[];
};

export type GetRunResponse = {
  run: TailoringRun;
};

export const MOCK_DELAY_MS = 800;
