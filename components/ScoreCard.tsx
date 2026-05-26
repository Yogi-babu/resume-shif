import type { MatchScore } from "@/lib/schemas";
import { cn } from "@/lib/utils";

export function ScoreCard({
  title,
  match,
  variant = "default",
}: {
  title: string;
  match: MatchScore;
  variant?: "default" | "highlight";
}) {
  return (
    <section
      className={cn(
        "rounded-xl border p-5",
        variant === "highlight"
          ? "border-neutral-900 bg-neutral-50"
          : "border-neutral-200 bg-white",
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <h3 className="font-serif text-lg font-semibold text-neutral-900">
          {title}
        </h3>
        <p className="font-serif text-3xl font-semibold tabular-nums text-neutral-900">
          {match.overallScore}
          <span className="text-base font-normal text-neutral-500">/100</span>
        </p>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-neutral-600">
        {match.explanation}
      </p>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
        <ScoreItem label="Skills" value={match.skillCoverageScore} />
        <ScoreItem label="Responsibilities" value={match.responsibilityAlignmentScore} />
        <ScoreItem label="Keywords" value={match.keywordScore} />
        <ScoreItem label="Seniority" value={match.seniorityScore} />
      </dl>
      {match.criticalMissingRequirements.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">
            Critical gaps
          </p>
          <ul className="mt-2 list-inside list-disc text-sm text-neutral-700">
            {match.criticalMissingRequirements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function ScoreItem({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <dt className="text-neutral-500">{label}</dt>
      <dd className="font-medium tabular-nums text-neutral-900">{value}</dd>
    </div>
  );
}
