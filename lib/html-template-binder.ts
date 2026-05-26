/**
 * HTML template data binder.
 * Converts TailoringRun data to rendered HTML by replacing template variables.
 */

import type {
  TailoringRun,
  ResumeProfile,
  JobDescriptionProfile,
  GapAnalysis,
  TailoredResume,
} from '@/lib/schemas';

interface ComparableBullet {
  original: string;
  tailored: string;
  changed: boolean;
  confidence?: string;
  keywordsAddressed: string[];
  changeReason?: string;
}

interface ComparisonRole {
  title: string;
  company: string;
  bullets: ComparableBullet[];
}

/**
 * Simple template variable replacer.
 * Handles {{variable}} and {{#if condition}}...{{/if}} style templates.
 */
function replaceTemplateVariables(
  template: string,
  data: Record<string, any>,
): string {
  let result = template;

  // Handle conditional blocks: {{#if variable}}...{{/if}}
  result = result.replace(/\{\{#if\s+(\w+)\}\}(.*?)\{\{\/if\}\}/gs, (_match: string, key: string, content: string) => {
    const value = data[key];
    return value ? content : '';
  });

  // Handle loops: {{#each array}}...{{/each}}
  result = result.replace(/\{\{#each\s+(\w+)\}\}(.*?)\{\{\/each\}\}/gs, (_match: string, key: string, content: string) => {
    const arr = data[key];
    if (!Array.isArray(arr)) return '';

    return arr
      .map((item: any) => {
        let itemContent = content;
        // Replace {{this}} with the item value
        itemContent = itemContent.replace(/\{\{this\.(\w+)\}\}/g, (_m: string, prop: string) => {
          return item[prop] ?? '';
        });
        itemContent = itemContent.replace(/\{\{this\}\}/g, item);
        return itemContent;
      })
      .join('');
  });

  // Handle simple variables: {{variable}}
  result = result.replace(/\{\{(\w+)\}\}/g, (_match: string, key: string) => {
    const value = data[key];
    return value ?? '';
  });

  // Handle nested object access: {{object.property}}
  result = result.replace(/\{\{([\w.]+)\}\}/g, (_match: string, path: string) => {
    const keys = path.split('.');
    let value: any = data;
    for (const key of keys) {
      value = value?.[key];
    }
    return value ?? '';
  });

  return result;
}

/**
 * Build comparison bullets from original and tailored experience.
 */
function buildComparisonBullets(
  originalExperience: ResumeProfile['experience'],
  tailoredExperience: TailoredResume['tailoredExperience'],
): ComparisonRole[] {
  return tailoredExperience.map((tailoredRole) => {
    const originalRole = originalExperience.find(
      (r) => r.company === tailoredRole.company && r.title === tailoredRole.title,
    );

    const bullets = tailoredRole.bullets.map((tailoredBullet) => {
      const originalBullet = originalRole?.bullets.find(
        (b) => b.trim() === tailoredBullet.original.trim(),
      );

      return {
        original: originalBullet || tailoredBullet.original,
        tailored: tailoredBullet.tailored,
        changed: tailoredBullet.original.trim() !== tailoredBullet.tailored.trim(),
        confidence: tailoredBullet.confidence || 'medium',
        keywordsAddressed: tailoredBullet.keywordsAddressed,
        changeReason: tailoredBullet.changeReason || '',
      };
    });

    return {
      title: tailoredRole.title,
      company: tailoredRole.company,
      bullets,
    };
  });
}

/**
 * Format gap array for template rendering.
 */
function formatGaps(gaps: GapAnalysis['gaps']) {
  return gaps.map((gap) => ({
    name: gap.name,
    importance: gap.importance,
    jdEvidence: gap.jdEvidence,
    resumeEvidence: gap.resumeEvidence,
    suggestedAction: gap.suggestedAction,
    canSafelyAdd: gap.canSafelyAdd,
  }));
}

/**
 * Bind tailored resume data to template.
 * Used for single-page tailored resume PDF.
 */
export function bindTailoredResumeTemplate(
  template: string,
  resume: ResumeProfile,
  tailored: TailoredResume,
): string {
  const data = {
    // Contact info
    contactName: resume.contact.name || 'Your Name',
    contactEmail: resume.contact.email,
    contactPhone: resume.contact.phone,
    contactLocation: resume.contact.location,
    contactLinkedin: resume.contact.linkedin,
    contactWebsite: resume.contact.website,

    // Tailored content
    tailoredSummary: tailored.tailoredSummary,
    tailoredSkills: tailored.tailoredSkills,
    tailoredExperience: tailored.tailoredExperience,

    // Original content (fallback)
    education: resume.education,
    certifications: resume.certifications,
  };

  return replaceTemplateVariables(template, data);
}

/**
 * Bind comparison data to template.
 * Used for side-by-side comparison PDF.
 */
export function bindComparisonTemplate(
  template: string,
  run: TailoringRun,
): string {
  const isImproved = run.tailoredMatch.overallScore > run.originalMatch.overallScore;

  const comparisonBullets = buildComparisonBullets(
    run.resume.experience,
    run.tailoredResume.tailoredExperience,
  );

  const data = {
    // Header
    jobTitle: run.jobDescription.jobTitle,
    company: run.jobDescription.company,

    // Scores
    originalScore: run.originalMatch.overallScore,
    originalExplanation: run.originalMatch.explanation,
    tailoredScore: run.tailoredMatch.overallScore,
    tailoredExplanation: run.tailoredMatch.explanation,
    tailoredImproved: isImproved,

    // JD Summary
    requiredSkills: run.jobDescription.requiredSkills,
    preferredSkills: run.jobDescription.preferredSkills,
    tools: run.jobDescription.tools,
    keywords: run.jobDescription.keywords,
    seniorityLevel: run.jobDescription.seniorityLevel,
    domainSignals: run.jobDescription.domainSignals,

    // Comparison bullets
    tailoredExperience: comparisonBullets,

    // Gaps
    gaps: formatGaps(run.gapAnalysis.gaps),
    // Guardrail warnings (if any)
    guardrailWarnings: run.warnings || [],
  };

  return replaceTemplateVariables(template, data);
}

/**
 * Escape HTML special characters to prevent injection.
 */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
