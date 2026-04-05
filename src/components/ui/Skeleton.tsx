import { cn } from '@/lib/utils/cn';

const VARIANT_STYLES = {
  text: 'h-4 rounded',
  title: 'h-6 rounded',
  avatar: 'rounded-full',
  card: 'h-24 rounded-xl',
  chatBubble: 'h-16 rounded-xl',
} as const;

interface SkeletonProps {
  variant?: keyof typeof VARIANT_STYLES;
  width?: string;
  height?: string;
  count?: number;
  className?: string;
}

function Skeleton({ variant = 'text', width, height, count = 1, className }: SkeletonProps) {
  const items = Array.from({ length: count }, (_, i) => i);

  return (
    <>
      {items.map((i) => (
        <div
          key={i}
          className={cn(
            'bg-gray-200 animate-pulse',
            VARIANT_STYLES[variant],
            variant === 'avatar' && !width && 'w-10 h-10',
            className,
          )}
          style={{ width, height }}
          aria-hidden="true"
        />
      ))}
    </>
  );
}

export { Skeleton };
export type { SkeletonProps };
