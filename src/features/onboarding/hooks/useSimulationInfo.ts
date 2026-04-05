'use client';

import { useState, useEffect } from 'react';
import type { SimulationDetail } from '@/types/simulation';
import { fetchSimulationDetail } from '@/features/chat/api';

type OnboardingState =
  | { status: 'loading' }
  | { status: 'ready'; data: SimulationDetail }
  | { status: 'active'; data: SimulationDetail }
  | { status: 'completed'; candidateName: string }
  | { status: 'not_found' }
  | { status: 'error'; message: string };

export function useSimulationInfo(candidateToken: string) {
  const [state, setState] = useState<OnboardingState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await fetchSimulationDetail(candidateToken);
        if (cancelled) return;

        if (data.status === 'completed') {
          setState({ status: 'completed', candidateName: data.candidateName });
        } else if (data.status === 'active') {
          setState({ status: 'active', data });
        } else {
          setState({ status: 'ready', data });
        }
      } catch (err) {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : '';
        if (message.includes('NOT_FOUND') || message.includes('404')) {
          setState({ status: 'not_found' });
        } else {
          setState({ status: 'error', message: '시뮬레이션 정보를 불러올 수 없습니다' });
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [candidateToken]);

  return state;
}
