'use client';

import type { Scenario } from '@/types/scenario';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { cn } from '@/lib/utils/cn';

interface ScenarioSelectorProps {
  scenarios: Scenario[];
  selectedId: string;
  onSelect: (id: string) => void;
  isLoading: boolean;
  error: string | null;
  onRetry?: () => void;
}

function DifficultyStars({ level }: { level: number }) {
  return (
    <span className="text-sm" aria-label={`난이도 ${level}점`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} className={i < level ? 'text-amber-400' : 'text-gray-300'}>
          ★
        </span>
      ))}
    </span>
  );
}

function ScenarioSelector({
  scenarios,
  selectedId,
  onSelect,
  isLoading,
  error,
  onRetry,
}: ScenarioSelectorProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4" role="radiogroup" aria-label="시나리오 선택">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} variant="card" className="h-40" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-sm text-red-500 mb-3">시나리오 목록을 불러올 수 없습니다</p>
        {onRetry && (
          <button
            onClick={onRetry}
            className="text-sm text-primary-500 hover:text-primary-600 font-medium"
          >
            다시 시도
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4" role="radiogroup" aria-label="시나리오 선택">
      {scenarios.map((scenario) => {
        const isSelected = selectedId === scenario.id;
        return (
          <div
            key={scenario.id}
            role="radio"
            aria-checked={isSelected}
            tabIndex={0}
            onClick={() => onSelect(scenario.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect(scenario.id);
              }
            }}
            className={cn(
              'relative cursor-pointer rounded-xl border-2 p-5 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500',
              isSelected
                ? 'border-primary-500 bg-primary-50'
                : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md',
            )}
          >
            {isSelected && (
              <div className="absolute top-3 right-3 w-6 h-6 bg-primary-500 rounded-full flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </div>
            )}
            <h3 className="font-semibold text-gray-900 mb-2 pr-8">{scenario.title}</h3>
            <p className="text-sm text-gray-600 mb-3 line-clamp-3">{scenario.description}</p>
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <span>소요: ~{scenario.estimatedMinutes}분</span>
              <DifficultyStars level={scenario.difficulty} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export { ScenarioSelector };
