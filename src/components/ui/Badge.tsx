import { cn } from '@/lib/utils/cn';

const VARIANT_STYLES = {
  pending: 'bg-gray-100 text-gray-700',
  active: 'bg-blue-50 text-blue-600',
  completed: 'bg-green-50 text-green-700',
  error: 'bg-red-50 text-red-700',
} as const;

const VARIANT_LABELS: Record<string, string> = {
  pending: '대기중',
  active: '진행중',
  completed: '완료',
  error: '에러',
};

interface BadgeProps {
  variant: keyof typeof VARIANT_STYLES;
  children?: React.ReactNode;
  className?: string;
}

function Badge({ variant, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center h-6 px-3 text-xs font-medium rounded-full',
        VARIANT_STYLES[variant],
        className,
      )}
      aria-label={`상태: ${VARIANT_LABELS[variant] || variant}`}
    >
      {children || VARIANT_LABELS[variant]}
    </span>
  );
}

export { Badge };
export type { BadgeProps };
