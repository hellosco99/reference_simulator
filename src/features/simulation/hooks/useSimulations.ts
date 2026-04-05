'use client';

import { useState, useEffect, useCallback } from 'react';
import type { SimulationListItem } from '@/types/simulation';
import { fetchSimulations } from '../api';

interface UseSimulationsOptions {
  dashboardId: string;
  initialPage?: number;
  limit?: number;
}

interface UseSimulationsReturn {
  simulations: SimulationListItem[];
  total: number;
  page: number;
  isLoading: boolean;
  error: string | null;
  search: string;
  statusFilter: string;
  setSearch: (value: string) => void;
  setStatusFilter: (value: string) => void;
  setPage: (page: number) => void;
  refetch: () => void;
}

export function useSimulations({
  dashboardId,
  initialPage = 1,
  limit = 10,
}: UseSimulationsOptions): UseSimulationsReturn {
  const [simulations, setSimulations] = useState<SimulationListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(initialPage);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const loadSimulations = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchSimulations({
        dashboardId,
        page,
        limit,
        search: search || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
      });
      setSimulations(data.simulations);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다');
    } finally {
      setIsLoading(false);
    }
  }, [dashboardId, page, limit, search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(loadSimulations, search ? 300 : 0);
    return () => clearTimeout(timer);
  }, [loadSimulations, search]);

  return {
    simulations,
    total,
    page,
    isLoading,
    error,
    search,
    statusFilter,
    setSearch,
    setStatusFilter: (value: string) => {
      setStatusFilter(value);
      setPage(1);
    },
    setPage,
    refetch: loadSimulations,
  };
}
