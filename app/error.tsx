"use client";

import Link from "next/link";

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50">
      <div className="max-w-xl rounded-lg border border-neutral-200 bg-white p-8 text-center">
        <h1 className="text-2xl font-semibold text-neutral-900">Something went wrong</h1>
        <p className="mt-4 text-sm text-neutral-600">{error?.message ?? 'Unexpected error'}</p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            onClick={() => reset()}
            className="rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-100"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
