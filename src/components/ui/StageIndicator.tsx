import { cn } from '@/lib/utils/cn';
import type { SimulationStage } from '@/types/simulation';

interface StageIndicatorProps {
  currentStage: SimulationStage;
  totalStages?: number;
  labels?: string[];
  compact?: boolean;
}

const DEFAULT_LABELS = ['브레인스토밍', '우선순위 토론', '액션 아이템'];

function StageIndicator({
  currentStage,
  totalStages = 3,
  labels = DEFAULT_LABELS,
  compact = false,
}: StageIndicatorProps) {
  const stages = Array.from({ length: totalStages }, (_, i) => i + 1);

  return (
    <div
      className="flex items-center"
      aria-label={`${totalStages}단계 중 ${currentStage}단계`}
    >
      {stages.map((stage, index) => {
        const isCompleted = stage < currentStage;
        const isCurrent = stage === currentStage;
        const isPending = stage > currentStage;

        return (
          <div key={stage} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300',
                  isCompleted && 'bg-primary-500 text-white',
                  isCurrent && 'border-2 border-primary-500 text-primary-500 animate-pulse-soft',
                  isPending && 'border-2 border-gray-300 text-gray-400',
                )}
              >
                {isCompleted ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  stage
                )}
              </div>
              {!compact && labels[index] && (
                <span
                  className={cn(
                    'mt-1 text-xs whitespace-nowrap',
                    isCurrent ? 'text-primary-500 font-medium' : 'text-gray-400',
                  )}
                >
                  {labels[index]}
                </span>
              )}
            </div>
            {index < stages.length - 1 && (
              <div
                className={cn(
                  'h-0.5 transition-colors duration-300',
                  compact ? 'w-6 mx-1' : 'w-12 mx-2',
                  stage < currentStage ? 'bg-primary-500' : 'bg-gray-200',
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

export { StageIndicator };
export type { StageIndicatorProps };
