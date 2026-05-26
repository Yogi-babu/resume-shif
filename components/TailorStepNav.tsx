import Link from "next/link";
import { cn } from "@/lib/utils";

const steps = [
  { key: "input", label: "Input", href: (id: string) => `/tailor` },
  {
    key: "analysis",
    label: "Analysis",
    href: (id: string) => `/tailor/${id}/analysis`,
  },
  { key: "review", label: "Review", href: (id: string) => `/tailor/${id}/review` },
  { key: "export", label: "Export", href: (id: string) => `/tailor/${id}/export` },
] as const;

export type TailorStep = (typeof steps)[number]["key"];

export function TailorStepNav({
  runId,
  current,
}: {
  runId?: string;
  current: TailorStep;
}) {
  return (
    <nav
      className="flex flex-wrap items-center gap-6 border-b border-neutral-200 pb-4"
      aria-label="Tailor workflow"
    >
      {steps.map((step, index) => {
        const isActive = step.key === current;
        const disabled = step.key !== "input" && !runId;
        const href = runId ? step.href(runId) : "/tailor";
        const stepNum = index + 1;

        if (disabled) {
          return (
            <div
              key={step.key}
              className="flex items-center gap-2 text-neutral-400 select-none"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-neutral-200 bg-neutral-50/50 text-xs font-medium">
                {stepNum}
              </span>
              <span className="text-sm font-medium">{step.label}</span>
            </div>
          );
        }

        return (
          <Link
            key={step.key}
            href={href}
            className={cn(
              "flex items-center gap-2 transition-colors",
              isActive ? "pointer-events-none" : "hover:opacity-80"
            )}
          >
            <span
              className={cn(
                "flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold",
                isActive
                  ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                  : "border border-neutral-300 text-neutral-600 dark:border-neutral-600 dark:text-neutral-300"
              )}
            >
              {stepNum}
            </span>
            <span
              className={cn(
                "text-sm font-medium",
                isActive
                  ? "text-neutral-900 dark:text-white"
                  : "text-neutral-600 dark:text-neutral-400"
              )}
            >
              {step.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
