import { z } from "zod";

/**
 * Format Zod validation errors into a human-readable string
 * suitable for including in an LLM retry prompt.
 */
export function formatZodErrors(error: z.ZodError): string {
  const issues = error.issues;
  if (!issues || issues.length === 0) {
    return "Unknown validation error.";
  }

  const lines = issues.map((issue) => {
    const path = issue.path.length > 0 ? issue.path.join(".") : "(root)";
    return `- ${path}: ${issue.message} (code: ${issue.code})`;
  });

  return [
    "The JSON you returned failed schema validation. Fix every issue listed below and return valid JSON.",
    "",
    ...lines,
  ].join("\n");
}

/**
 * Try to parse a raw string as JSON. Returns the parsed object or throws
 * with a clear message. Also strips markdown code fences if present
 * (edge case P2-LLM-01).
 */
export function parseJsonSafe(raw: string): unknown {
  let trimmed = raw.trim();

  // Strip markdown code fences (```json ... ``` or ``` ... ```)
  const fenceRe = /^```(?:json)?\s*\n?([\s\S]*?)\n?\s*```$/;
  const match = fenceRe.exec(trimmed);
  if (match) {
    trimmed = match[1].trim();
  }

  try {
    return JSON.parse(trimmed);
  } catch {
    throw new Error(
      `LLM response is not valid JSON. First 200 chars: ${trimmed.slice(0, 200)}`
    );
  }
}
