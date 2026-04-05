import type { CreateSimulationRequest, CreateSimulationResponse, SimulationListItem } from '@/types/simulation';
import type { Scenario } from '@/types/scenario';

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || '';

export async function fetchSimulations(params: {
  dashboardId: string;
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}): Promise<{ simulations: SimulationListItem[]; total: number; page: number; limit: number }> {
  const query = new URLSearchParams();
  query.set('dashboardId', params.dashboardId);
  if (params.page) query.set('page', String(params.page));
  if (params.limit) query.set('limit', String(params.limit));
  if (params.search) query.set('search', params.search);
  if (params.status && params.status !== 'all') query.set('status', params.status);

  const res = await fetch(`${BASE_URL}/api/simulations?${query.toString()}`);
  if (!res.ok) throw new Error('시뮬레이션 목록을 불러올 수 없습니다');
  return res.json();
}

export async function createSimulation(
  data: CreateSimulationRequest,
): Promise<CreateSimulationResponse> {
  const res = await fetch(`${BASE_URL}/api/simulations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || '시뮬레이션 생성에 실패했습니다');
  }
  return res.json();
}

export async function fetchScenarios(): Promise<{ scenarios: Scenario[] }> {
  const res = await fetch(`${BASE_URL}/api/scenarios`);
  if (!res.ok) throw new Error('시나리오 목록을 불러올 수 없습니다');
  return res.json();
}
