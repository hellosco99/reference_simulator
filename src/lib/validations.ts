import { z } from 'zod';

// ---------------------------------------------------------------------------
// Simulation
// ---------------------------------------------------------------------------
export const CreateSimulationSchema = z.object({
  candidateName: z.string().min(1, '후보자 이름을 입력해주세요').max(100, '이름은 100자 이내로 입력해주세요'),
  position: z.string().min(1, '지원 포지션을 입력해주세요').max(200, '포지션은 200자 이내로 입력해주세요'),
  memo: z.string().max(500, '메모는 500자 이내로 입력해주세요').optional(),
  scenarioId: z.string().min(1, '시나리오를 선택해주세요'),
  dashboardId: z.string().uuid('유효하지 않은 대시보드입니다'),
});

export const UpdateSimulationSchema = z.object({
  status: z.enum(['active', 'completed']).optional(),
  currentStage: z.number().int().min(1).max(3).optional(),
});

export const SimulationListQuerySchema = z.object({
  dashboardId: z.string().uuid('유효하지 않은 대시보드입니다'),
  status: z.enum(['pending', 'active', 'completed']).optional(),
  search: z.string().max(200).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

// ---------------------------------------------------------------------------
// Chat
// ---------------------------------------------------------------------------
export const SendMessageSchema = z.object({
  message: z.string().max(2000, '메시지는 2000자 이내로 입력해주세요'),
  stage: z.number().int().min(1).max(3),
  isAutoPrompt: z.boolean(),
});

// ---------------------------------------------------------------------------
// Feedback
// ---------------------------------------------------------------------------
export const FeedbackSchema = z.object({
  simulationId: z.string().uuid('유효하지 않은 시뮬레이션입니다'),
  emotion: z.enum(['good', 'neutral', 'bad']).optional(),
  comment: z.string().max(500, '의견은 500자 이내로 입력해주세요').optional(),
});

// ---------------------------------------------------------------------------
// Type exports
// ---------------------------------------------------------------------------
export type CreateSimulationInput = z.infer<typeof CreateSimulationSchema>;
export type UpdateSimulationInput = z.infer<typeof UpdateSimulationSchema>;
export type SimulationListQuery = z.infer<typeof SimulationListQuerySchema>;
export type SendMessageInput = z.infer<typeof SendMessageSchema>;
export type FeedbackInput = z.infer<typeof FeedbackSchema>;
