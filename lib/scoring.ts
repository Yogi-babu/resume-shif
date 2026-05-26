/**
 * Deterministic scoring helpers used by the match engine to seed LLM prompts
 * and cross-check results.
 *
 * All functions are pure and have no LLM dependency.
 */

// ---------------------------------------------------------------------------
// Tokenisation
// ---------------------------------------------------------------------------

/** Normalise text to lowercase tokens, stripping punctuation. */
export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s+#.-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/** Normalise a single skill/keyword for comparison. */
export function normalizeSkill(skill: string): string {
  return skill.trim().toLowerCase().replace(/\s+/g, " ");
}

// ---------------------------------------------------------------------------
// Synonym / alias mapping (extensible)
// ---------------------------------------------------------------------------

const SYNONYM_MAP: Record<string, string[]> = {
  kubernetes: ["k8s", "kube"],
  javascript: ["js"],
  typescript: ["ts"],
  "react.js": ["reactjs", "react"],
  "node.js": ["nodejs", "node"],
  "next.js": ["nextjs", "next"],
  "vue.js": ["vuejs", "vue"],
  python: ["py"],
  postgresql: ["postgres", "psql"],
  mongodb: ["mongo"],
  "amazon web services": ["aws"],
  "google cloud platform": ["gcp"],
  "microsoft azure": ["azure"],
  "ci/cd": ["cicd", "ci cd", "continuous integration"],
  "machine learning": ["ml"],
  "artificial intelligence": ["ai"],
  "natural language processing": ["nlp"],
  graphql: ["gql"],
  elasticsearch: ["elastic"],
  docker: ["containerization"],
  terraform: ["tf"],
  "rest api": ["restful", "rest"],
};

/** Expand a skill into all its known aliases (including itself). */
function expandAliases(skill: string): string[] {
  const norm = normalizeSkill(skill);
  const aliases = new Set<string>([norm]);

  for (const [canonical, syns] of Object.entries(SYNONYM_MAP)) {
    const all = [canonical, ...syns].map(normalizeSkill);
    if (all.includes(norm)) {
      for (const a of all) aliases.add(a);
    }
  }

  return [...aliases];
}

// ---------------------------------------------------------------------------
// Set-based skill coverage
// ---------------------------------------------------------------------------

export interface SkillCoverageResult {
  /** Ratio 0–1 of required skills found in resume. */
  coverageRatio: number;
  /** Skills from the JD that were matched. */
  matched: string[];
  /** Skills from the JD that were NOT matched. */
  missing: string[];
}

/**
 * Calculate how many of `required` skills appear somewhere in the resume
 * corpus (skills array + bullet text). Uses fuzzy alias matching.
 */
export function skillCoverage(
  requiredSkills: string[],
  resumeSkills: string[],
  resumeBulletCorpus: string,
): SkillCoverageResult {
  const corpusTokens = new Set(tokenize(resumeBulletCorpus));
  const resumeSkillSet = new Set(resumeSkills.map(normalizeSkill));

  const matched: string[] = [];
  const missing: string[] = [];

  for (const skill of requiredSkills) {
    const aliases = expandAliases(skill);
    const found = aliases.some(
      (a) =>
        resumeSkillSet.has(a) ||
        corpusTokens.has(a) ||
        // Multi-word alias: check if all tokens appear in corpus
        (a.includes(" ") && tokenize(a).every((t) => corpusTokens.has(t)))
    );
    if (found) {
      matched.push(skill);
    } else {
      missing.push(skill);
    }
  }

  return {
    coverageRatio:
      requiredSkills.length > 0 ? matched.length / requiredSkills.length : 1,
    matched,
    missing,
  };
}

// ---------------------------------------------------------------------------
// Keyword density
// ---------------------------------------------------------------------------

/**
 * Count how many of the JD `keywords` appear in the given text.
 * Returns a ratio 0–1.
 */
export function keywordOverlap(
  keywords: string[],
  text: string,
): { ratio: number; found: string[]; missing: string[] } {
  const textLower = text.toLowerCase();
  const found: string[] = [];
  const missing: string[] = [];

  for (const kw of keywords) {
    if (textLower.includes(kw.toLowerCase())) {
      found.push(kw);
    } else {
      missing.push(kw);
    }
  }

  return {
    ratio: keywords.length > 0 ? found.length / keywords.length : 1,
    found,
    missing,
  };
}

// ---------------------------------------------------------------------------
// Bullet corpus builder
// ---------------------------------------------------------------------------

/**
 * Build a single text corpus from all experience + project bullets.
 */
export function buildBulletCorpus(
  experience: { bullets: string[] }[],
  projects?: { bullets: string[] }[],
): string {
  const allBullets: string[] = [];
  for (const entry of experience) {
    allBullets.push(...entry.bullets);
  }
  if (projects) {
    for (const entry of projects) {
      allBullets.push(...entry.bullets);
    }
  }
  return allBullets.join(" ");
}

/**
 * Convert a coverage ratio (0–1) to a 0–100 score.
 */
export function ratioToScore(ratio: number): number {
  return Math.round(Math.min(1, Math.max(0, ratio)) * 100);
}
