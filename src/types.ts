export interface Startup {
  name: string;
  industry: string;
  description: string;
  traction: string;
  pptContent?: string;
  speechTranscript?: string;
}

export interface Message {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}

export interface VCPersonality {
  id: string;
  name: string;
  title: string;
  focus: string[];
  systemPrompt: string;
  openingPrompt: string;
  scoringAngle: string;
}

export interface DimensionScore {
  id: "clarity" | "market" | "traction" | "moat" | "team" | "narrative" | "ppt_quality" | "pitch";
  name: string;
  score: number;
  weight: number;
  feedback: string;
}

export interface EvaluationReport {
  overallScore: number;
  overallVerdict: "优秀" | "强" | "有潜力" | "需要努力" | "尚未准备好";
  dimensions: DimensionScore[];
  strengths: string[];
  weaknesses: string[];
  pptFeedback?: string;
  pitchFeedback?: string;
  summary: string;
  recommendation: string;
}

