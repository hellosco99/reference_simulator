'use client';

import { useEffect, useRef, useState } from 'react';

interface ScaleBarProps {
  leftLabel: string;
  rightLabel: string;
  value: number;
  animated?: boolean;
}

function ScaleBar({ leftLabel, rightLabel, value, animated = true }: ScaleBarProps) {
  const [displayValue, setDisplayValue] = useState(animated ? 0 : value);
  const ref = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!animated || hasAnimated.current) {
      setDisplayValue(value);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          const startTime = Date.now();
          const duration = 800;

          function animate() {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplayValue(Math.round(eased * value));
            if (progress < 1) {
              requestAnimationFrame(animate);
            }
          }

          requestAnimationFrame(animate);
        }
      },
      { threshold: 0.5 },
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [value, animated]);

  return (
    <div
      ref={ref}
      className="flex items-center gap-2"
      aria-label={`${leftLabel} ${displayValue}%, ${rightLabel} ${100 - displayValue}%`}
    >
      <span className="text-xs text-gray-500 w-14 text-right flex-shrink-0">{leftLabel}</span>
      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-primary-500 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${displayValue}%` }}
        />
      </div>
      <span className="text-xs text-gray-500 w-14 flex-shrink-0">{rightLabel}</span>
    </div>
  );
}

export { ScaleBar };
