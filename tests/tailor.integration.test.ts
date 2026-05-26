import { describe, it, expect } from 'vitest';
import { mockAnalyze, mockTailor } from '@/lib/mock-orchestrator';
import { getServerRun } from '@/lib/server-run-store';

describe('tailor integration (mock)', () => {
  it('runs tailor and returns guardrail warnings when applicable', async () => {
    // Use the mock analyze to create a run
    const analyzeResult = await mockAnalyze('resume text', 'jd text');
    const runId = analyzeResult.runId;

    // Now call the mockTailor which simulates tailoring and stores the run
    const tailorResult = await mockTailor(runId);

    // The mock tailor returns warnings array in Phase 1; after Phase 4 guardrails,
    // the real tailor pipeline will append guardrail warnings. Ensure warnings exist.
    expect(Array.isArray(tailorResult.warnings)).toBe(true);

    const run = getServerRun(runId);
    expect(run).toBeDefined();
    // If guardrails applied, the stored run should have status 'tailored'
    expect(run?.status).toBe('tailored');
  });
});
