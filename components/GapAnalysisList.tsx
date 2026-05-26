"use client";

import { useMemo, useState } from "react";
import type { GapAnalysis, GapImportance } from "@/lib/schemas";
import { cn } from "@/lib/utils";

const importanceOrder: Record<GapImportance, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export function GapAnalysisList({ gapAnalysis }: { gapAnalysis: GapAnalysis }) {
  const [filter, setFilter] = useState<GapImportance | "all">("all");
  const [sortBy, setSortBy] = useState<"importance" | "name">("importance");

  const gaps = useMemo(() => {
    let list = [...gapAnalysis.gaps];
    if (filter !== "all") {
      list = list.filter((g) => g.importance === filter);
    }
    if (sortBy === "importance") {
      list.sort(
        (a, b) => importanceOrder[a.importance] - importanceOrder[b.importance],
      );
    } else {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [gapAnalysis.gaps, filter, sortBy]);

  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-serif text-lg font-semibold text-neutral-900">
          Gap analysis
        </h3>
        <div className="flex flex-wrap gap-2 text-xs">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as GapImportance | "all")}
            className="rounded-md border border-neutral-200 px-2 py-1"
            aria-label="Filter by importance"
          >
            <option value="all">All importance</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "importance" | "name")}
            className="rounded-md border border-neutral-200 px-2 py-1"
            aria-label="Sort gaps"
          >
            <option value="importance">Sort: importance</option>
            <option value="name">Sort: name</option>
          </select>
        </div>
      </div>

      {gaps.length === 0 ? (
        <p className="mt-4 text-sm text-neutral-500">No gaps match this filter.</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {gaps.map((gap) => (
            <li
              key={gap.name}
              className="rounded-lg border border-neutral-100 bg-neutral-50/50 p-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-neutral-900">{gap.name}</span>
                <ImportanceBadge importance={gap.importance} />
                {!gap.canSafelyAdd && (
                  <span className="rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-900">
                    Do not invent
                  </span>
                )}
              </div>
              <p className="mt-2 text-xs text-neutral-500">
                <span className="font-medium">JD:</span> {gap.jdEvidence}
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                <span className="font-medium">Resume:</span> {gap.resumeEvidence}
              </p>
              <p className="mt-2 text-sm text-neutral-700">{gap.suggestedAction}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ImportanceBadge({ importance }: { importance: GapImportance }) {
  return (
    <span
      className={cn(
        "rounded-full px-2 py-0.5 text-xs capitalize",
        importance === "high" && "bg-red-100 text-red-800",
        importance === "medium" && "bg-amber-100 text-amber-900",
        importance === "low" && "bg-neutral-200 text-neutral-700",
      )}
    >
      {importance}
    </span>
  );
}
