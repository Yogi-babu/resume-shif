"use client";

import { use } from "react";
import Link from "next/link";
import { LoadingSection } from "@/components/LoadingSection";
import { PDFExportButton } from "@/components/PDFExportButton";
import { RunNotFound } from "@/components/RunNotFound";
import { RunPageShell } from "@/components/RunPageShell";
import { ScoreCard } from "@/components/ScoreCard";
import { useStoredRun } from "@/hooks/useStoredRun";

export default function ExportPage({
  params,
}: {
  params: Promise<{ runId: string }>;
}) {
  const { runId } = use(params);
  const { run, ready } = useStoredRun(runId);

  if (!ready) {
    return (
      <RunPageShell runId={runId} current="export" title="Export">
        <LoadingSection label="Loading run…" />
      </RunPageShell>
    );
  }

  if (!run) {
    return (
      <RunPageShell runId={runId} current="export" title="Export">
        <RunNotFound runId={runId} />
      </RunPageShell>
    );
  }

  const showTailored =
    run.status === "tailored" &&
    run.tailoredMatch.overallScore > 0;

  return (
    <RunPageShell runId={runId} current="export" title="Export">
      <div className="grid gap-6 lg:grid-cols-2">
        <ScoreCard title="Original match" match={run.originalMatch} />
        {showTailored ? (
          <ScoreCard
            title="Tailored match"
            match={run.tailoredMatch}
            variant="highlight"
          />
        ) : (
          <div className="flex items-center rounded-xl border border-dashed border-neutral-200 p-5 text-sm text-neutral-500">
            Tailored score available after tailoring.{" "}
            <Link
              href={`/tailor/${runId}/analysis`}
              className="ml-1 font-medium text-neutral-800 underline"
            >
              Run tailor
            </Link>
          </div>
        )}
      </div>

      <div className="mt-10">
        <PDFExportButton />
      </div>
    </RunPageShell>
  );
}
