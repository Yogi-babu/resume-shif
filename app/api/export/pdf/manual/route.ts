import { NextResponse } from 'next/server';
import { getMockTailoringRun } from '@/lib/mock-data';
import { setServerRun } from '@/lib/server-run-store';
import { bindTailoredResumeTemplate, bindComparisonTemplate } from '@/lib/html-template-binder';
import { generateExportPdfs } from '@/services/pdf-generator';
import { readFileSync } from 'fs';
import { join } from 'path';

export async function POST() {
  try {
    // Create a deterministic mock run and register it on the server store
    const fixture = getMockTailoringRun();
    const runId = crypto.randomUUID();

    const run = {
      ...fixture,
      id: runId,
      createdAt: new Date().toISOString(),
      status: 'tailored',
    };

    setServerRun(run as any);

    // Load templates
    const templatesDir = join(process.cwd(), 'templates');
    const tailoredTemplate = readFileSync(join(templatesDir, 'tailored-resume.html'), 'utf-8');
    const comparisonTemplate = readFileSync(join(templatesDir, 'comparison-pdf.html'), 'utf-8');

    // Bind and render
    const tailoredHtml = bindTailoredResumeTemplate(tailoredTemplate, run.resume, run.tailoredResume as any);
    const comparisonHtml = bindComparisonTemplate(comparisonTemplate, run as any);

    const pdfs = await generateExportPdfs(tailoredHtml, comparisonHtml);

    return NextResponse.json({
      runId,
      tailoredPdf: pdfs.tailored.toString('base64'),
      comparisonPdf: pdfs.comparison.toString('base64'),
    });
  } catch (error) {
    console.error('Manual export failed:', error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
