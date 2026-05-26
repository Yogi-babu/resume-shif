"use client";

import { use } from "react";
import { GapAnalysisList } from "@/components/GapAnalysisList";
import { JDRequirementsSummary } from "@/components/JDRequirementsSummary";
import { LoadingSection } from "@/components/LoadingSection";
import { RunNotFound } from "@/components/RunNotFound";
import { RunPageShell } from "@/components/RunPageShell";
import { ScoreCard } from "@/components/ScoreCard";
import { useTailorMutation } from "@/hooks/useTailoringRun";
import { useStoredRun } from "@/hooks/useStoredRun";

export default function AnalysisPage({
  params,
}: {
  params: Promise<{ runId: string }>;
}) {
  const { runId } = use(params);
  const { run, ready } = useStoredRun(runId);
  const tailor = useTailorMutation(runId);

  if (!ready) {
    return (
      <RunPageShell runId={runId} current="analysis" title="Analysis">
        <LoadingSection label="Loading run…" />
      </RunPageShell>
    );
  }

  if (!run) {
    return (
      <RunPageShell runId={runId} current="analysis" title="Analysis">
        <RunNotFound runId={runId} />
      </RunPageShell>
    );
  }

  return (
    <RunPageShell runId={runId} current="analysis" title="Analysis">
      <div className="space-y-8">
        <ScoreCard title="Original match" match={run.originalMatch} />
        <JDRequirementsSummary jobDescription={run.jobDescription} />
        <GapAnalysisList gapAnalysis={run.gapAnalysis} />

        {tailor.isPending ? (
          <LoadingSection label="Generating tailored bullets…" />
        ) : (
          <div className="border-t border-neutral-200 pt-8">
            <h2 className="font-serif text-xl font-semibold text-neutral-900">
              Next step
            </h2>
            <p className="mt-2 text-sm text-neutral-600">
              Generate truthful bullet rewrites (mock data in Phase 1).
            </p>
            {tailor.isError && (
              <p className="mt-2 text-sm text-red-600" role="alert">
                {tailor.error.message}
              </p>
            )}
            <button
              type="button"
              onClick={() => tailor.mutate()}
              disabled={tailor.isPending}
              className="mt-4 inline-flex h-11 items-center justify-center rounded-full bg-neutral-900 px-8 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50"
            >
              Tailor resume
            </button>
          </div>
        )}
      </div>
    </RunPageShell>
  );
}
