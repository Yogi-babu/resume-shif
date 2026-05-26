"use client";

import { use } from "react";
import Link from "next/link";
import { LoadingSection } from "@/components/LoadingSection";
import { RunNotFound } from "@/components/RunNotFound";
import { RunPageShell } from "@/components/RunPageShell";
import { SideBySideDiff } from "@/components/SideBySideDiff";
import { useStoredRun } from "@/hooks/useStoredRun";

export default function ReviewPage({
  params,
}: {
  params: Promise<{ runId: string }>;
}) {
  const { runId } = use(params);
  const { run, ready } = useStoredRun(runId);

  if (!ready) {
    return (
      <RunPageShell runId={runId} current="review" title="Review">
        <LoadingSection label="Loading run…" />
      </RunPageShell>
    );
  }

  if (!run) {
    return (
      <RunPageShell runId={runId} current="review" title="Review">
        <RunNotFound runId={runId} />
      </RunPageShell>
    );
  }

  const hasTailored =
    run.status === "tailored" &&
    run.tailoredResume.tailoredExperience.length > 0;

  return (
    <RunPageShell runId={runId} current="review" title="Side-by-side review">
      {!hasTailored ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-6">
          <p className="text-sm text-amber-900">
            Tailoring has not been run yet.{" "}
            <Link
              href={`/tailor/${runId}/analysis`}
              className="font-medium underline"
            >
              Go to analysis
            </Link>{" "}
            and click Tailor resume.
          </p>
        </div>
      ) : (
        <SideBySideDiff tailoredResume={run.tailoredResume} />
      )}

      {hasTailored && (
        <div className="mt-8">
          <Link
            href={`/tailor/${runId}/export`}
            className="inline-flex h-11 items-center justify-center rounded-full bg-neutral-900 px-8 text-sm font-medium text-white hover:bg-neutral-800"
          >
            Continue to export
          </Link>
        </div>
      )}
    </RunPageShell>
  );
}
