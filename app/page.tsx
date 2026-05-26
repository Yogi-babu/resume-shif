import Link from "next/link";

export default function Home() {
  return (
    <div className="landing-gradient flex min-h-full flex-1 flex-col items-center justify-center px-6 py-16">
      <main className="flex w-full max-w-xl flex-col items-center text-center">
        <p className="font-serif text-[0.7rem] font-medium uppercase tracking-[0.35em] text-neutral-500">
          Resume Shapeshifter
        </p>

        <h1 className="mt-10 font-serif text-[2.35rem] font-semibold leading-[1.2] tracking-tight text-neutral-900 sm:text-[2.75rem]">
          Truthful resume tailoring
          <br />
          for every job description
        </h1>

        <p className="mt-8 max-w-md font-serif text-lg leading-relaxed text-neutral-500">
          Phase 0 complete — schemas, fixtures, and tests are in place. The
          tailor workflow arrives in Phase 1.
        </p>

        <Link
          href="/tailor"
          className="mt-12 inline-flex h-12 items-center justify-center rounded-full bg-neutral-900 px-10 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
        >
          Get started
        </Link>
      </main>
    </div>
  );
}
