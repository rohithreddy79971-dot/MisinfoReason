export interface EvidenceDoc {
  title: string;
  snippet: string;
  source: "Wikipedia" | "Wikidata";
  url?: string;
}

export interface MCDropoutPass {
  passIndex: number;
  probability: number; // probability of claim being TRUE
  verdict: "True" | "False";
}

export interface AnalysisResult {
  claim: string;
  evidence: EvidenceDoc[];
  reasoningSteps: string[];
  verdict: "True" | "False" | "Needs Human Review";
  meanProbability: number; // Overall probability of being True
  variance: number; // Measure of uncertainty
  mcPasses: MCDropoutPass[];
  finalConfidence: number; // 0 to 100
  calibrationDecision: string; // Explains whether it's safe or flagged
}

export interface DatasetMetrics {
  name: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  humanReviewRate: number; // Percentage flagged for review
  accuracyPostReview: number; // Accuracy on non-flagged elements
  totalSamples: number;
  calibrationPoints: {
    bin: string;
    expected: number;
    actual: number;
  }[];
  modelComparisons: {
    model: string;
    accuracy: number;
    ece: string; // Expected Calibration Error
    flagRate: number; // Flagged as uncertain
  }[];
}
