import { describe, it, expect } from "vitest";
import { formatZodErrors, parseJsonSafe } from "@/lib/schema-validator";
import { z } from "zod";

describe("parseJsonSafe", () => {
  it("parses valid JSON", () => {
    const result = parseJsonSafe('{"a": 1}');
    expect(result).toEqual({ a: 1 });
  });

  it("strips markdown code fences", () => {
    const raw = '```json\n{"a": 1}\n```';
    const result = parseJsonSafe(raw);
    expect(result).toEqual({ a: 1 });
  });

  it("strips plain code fences (no language tag)", () => {
    const raw = '```\n{"a": 1}\n```';
    const result = parseJsonSafe(raw);
    expect(result).toEqual({ a: 1 });
  });

  it("handles leading/trailing whitespace", () => {
    const result = parseJsonSafe('  \n {"a": 1} \n ');
    expect(result).toEqual({ a: 1 });
  });

  it("throws on invalid JSON with a helpful message", () => {
    expect(() => parseJsonSafe("not json")).toThrowError(
      /not valid JSON/,
    );
  });

  it("throws on empty string", () => {
    expect(() => parseJsonSafe("")).toThrowError(/not valid JSON/);
  });
});

describe("formatZodErrors", () => {
  it("formats a single field error", () => {
    const schema = z.object({ name: z.string(), age: z.number() });
    const result = schema.safeParse({ name: 123, age: "not a number" });
    expect(result.success).toBe(false);
    if (!result.success) {
      const formatted = formatZodErrors(result.error);
      expect(formatted).toContain("name:");
      expect(formatted).toContain("Fix every issue");
    }
  });

  it("formats nested path errors", () => {
    const schema = z.object({
      contact: z.object({ email: z.string().email() }),
    });
    const result = schema.safeParse({ contact: { email: "bad" } });
    expect(result.success).toBe(false);
    if (!result.success) {
      const formatted = formatZodErrors(result.error);
      expect(formatted).toContain("contact.email");
    }
  });
});
