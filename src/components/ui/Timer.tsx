'use client';

import { cn } from '@/lib/utils/cn';

interface TimerProps {
  elapsedSeconds: number;
  warningThreshold: number;
  dangerThreshold: number;
  className?: string;
}

function Timer({ elapsedSeconds, warningThreshold, dangerThreshold, className }: TimerProps) {
  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = elapsedSeconds % 60;
  const display = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const isWarning = elapsedSeconds >= warningThreshold;
  const isDanger = elapsedSeconds >= dangerThreshold;

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-mono text-lg font-semibold transition-colors duration-300',
        !isWarning && !isDanger && 'bg-gray-100 text-gray-700',
        isWarning && !isDanger && 'bg-amber-50 text-amber-600',
        isDanger && 'bg-red-50 text-red-600 animate-pulse-soft',
        className,
      )}
      aria-live="off"
      aria-label={`경과 시간 ${minutes}분 ${seconds}초`}
    >
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      {display}
    </div>
  );
}

export { Timer };
export type { TimerProps };
