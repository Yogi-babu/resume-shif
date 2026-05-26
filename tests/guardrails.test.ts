import { describe, it, expect } from 'vitest';
import { runGuardrails } from '@/lib/guardrails';
import type { ResumeProfile, JobDescriptionProfile, GapAnalysis, TailoredResume } from '@/lib/schemas';

const sampleResume: ResumeProfile = {
  contact: { name: 'Jane Doe' },
  summary: 'Experienced engineer',
  skills: ['javascript', 'react'],
  experience: [
    {
      company: 'Acme Corp',
      title: 'Software Engineer',
      bullets: ['Built widgets', 'Improved performance'],
    },
  ],
  projects: [],
  education: [],
  certifications: [],
};

const sampleJD: JobDescriptionProfile = {
  jobTitle: 'Frontend Engineer',
  company: 'Acme Corp',
  requiredSkills: ['react'],
  preferredSkills: [],
  responsibilities: [],
  qualifications: [],
  tools: [],
  keywords: [],
  seniorityLevel: 'mid',
  domainSignals: [],
};

const sampleGaps: GapAnalysis = { gaps: [] };

describe('runGuardrails', () => {
  it('flags new employer and title', () => {
    const tailored: TailoredResume = {
      tailoredSummary: '',
      tailoredSkills: [],
      tailoredExperience: [
        {
          company: 'NewCo',
          title: 'Principal Engineer',
          bullets: [
            {
              original: 'Worked on X',
              tailored: 'Led initiative X',
              changeReason: 'Highlight leadership',
              keywordsAddressed: ['leadership'],
              confidence: 'high',
            },
          ],
        },
      ],
    };

    const result = runGuardrails(tailored, sampleResume, sampleJD, sampleGaps);
    expect(result.warnings.length).toBeGreaterThanOrEqual(1);
    expect(result.modifiedTailored.tailoredExperience[0].bullets[0].riskFlag).toBeDefined();
  });

  it('flags numeric metrics added', () => {
    const tailored: TailoredResume = {
      tailoredSummary: '',
      tailoredSkills: [],
      tailoredExperience: [
        {
          company: 'Acme Corp',
          title: 'Software Engineer',
          bullets: [
            {
              original: 'Worked on X',
              tailored: 'Increased conversion by 12%',
              changeReason: 'Add metric',
              keywordsAddressed: [],
              confidence: 'high',
            },
          ],
        },
      ],
    };

    const result = runGuardrails(tailored, sampleResume, sampleJD, sampleGaps);
    expect(result.warnings.some((w) => w.includes('numeric'))).toBe(true);
    expect(result.modifiedTailored.tailoredExperience[0].bullets[0].riskFlag).toContain('added_numbers');
  });
});
