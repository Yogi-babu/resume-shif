import { NextResponse } from 'next/server';
import { readFileSync } from 'fs';
import { join } from 'path';
import type { ExportRequest } from '@/lib/api-types';
import { getServerRun } from '@/lib/server-run-store';
import { bindTailoredResumeTemplate, bindComparisonTemplate } from '@/lib/html-template-binder';
import { generateExportPdfs } from '@/services/pdf-generator';

/**
 * POST /api/export/pdf
 * 
 * Generate tailored resume and comparison PDFs.
 * Accepts runId and returns both PDFs in a JSON response with base64 encoding.
 * 
 * Request body:
 * {
 *   "runId": "uuid-string"
 * }
 * 
 * Response (200):
 * {
 *   "tailoredPdf": "base64-string",
 *   "comparisonPdf": "base64-string",
 *   "runId": "uuid-string"
 * }
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ExportRequest;

    if (!body.runId) {
      return NextResponse.json(
        { error: 'runId is required', code: 'VALIDATION_ERROR' },
        { status: 400 },
      );
    }

    // Retrieve the run
    const run = getServerRun(body.runId);
    if (!run) {
      return NextResponse.json(
        { error: `Run ${body.runId} not found`, code: 'RUN_NOT_FOUND' },
        { status: 404 },
      );
    }

    // Validate run is tailored
    if (run.status !== 'tailored' || run.tailoredResume.tailoredExperience.length === 0) {
      return NextResponse.json(
        {
          error: 'Run must be tailored before export',
          code: 'INVALID_RUN_STATUS',
        },
        { status: 400 },
      );
    }

    // Load HTML templates
    const templatesDir = join(process.cwd(), 'templates');
    const tailoredTemplate = readFileSync(
      join(templatesDir, 'tailored-resume.html'),
      'utf-8',
    );
    const comparisonTemplate = readFileSync(
      join(templatesDir, 'comparison-pdf.html'),
      'utf-8',
    );

    // Bind data to templates
    const tailoredHtml = bindTailoredResumeTemplate(
      tailoredTemplate,
      run.resume,
      run.tailoredResume,
    );

    const comparisonHtml = bindComparisonTemplate(comparisonTemplate, run);

    // Generate PDFs
    const pdfs = await generateExportPdfs(tailoredHtml, comparisonHtml);

    // Convert to base64 for JSON response
    const tailoredB64 = pdfs.tailored.toString('base64');
    const comparisonB64 = pdfs.comparison.toString('base64');

    return NextResponse.json({
      tailoredPdf: tailoredB64,
      comparisonPdf: comparisonB64,
      runId: body.runId,
      generated: new Date().toISOString(),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'PDF export failed';

    if (message.includes('ENOENT') || message.includes('not found')) {
      return NextResponse.json(
        {
          error: 'Template files not found. Ensure templates/ directory exists.',
          code: 'TEMPLATE_NOT_FOUND',
        },
        { status: 500 },
      );
    }

    if (message.includes('Playwright')) {
      return NextResponse.json(
        {
          error: 'PDF rendering engine unavailable. Playwright may not be installed.',
          code: 'PLAYWRIGHT_ERROR',
        },
        { status: 503 },
      );
    }

    console.error('Export PDF error:', error);

    return NextResponse.json(
      { error: message, code: 'EXPORT_PDF_FAILED' },
      { status: 500 },
    );
  }
}
