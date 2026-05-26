"use client";

import { useState } from "react";
import { getRunWarnings } from "@/lib/run-session";
import type { ExportResponse } from "@/lib/api-types";

interface PDFExportButtonProps {
  runId?: string;
  enabled?: boolean;
}

export function PDFExportButton({ runId, enabled = true }: PDFExportButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const [verified, setVerified] = useState(false);
  const warnings = runId ? getRunWarnings(runId) : undefined;

  const handleExport = async () => {
    if (!runId || !enabled) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/export/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ runId }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Export failed");
      }

      const data = (await response.json()) as ExportResponse;

      // Download tailored resume
      downloadPdf(data.tailoredPdf, `tailored-resume-${runId.slice(0, 8)}.pdf`);

      // Download comparison
      downloadPdf(data.comparisonPdf, `comparison-${runId.slice(0, 8)}.pdf`);

      setShowDisclaimer(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Export failed");
    } finally {
      setIsLoading(false);
    }
  };

  const downloadPdf = (base64: string, filename: string) => {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (!enabled || !runId) {
    return (
      <div className="space-y-3">
        <button
          type="button"
          disabled
          className="inline-flex h-11 cursor-not-allowed items-center justify-center rounded-full bg-[#404040] px-8 text-sm font-medium text-[#808080]"
          title="PDF export requires a completed analysis"
        >
          Download PDFs
        </button>
        <p className="max-w-md text-xs leading-relaxed text-[#808080]">
          Finish analysis and tailoring to enable PDF export.
        </p>
      </div>
    );
  }

  const requiresVerification = !!(warnings && warnings.length > 0);

  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => setShowDisclaimer(true)}
        disabled={isLoading}
        className="inline-flex h-11 items-center justify-center rounded-full bg-[#e5e5e5] px-8 text-sm font-medium text-[#0f0f0f] hover:bg-[#d5d5d5] disabled:opacity-50"
      >
        {isLoading ? "Generating PDFs…" : "Download PDFs"}
      </button>

      {error && (
        <p className="text-xs text-red-400">{error}</p>
      )}

      <p className="max-w-md text-xs leading-relaxed text-[#808080]">
        Downloads tailored resume PDF and side-by-side comparison PDF. 
        <strong> Always verify generated content before submitting.</strong>
      </p>

      {/* Disclaimer Modal */}
      {showDisclaimer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-lg bg-card p-6 border border-border">
              <h3 className="text-lg font-semibold text-card-foreground mb-4">
              Export Verification
            </h3>
            
            <div className="space-y-4 mb-6">
              <p className="text-sm text-[#a0a0a0] leading-relaxed">
                You are about to download PDFs with AI-assisted resume content.
              </p>

              <div className="bg-accent border border-border rounded p-4">
                <p className="text-sm text-accent-foreground">
                  <strong>⚠️ Important:</strong> You must personally verify every change before 
                  submitting your resume to employers. Resume Shapeshifter makes no guarantees about 
                  ATS compatibility or hiring outcomes. <strong>False or misleading claims can result 
                  in immediate rejection or termination.</strong>
                </p>
              </div>

              {requiresVerification && (
                <div className="rounded-md border border-border bg-accent p-3 text-sm text-accent-foreground">
                  <p className="font-semibold">Guardrail warnings detected:</p>
                  <ul className="list-disc pl-5 mt-2">
                    {warnings!.map((w, i) => (
                      <li key={i}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}

              <label className="flex items-start gap-3">
                <input
                  id="export-verify"
                  type="checkbox"
                  className="mt-1"
                  onChange={(e) => setVerified(e.target.checked)}
                />
                <span className="text-sm text-[#a0a0a0]">
                  I understand and have verified all content is accurate and truthful.
                </span>
              </label>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowDisclaimer(false)}
                className="flex-1 h-10 rounded-lg border border-border text-card-foreground/80 hover:opacity-90"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExport}
                disabled={isLoading || (requiresVerification && !verified)}
                className="flex-1 h-10 rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-95 disabled:opacity-50"
              >
                {isLoading ? "Generating…" : "Download"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
