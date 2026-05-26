"use client";

import { useEffect, useState } from "react";
import { getRunWarnings } from "@/lib/run-session";

export function GuardrailWarnings({ runId }: { runId: string }) {
  const [warnings, setWarnings] = useState<string[] | undefined>(undefined);

  useEffect(() => {
    setWarnings(getRunWarnings(runId));
  }, [runId]);

  if (!warnings || warnings.length === 0) return null;

  return (
    <div className="rounded-lg border border-amber-900 bg-amber-950 p-4">
      <h4 className="text-sm font-semibold text-amber-200 mb-2">Warnings</h4>
      <ul className="list-disc pl-5 text-sm text-amber-100">
        {warnings.map((w, i) => (
          <li key={i}>{w}</li>
        ))}
      </ul>
    </div>
  );
}
