import type { TailoringRun } from "@/lib/schemas";

const runs = new Map<string, TailoringRun>();

export function setServerRun(run: TailoringRun): void {
  runs.set(run.id, run);
}

export function getServerRun(id: string): TailoringRun | undefined {
  return runs.get(id);
}
