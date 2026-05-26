"use client";

import { useEffect, useState } from "react";
import { getRun } from "@/lib/run-session";
import type { TailoringRun } from "@/lib/schemas";

export function useStoredRun(runId: string): {
  run: TailoringRun | null;
  ready: boolean;
} {
  const [run, setRun] = useState<TailoringRun | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setRun(getRun(runId));
    setReady(true);
  }, [runId]);

  return { run, ready };
}
