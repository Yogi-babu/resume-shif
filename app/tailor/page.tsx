"use client";

import { useState } from "react";
import Link from "next/link";
import { JDInput } from "@/components/JDInput";
import { LoadingSection } from "@/components/LoadingSection";
import { ResumeInput } from "@/components/ResumeInput";
import { TailorStepNav } from "@/components/TailorStepNav";
import { useAnalyzeMutation } from "@/hooks/useTailoringRun";
import { SAMPLE_JD_TEXT, SAMPLE_RESUME_TEXT } from "@/lib/sample-content";

export default function TailorPage() {
  const [resumeText, setResumeText] = useState("");
  const [jdText, setJdText] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const analyze = useAnalyzeMutation();

  function handleAnalyze() {
    if (!resumeText.trim() || !jdText.trim()) {
      setValidationError("Both resume and job description are required.");
      return;
    }
    setValidationError(null);
    analyze.mutate({ resumeText, jdText });
  }

  return (
    <div className="min-h-full bg-neutral-50 dark:bg-neutral-950">
      <header className="border-b border-neutral-200 bg-white px-6 py-4 dark:border-neutral-800 dark:bg-neutral-900">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <Link
            href="/"
            className="font-serif text-xs uppercase tracking-[0.2em] text-neutral-500 hover:text-neutral-850 dark:text-neutral-400 dark:hover:text-neutral-200"
          >
            Resume Shapeshifter
          </Link>
          <div className="flex items-center gap-4 text-xs font-serif uppercase tracking-[0.2em]">
            <Link href="/tailor" className="text-neutral-800 font-semibold dark:text-neutral-200">
              Tailor
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10">
        <TailorStepNav current="input" />
        <h1 className="mt-8 font-serif text-3xl font-semibold text-neutral-900 dark:text-white">
          Tailor your resume
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-neutral-600 dark:text-neutral-400">
          Paste or upload your resume and paste the job description. Groq extracts requirements, scores alignment, and rewrites bullets truthfully.
        </p>

        <h2 className="mt-10 font-serif text-xl font-semibold text-neutral-900 dark:text-white">
          Resume & job description
        </h2>

        {analyze.isPending ? (
          <div className="mt-8">
            <LoadingSection label="Analyzing match and gaps…" />
          </div>
        ) : (
          <div className="mt-6 grid gap-8 lg:grid-cols-2">
            <ResumeInput
              value={resumeText}
              onChange={setResumeText}
              disabled={analyze.isPending}
            />
            <JDInput
              value={jdText}
              onChange={setJdText}
              disabled={analyze.isPending}
            />
          </div>
        )}

        {(validationError || analyze.isError) && (
          <p className="mt-4 text-sm text-red-600" role="alert">
            {validationError ?? analyze.error?.message}
          </p>
        )}

        <div className="mt-8 space-y-4">
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Start by pasting your resume and JD, uploading a PDF/DOCX resume, or loading demo content below.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={analyze.isPending}
              className="inline-flex h-9 items-center justify-center rounded-full bg-neutral-900 px-6 text-xs font-semibold text-white hover:bg-neutral-800 disabled:opacity-50 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100 transition-colors shadow-xs cursor-pointer"
            >
              {analyze.isPending ? "Analyzing…" : "Analyze"}
            </button>
            <button
              type="button"
              onClick={() => {
                setResumeText(SAMPLE_RESUME_TEXT);
                setValidationError(null);
              }}
              className="rounded-full border border-neutral-305 bg-white px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700 transition-colors shadow-xs cursor-pointer"
            >
              Load sample resume
            </button>
            <button
              type="button"
              onClick={() => {
                setJdText(SAMPLE_JD_TEXT);
                setValidationError(null);
              }}
              className="rounded-full border border-neutral-305 bg-white px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700 transition-colors shadow-xs cursor-pointer"
            >
              Load sample JD
            </button>
            <button
              type="button"
              onClick={() => {
                setResumeText(SAMPLE_RESUME_TEXT);
                setJdText(SAMPLE_JD_TEXT);
                setValidationError(null);
              }}
              className="rounded-full border border-neutral-305 bg-white px-4 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700 transition-colors shadow-xs cursor-pointer"
            >
              Load demo (portfolio)
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
