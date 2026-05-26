import type { JobDescriptionProfile } from "@/lib/schemas";

export function JDRequirementsSummary({
  jobDescription,
}: {
  jobDescription: JobDescriptionProfile;
}) {
  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-5">
      <h3 className="font-serif text-lg font-semibold text-neutral-900">
        {jobDescription.jobTitle}
        {jobDescription.company ? ` · ${jobDescription.company}` : ""}
      </h3>
      <p className="mt-1 text-sm text-neutral-500">
        Seniority: {jobDescription.seniorityLevel}
      </p>

      <RequirementGroup title="Required skills" items={jobDescription.requiredSkills} />
      <RequirementGroup title="Preferred skills" items={jobDescription.preferredSkills} />
      <RequirementGroup title="Tools" items={jobDescription.tools} />
      <RequirementGroup title="Keywords" items={jobDescription.keywords} />
      {jobDescription.domainSignals.length > 0 && (
        <RequirementGroup title="Domain" items={jobDescription.domainSignals} />
      )}
    </section>
  );
}

function RequirementGroup({
  title,
  items,
}: {
  title: string;
  items: string[];
}) {
  if (items.length === 0) return null;
  return (
    <div className="mt-4">
      <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">
        {title}
      </p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {items.map((item) => (
          <li
            key={item}
            className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs text-neutral-800"
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
