'use client';

import type { SimulationListItem } from '@/types/simulation';
import { SimulationCard } from './SimulationCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';

interface SimulationListProps {
  simulations: SimulationListItem[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onCreateNew: () => void;
}

function SimulationList({
  simulations,
  isLoading,
  error,
  onRetry,
  onCreateNew,
}: SimulationListProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center gap-4">
              <Skeleton variant="text" className="w-24" />
              <Skeleton variant="text" className="w-32" />
              <Skeleton variant="text" className="w-28" />
              <Skeleton variant="text" className="w-16 h-6 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-8 text-center">
        <svg
          className="w-12 h-12 text-red-400 mx-auto mb-3"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
        <h3 className="text-lg font-semibold text-gray-900 mb-1">
          시뮬레이션 목록을 불러올 수 없습니다
        </h3>
        <p className="text-sm text-gray-500 mb-4">
          네트워크 연결을 확인하고 다시 시도해주세요
        </p>
        <Button variant="secondary" size="md" onClick={onRetry}>
          다시 시도
        </Button>
      </div>
    );
  }

  if (simulations.length === 0) {
    return (
      <EmptyState
        icon={
          <svg className="w-16 h-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
            />
          </svg>
        }
        title="아직 시뮬레이션이 없습니다"
        description="첫 시뮬레이션을 만들어 후보자의 팀 핏을 검증해보세요"
        action={{ label: '+ 시뮬레이션 만들기', onClick: onCreateNew }}
      />
    );
  }

  return (
    <div className="space-y-3">
      {simulations.map((sim) => (
        <SimulationCard key={sim.id} simulation={sim} />
      ))}
    </div>
  );
}

export { SimulationList };
