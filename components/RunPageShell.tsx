import Link from "next/link";
import { TailorStepNav, type TailorStep } from "@/components/TailorStepNav";
import { ThemeToggle } from "@/components/ThemeToggle";

export function RunPageShell({
  runId,
  current,
  title,
  children,
}: {
  runId?: string;
  current: TailorStep;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-full">
      <header className="border-b border-border bg-card px-6 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <Link
            href="/"
            className="font-serif text-xs uppercase tracking-[0.2em] hover:opacity-90"
          >
            Resume Shapeshifter
          </Link>
          <div className="flex items-center gap-4">
            {runId && (
              <span className="hidden truncate font-mono text-xs sm:block">
                Run {runId.slice(0, 8)}…
              </span>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-10">
        <TailorStepNav runId={runId} current={current} />
        <h1 className="mt-8 font-serif text-3xl font-semibold text-neutral-900">
          {title}
        </h1>
        <div className="mt-8">{children}</div>
      </main>
    </div>
  );
}
