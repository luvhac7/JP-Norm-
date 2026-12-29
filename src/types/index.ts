export type TabId = "about" | "normalize" | "batch" | "url" | "history" | "library";

export interface PosChartPoint {
  name: string;
  keep: number;
  change: number;
  remove: number;
  tokens: string[];
}

export interface RadarChartPoint {
  subject: string;
  A: number;
  fullMark: number;
}

export interface TrendChartPoint {
  length: number;
  bleu: number;
  rouge: number;
  source: "session" | "library";
}
