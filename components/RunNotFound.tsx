"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function RunNotFound({ runId }: { runId?: string }) {
  const router = useRouter();

  useEffect(() => {
    const t = setTimeout(() => router.replace("/tailor"), 4000);
    return () => clearTimeout(t);
  }, [router]);

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-center">
      <p className="font-medium text-amber-900">Run not found</p>
      <p className="mt-2 text-sm text-amber-800">
        {runId
          ? `No saved session for run ${runId.slice(0, 8)}…. Start a new analysis.`
          : "Start a new analysis from the input page."}
      </p>
      <Link
        href="/tailor"
        className="mt-4 inline-block text-sm font-medium text-neutral-900 underline"
      >
        Go to input
      </Link>
    </div>
  );
}
