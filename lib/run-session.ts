import {
  RUN_SCHEMA_VERSION,
  TailoringRunSchema,
  type TailoringRun,
} from "@/lib/schemas";

const STORAGE_KEY = "resume-shapeshifter-runs";

type StoredRuns = {
  schemaVersion: number;
  runs: Record<string, TailoringRun>;
};

function readStore(): StoredRuns {
  if (typeof window === "undefined") {
    return { schemaVersion: RUN_SCHEMA_VERSION, runs: {} };
  }

  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { schemaVersion: RUN_SCHEMA_VERSION, runs: {} };
    }
    const parsed = JSON.parse(raw) as StoredRuns;
    if (parsed.schemaVersion !== RUN_SCHEMA_VERSION) {
      return { schemaVersion: RUN_SCHEMA_VERSION, runs: {} };
    }
    return parsed;
  } catch {
    return { schemaVersion: RUN_SCHEMA_VERSION, runs: {} };
  }
}

function writeStore(store: StoredRuns): void {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

export function saveRun(run: TailoringRun): void {
  const validated = TailoringRunSchema.parse(run);
  const store = readStore();
  store.runs[validated.id] = validated;
  writeStore(store);
}

export function getRun(id: string): TailoringRun | null {
  const store = readStore();
  const run = store.runs[id];
  if (!run) return null;
  const result = TailoringRunSchema.safeParse(run);
  return result.success ? result.data : null;
}

export function listRunIds(): string[] {
  return Object.keys(readStore().runs);
}

const WARNINGS_KEY = "resume-shapeshifter-run-warnings";

export function saveRunWarnings(runId: string, warnings?: string[] | null): void {
  if (typeof window === "undefined") return;
  try {
    const raw = sessionStorage.getItem(WARNINGS_KEY);
    const all = raw ? JSON.parse(raw) as Record<string, string[]> : {};
    if (warnings && warnings.length > 0) {
      all[runId] = warnings;
    } else {
      delete all[runId];
    }
    sessionStorage.setItem(WARNINGS_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
}

export function getRunWarnings(runId: string): string[] | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = sessionStorage.getItem(WARNINGS_KEY);
    if (!raw) return undefined;
    const all = JSON.parse(raw) as Record<string, string[]>;
    return all[runId];
  } catch {
    return undefined;
  }
}
