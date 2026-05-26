import type { TailoredResume } from "@/lib/schemas";
import { BulletChangeCard } from "@/components/BulletChangeCard";

export function SideBySideDiff({
  tailoredResume,
}: {
  tailoredResume: TailoredResume;
}) {
  if (tailoredResume.tailoredExperience.length === 0) {
    return (
      <p className="text-sm text-neutral-500">
        No tailored bullets yet. Run tailor from the analysis step.
      </p>
    );
  }

  return (
    <div className="space-y-8">
      {tailoredResume.tailoredSummary && (
        <section>
          <h3 className="font-serif text-lg font-semibold text-neutral-900">
            Summary
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-neutral-700">
            {tailoredResume.tailoredSummary}
          </p>
        </section>
      )}

      {tailoredResume.tailoredExperience.map((role) => (
        <section key={`${role.company}-${role.title}`}>
          <h3 className="font-serif text-lg font-semibold text-neutral-900">
            {role.title}
            <span className="font-normal text-neutral-500"> · {role.company}</span>
          </h3>
          <div className="mt-4 space-y-4">
            {role.bullets.map((bullet, index) => (
              <BulletChangeCard
                key={`${role.company}-${index}-${bullet.original.slice(0, 24)}`}
                bullet={bullet}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
