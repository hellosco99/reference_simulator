import type { SimulationStage } from './simulation';

export type SenderType = 'candidate' | 'ai' | 'system';
export type PersonaId = 'leader' | 'senior' | 'junior';

export interface ChatMessage {
  id: string;
  simulationId: string;
  senderType: SenderType;
  senderId: PersonaId | null;
  senderName: string | null;
  content: string;
  stage: SimulationStage;
  createdAt: string;
}

export interface SendMessageRequest {
  message: string;
  stage: SimulationStage;
  isAutoPrompt: boolean;
}

/** SSE event types streamed from POST /api/simulations/[id]/chat */
export type ChatEvent =
  | { type: 'typing'; personaId: PersonaId; name: string }
  | { type: 'message'; personaId: PersonaId; name: string; content: string; timestamp: string }
  | { type: 'stage_transition'; fromStage: SimulationStage; toStage: SimulationStage; triggeredBy: PersonaId; reason: 'natural' | 'time_based' }
  | { type: 'system'; content: string }
  | { type: 'simulation_end' }
  | { type: 'done' }
  | { type: 'error'; message: string };
