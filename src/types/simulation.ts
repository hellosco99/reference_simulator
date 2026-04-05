export type SimulationStatus = 'pending' | 'active' | 'completed';
export type SimulationStage = 1 | 2 | 3;

export interface Simulation {
  id: string;
  dashboardId: string;
  candidateToken: string;
  reportToken: string;
  candidateName: string;
  position: string;
  memo: string | null;
  scenarioId: string;
  status: SimulationStatus;
  currentStage: SimulationStage | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
}

export interface SimulationListItem extends Simulation {
  scenarioTitle: string;
  duration: number | null; // seconds
  messageCount: number;
}

export interface SimulationDetail extends Simulation {
  scenario: import('./scenario').Scenario;
  personas: import('./scenario').Persona[];
}

export interface CreateSimulationRequest {
  candidateName: string;
  position: string;
  memo?: string;
  scenarioId: string;
  dashboardId: string;
}

export interface CreateSimulationResponse {
  id: string;
  candidateToken: string;
  reportToken: string;
  candidateUrl: string;
  reportUrl: string;
  status: SimulationStatus;
  createdAt: string;
}
