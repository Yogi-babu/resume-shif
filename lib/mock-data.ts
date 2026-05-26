import mockRunJson from "@/tests/fixtures/mock-tailoring-run.json";
import { TailoringRunSchema, type TailoringRun } from "@/lib/schemas";

/** Validated fixture used for all Phase 1 mock API responses. */
export function getMockTailoringRun(): TailoringRun {
  return TailoringRunSchema.parse(mockRunJson);
}
