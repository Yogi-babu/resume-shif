export function LoadingSection({ label }: { label: string }) {
  return (
    <div className="space-y-4 animate-pulse" aria-busy="true" aria-label={label}>
      <div className="h-4 w-1/3 rounded bg-neutral-200" />
      <div className="h-24 w-full rounded-lg bg-neutral-100" />
      <div className="h-24 w-full rounded-lg bg-neutral-100" />
      <p className="text-sm text-neutral-500">{label}</p>
    </div>
  );
}
