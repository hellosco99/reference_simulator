'use client';

import { useState } from 'react';
import type { CreateSimulationRequest, CreateSimulationResponse } from '@/types/simulation';
import { createSimulation } from '../api';

interface UseCreateSimulationReturn {
  create: (data: CreateSimulationRequest) => Promise<CreateSimulationResponse>;
  isLoading: boolean;
  error: string | null;
}

export function useCreateSimulation(): UseCreateSimulationReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function create(data: CreateSimulationRequest): Promise<CreateSimulationResponse> {
    setIsLoading(true);
    setError(null);
    try {
      const result = await createSimulation(data);
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : '시뮬레이션 생성에 실패했습니다';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }

  return { create, isLoading, error };
}
