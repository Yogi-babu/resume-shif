import Groq from "groq-sdk";
import { z, type ZodType, toJSONSchema } from "zod";
import { formatZodErrors, parseJsonSafe } from "./schema-validator";

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

const DEFAULT_MODEL = process.env.LLM_MODEL ?? "llama-3.3-70b-versatile";

function getClient(): Groq {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GROQ_API_KEY is not set. Add it to .env.local to use LLM features."
    );
  }
  return new Groq({ apiKey });
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CallStructuredOptions {
  /** Groq model ID. Defaults to LLM_MODEL env or llama-3.3-70b-versatile. */
  model?: string;
  /** Temperature (0.1–1.0). Groq converts 0 to 1e-8, so use ≥ 0.1. Default 0.2. */
  temperature?: number;
  /** Maximum tokens in the completion. */
  maxTokens?: number;
}

// ---------------------------------------------------------------------------
// Core function
// ---------------------------------------------------------------------------

/**
 * Call the Groq LLM with structured JSON output enforced by a Zod schema.
 *
 * Flow:
 * 1. Convert the Zod schema to JSON Schema via `toJSONSchema()`.
 * 2. Call Groq with `response_format: { type: "json_schema" }`.
 * 3. Parse the response as JSON (stripping markdown fences if needed).
 * 4. Validate with Zod.
 * 5. On Zod failure → single retry with validation errors in the prompt.
 * 6. Return typed result or throw.
 *
 * @param systemPrompt  — The system instruction for the LLM.
 * @param userPrompt    — The user message containing the data to process.
 * @param schema        — A Zod schema that the output must conform to.
 * @param schemaName    — A short name for the JSON schema (e.g., "job_description_profile").
 * @param options       — Optional model, temperature, maxTokens overrides.
 */
export async function callStructured<T>(
  systemPrompt: string,
  userPrompt: string,
  schema: ZodType<T>,
  schemaName: string,
  options?: CallStructuredOptions,
): Promise<T> {
  const client = getClient();
  const model = options?.model ?? DEFAULT_MODEL;
  const temperature = options?.temperature ?? 0.2;
  const maxTokens = options?.maxTokens ?? 4096;

  // Convert Zod → JSON Schema, removing $schema key (Groq doesn't want it)
  const rawJsonSchema = toJSONSchema(schema) as Record<string, unknown>;
  const { $schema: _, ...jsonSchema } = rawJsonSchema;

  const responseFormat = {
    type: "json_schema" as const,
    json_schema: {
      name: schemaName,
      strict: true,
      schema: jsonSchema,
    },
  };

  // --- First attempt ---
  const firstResponse = await client.chat.completions.create({
    model,
    temperature,
    max_tokens: maxTokens,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    response_format: responseFormat,
  });

  const firstContent = firstResponse.choices[0]?.message?.content;
  if (!firstContent) {
    throw new Error("LLM returned an empty response.");
  }

  const firstParsed = parseJsonSafe(firstContent);
  const firstResult = schema.safeParse(firstParsed);

  if (firstResult.success) {
    return firstResult.data;
  }

  // --- Retry with validation errors ---
  const retryMessage = formatZodErrors(firstResult.error as z.ZodError);

  const retryResponse = await client.chat.completions.create({
    model,
    temperature,
    max_tokens: maxTokens,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
      { role: "assistant", content: firstContent },
      {
        role: "user",
        content: retryMessage,
      },
    ],
    response_format: responseFormat,
  });

  const retryContent = retryResponse.choices[0]?.message?.content;
  if (!retryContent) {
    throw new Error("LLM returned an empty response on retry.");
  }

  const retryParsed = parseJsonSafe(retryContent);
  const retryResult = schema.safeParse(retryParsed);

  if (retryResult.success) {
    return retryResult.data;
  }

  // Both attempts failed
  const finalErrors = formatZodErrors(retryResult.error as z.ZodError);
  throw new Error(
    `LLM_VALIDATION_FAILED: Output failed schema validation after retry.\n${finalErrors}`
  );
}
