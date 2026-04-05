import type { PersonaId } from './chat';

export interface Scenario {
  id: string;
  title: string;
  description: string;
  difficulty: number;
  estimatedMinutes: number;
}

export interface ScenarioWithPrompt extends Scenario {
  systemPrompt: string;
  conflictPoints: ConflictPoint[];
}

export interface ConflictPoint {
  topic: string;
  leaderPosition: string;
  seniorPosition: string;
  juniorPosition: string;
}

export interface Persona {
  id: PersonaId;
  name: string;
  role: string;
  description: string;
  color: string;
}
