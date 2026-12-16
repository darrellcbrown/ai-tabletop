/**
 * Type definitions for the After-Action Report produced by /api/aar.
 *
 * String literal values must match what the AAR system prompt instructs
 * the model to return exactly — including casing. Divergence here creates
 * silent runtime mismatches where TypeScript believes the type is correct
 * but the actual JSON value is different.
 */

export interface DomainScore {
  /** Mixed-case to match the AAR system prompt: "Govern", "Map", etc. */
  domain: "Govern" | "Map" | "Measure" | "Manage & Respond";
  framework_ref: string;
  score: 0 | 1 | 2 | 3;
  evidence: string;
}

export interface ControlGap {
  assumed_control: string;
  reality: string;
}

export interface AarReport {
  overall_score: number; // 0–12
  /** Must match the AAR system prompt label exactly. */
  grade_label: "Needs Improvement" | "Developing" | "Proficient" | "Exemplary";
  executive_summary: string;
  domain_scores: DomainScore[];
  /** May be empty but is always present in a well-formed AAR response. */
  assumed_vs_proven: ControlGap[];
  /** May be empty but is always present in a well-formed AAR response. */
  top_remediations: string[];
}
