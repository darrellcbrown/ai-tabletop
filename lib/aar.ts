export interface DomainScore {
  domain: "GOVERN" | "MAP" | "MEASURE" | "MANAGE & RESPOND";
  framework_ref: string;
  score: 0 | 1 | 2 | 3;
  evidence: string;
}

export interface ControlGap {
  assumed_control: string;
  reality: string;
}

export interface AarReport {
  overall_score: number; // Out of 12
  grade_label: "Needs Work" | "Developing" | "Proficient" | "Exemplary";
  executive_summary: string;
  domain_scores: DomainScore[];
  assumed_vs_proven: ControlGap[];
  top_remediations: string[];
}