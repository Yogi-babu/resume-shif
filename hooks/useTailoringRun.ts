"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { postAnalyze, postTailor } from "@/lib/api-client";
import {
  mergeAnalyzeIntoRun,
  mergeTailorIntoRun,
} from "@/lib/mock-orchestrator";
import { getRun, saveRun } from "@/lib/run-session";
import type { TailoringRun } from "@/lib/schemas";

export function useAnalyzeMutation() {
  const router = useRouter();

  return useMutation({
    mutationFn: postAnalyze,
    onSuccess: (data) => {
      const run = mergeAnalyzeIntoRun(data);
      saveRun(run);
      router.push(`/tailor/${run.id}/analysis`);
    },
  });
}

export function useTailorMutation(runId: string) {
  const router = useRouter();

  return useMutation({
    mutationFn: () => postTailor({ runId }),
    onSuccess: (data) => {
      const existing = getRun(runId);
      if (!existing) {
        throw new Error("Run not found in session storage");
      }
      const run = mergeTailorIntoRun(existing, data);
      saveRun(run);
      router.push(`/tailor/${run.id}/review`);
    },
  });
}
