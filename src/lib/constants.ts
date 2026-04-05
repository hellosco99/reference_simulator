import type { SimulationStage } from '@/types/simulation';

// ---------------------------------------------------------------------------
// Stage time limits (seconds)
// ---------------------------------------------------------------------------
export const STAGE_CONFIG: Record<
  SimulationStage,
  {
    recommendedSeconds: number;
    absoluteMaxSeconds: number;
    warningSeconds: number;
    dangerSeconds: number;
    label: string;
  }
> = {
  1: {
    recommendedSeconds: 180,
    absoluteMaxSeconds: 240,
    warningSeconds: 180,
    dangerSeconds: 210,
    label: '브레인스토밍',
  },
  2: {
    recommendedSeconds: 240,
    absoluteMaxSeconds: 300,
    warningSeconds: 240,
    dangerSeconds: 270,
    label: '우선순위 토론',
  },
  3: {
    recommendedSeconds: 180,
    absoluteMaxSeconds: 240,
    warningSeconds: 180,
    dangerSeconds: 210,
    label: '액션 아이템',
  },
};

// ---------------------------------------------------------------------------
// AI / Chat
// ---------------------------------------------------------------------------
export const SILENCE_TIMEOUT_MS = 30_000; // 30 seconds
export const AI_MODEL = 'claude-sonnet-4-20250514';
export const AI_MAX_TOKENS_CHAT = 2048;
export const AI_MAX_TOKENS_REPORT = 4096;
export const AI_TIMEOUT_MS = 30_000;
export const AI_MAX_RETRIES = 2;
export const AI_RETRY_BASE_MS = 2_000;

// ---------------------------------------------------------------------------
// Rate Limiting
// ---------------------------------------------------------------------------
export const RATE_LIMIT_WINDOW_MS = 60_000; // 1 minute
export const RATE_LIMITS = {
  'POST /api/simulations': 10,
  'POST /api/simulations/[id]/chat': 30,
  'GET /api': 60,
} as const;

// ---------------------------------------------------------------------------
// Pagination
// ---------------------------------------------------------------------------
export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 50;
