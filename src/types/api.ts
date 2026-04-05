export interface ApiError {
  error: string;
  message: string;
  details?: unknown;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export type EmotionType = 'good' | 'neutral' | 'bad';

export interface FeedbackRequest {
  simulationId: string;
  emotion?: EmotionType;
  comment?: string;
}
