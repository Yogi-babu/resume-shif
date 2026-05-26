import type { TailoredBullet } from "@/lib/schemas";
import { cn } from "@/lib/utils";

export function BulletChangeCard({ bullet }: { bullet: TailoredBullet }) {
  const changed = bullet.original.trim() !== bullet.tailored.trim();

  return (
    <article className="rounded-lg border border-neutral-200 bg-white p-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">
            Original
          </p>
          <p className="mt-1 text-sm leading-relaxed text-neutral-700">
            {bullet.original}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">
            Tailored
          </p>
          <p
            className={cn(
              "mt-1 text-sm leading-relaxed",
              changed ? "bg-amber-50 text-neutral-900" : "text-neutral-700",
            )}
          >
            {bullet.tailored}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <ConfidenceBadge confidence={bullet.confidence} />
        {bullet.riskFlag && (
          <span className="rounded bg-red-100 px-2 py-0.5 text-xs text-red-800">
            {bullet.riskFlag}
          </span>
        )}
        {bullet.keywordsAddressed.length > 0 && (
          <span className="text-xs text-neutral-500">
            Keywords: {bullet.keywordsAddressed.join(", ")}
          </span>
        )}
      </div>
      <p className="mt-2 text-sm text-neutral-600">
        <span className="font-medium text-neutral-800">Why: </span>
        {bullet.changeReason}
      </p>
    </article>
  );
}

function ConfidenceBadge({
  confidence,
}: {
  confidence: TailoredBullet["confidence"];
}) {
  return (
    <span
      className={cn(
        "rounded-full px-2 py-0.5 text-xs capitalize",
        confidence === "high" && "bg-emerald-100 text-emerald-800",
        confidence === "medium" && "bg-amber-100 text-amber-900",
        confidence === "low" && "bg-red-100 text-red-800",
      )}
    >
      {confidence} confidence
    </span>
  );
}
