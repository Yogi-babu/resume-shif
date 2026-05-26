/**
 * PDF generation service.
 * Renders HTML to PDF buffer using Playwright.
 */

import 'server-only';

import { chromium } from 'playwright';
import { PDF_CONFIG, PLAYWRIGHT_LAUNCH_OPTIONS, getPlaywrightPath } from '@/lib/pdf';

/**
 * Render HTML to PDF buffer.
 * Handles Playwright browser lifecycle and page rendering.
 */
export async function htmlToPdf(html: string): Promise<Buffer> {
  let browser;
  try {
    // Launch Playwright browser
    const launchOptions = {
      ...PLAYWRIGHT_LAUNCH_OPTIONS,
      executablePath: getPlaywrightPath(),
      args: Array.from(PLAYWRIGHT_LAUNCH_OPTIONS.args),
    };

    browser = await chromium.launch(launchOptions);

    // Create a new page
    const page = await browser.newPage();

    // Set page content
    await page.setContent(html, {
      waitUntil: 'networkidle',
    });

    // Generate PDF
    const pdfBuffer = await page.pdf({
      format: PDF_CONFIG.format,
      margin: PDF_CONFIG.margin,
      printBackground: PDF_CONFIG.printBackground,
      preferCSSPageSize: PDF_CONFIG.preferCSSPageSize,
      scale: PDF_CONFIG.scale,
    });

    await page.close();
    return pdfBuffer;
  } catch (error) {
    throw new Error(
      `PDF generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
    );
  } finally {
    // Always close browser
    if (browser) {
      await browser.close();
    }
  }
}

/**
 * Generate both tailored resume and comparison PDFs.
 */
export async function generateExportPdfs(
  tailoredHtml: string,
  comparisonHtml: string,
): Promise<{
  tailored: Buffer;
  comparison: Buffer;
}> {
  const [tailored, comparison] = await Promise.all([
    htmlToPdf(tailoredHtml),
    htmlToPdf(comparisonHtml),
  ]);

  return { tailored, comparison };
}

/**
 * Health check for Playwright availability.
 * Useful for detecting deployment issues early.
 */
export async function checkPlaywrightHealth(): Promise<boolean> {
  let browser;
  try {
    const launchOptions = {
      ...PLAYWRIGHT_LAUNCH_OPTIONS,
      executablePath: getPlaywrightPath(),
      args: Array.from(PLAYWRIGHT_LAUNCH_OPTIONS.args),
    };

    browser = await chromium.launch(launchOptions);
    const page = await browser.newPage();

    await page.setContent('<html><body>test</body></html>');
    const pdf = await page.pdf({ format: 'Letter' });

    await page.close();
    return pdf.length > 0;
  } catch (error) {
    console.error('Playwright health check failed:', error);
    return false;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}
