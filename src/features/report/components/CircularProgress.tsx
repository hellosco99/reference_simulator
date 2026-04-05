'use client';

import { useEffect, useState } from 'react';

interface CircularProgressProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  animated?: boolean;
}

function getColorForScore(score: number): string {
  if (score <= 40) return '#EF4444';
  if (score <= 60) return '#F59E0B';
  if (score <= 80) return '#3B82F6';
  return '#22C55E';
}

function CircularProgress({
  value,
  size = 160,
  strokeWidth = 12,
  animated = true,
}: CircularProgressProps) {
  const [displayValue, setDisplayValue] = useState(animated ? 0 : value);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (displayValue / 100) * circumference;
  const color = getColorForScore(value);

  useEffect(() => {
    if (!animated) {
      setDisplayValue(value);
      return;
    }

    let frame: number;
    const startTime = Date.now();
    const duration = 1000;

    function animate() {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(eased * value));
      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      }
    }

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [value, animated]);

  return (
    <div
      className="relative inline-flex items-center justify-center"
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`종합 팀 핏 스코어 ${value}점`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E5E7EB"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute text-center">
        <span className="text-4xl font-bold" style={{ color }}>
          {displayValue}
        </span>
        <span className="block text-sm text-gray-400">/100</span>
      </div>
    </div>
  );
}

export { CircularProgress };
