/**
 * Shared PDF configuration for Playwright rendering.
 * Handles page sizing, margins, and launch options for PDF export.
 */

export const PDF_CONFIG = {
  // Page format: letter size (8.5" x 11")
  format: 'Letter' as const,
  
  // Margins (in inches)
  margin: {
    top: '0.5in',
    right: '0.5in',
    bottom: '0.5in',
    left: '0.5in',
  },

  // Print to PDF specific settings
  printBackground: true, // Include background colors and images
  preferCSSPageSize: true, // Respect CSS @page rules
  scale: 1,
};

/**
 * Playwright launch options for serverless environments.
 * Includes fallbacks for common deployment platforms.
 */
export const PLAYWRIGHT_LAUNCH_OPTIONS = {
  headless: true,
  
  // Chrome launch arguments for serverless
  args: [
    '--no-sandbox',
    '--disable-setuid-sandbox',
    '--disable-dev-shm-usage',
    '--single-process', // For memory-constrained environments
  ],
} as const;

/**
 * Get playwright executable path based on environment.
 * Handles different OS and deployment platforms.
 */
export function getPlaywrightPath(): string | undefined {
  const platform = process.platform;
  const env = process.env.NODE_ENV;

  // For Vercel and other serverless platforms
  if (process.env.VERCEL) {
    return '/chromium-pack/chromium';
  }

  // For local development - let playwright handle it
  if (env === 'development') {
    return undefined;
  }

  // For production - use system chromium
  if (platform === 'linux') {
    return '/usr/bin/chromium-browser';
  }

  return undefined;
}

/**
 * Validation helper for PDF generation request.
 */
export function validatePdfRequest(runId?: string, payload?: unknown): string | null {
  if (!runId && !payload) {
    return 'Either runId or full payload required';
  }

  if (runId && typeof runId !== 'string') {
    return 'Invalid runId format';
  }

  return null;
}
