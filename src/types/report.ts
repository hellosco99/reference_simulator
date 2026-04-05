import type { SimulationStage } from './simulation';

export type ReportStatus = 'generating' | 'completed' | 'failed';

export interface ScaleItem {
  leftLabel: string;
  rightLabel: string;
  value: number; // 0-100, 50 = neutral
}

export interface ReportCategory {
  name: string;
  score: number;
  scales: ScaleItem[];
  analysis: string;
}

export interface ReportHighlight {
  stage: SimulationStage;
  stageTitle: string;
  context: string;
  quote: string;
  analysis: string;
}

export interface Report {
  id: string;
  simulationId: string;
  candidateName: string;
  position: string;
  scenarioTitle: string;
  duration: number;
  messageCount: number;
  completedAt: string;
  overallScore: number;
  summary: string;
  strengths: string[];
  cautions: string[];
  categories: ReportCategory[];
  highlights: ReportHighlight[];
  status: ReportStatus;
  generatedAt: string | null;
}
