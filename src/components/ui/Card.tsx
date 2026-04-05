import { cn } from '@/lib/utils/cn';

const VARIANT_STYLES = {
  default: 'bg-white border border-gray-200 shadow-md',
  elevated: 'bg-white border border-gray-200 shadow-lg',
  outlined: 'bg-white border border-gray-200',
  interactive:
    'bg-white border border-gray-200 shadow-md hover:shadow-lg cursor-pointer transition-shadow duration-150',
} as const;

interface CardProps {
  variant?: keyof typeof VARIANT_STYLES;
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

function Card({ variant = 'default', children, onClick, className, style }: CardProps) {
  const Component = onClick ? 'button' : 'div';

  return (
    <Component
      onClick={onClick}
      className={cn('rounded-xl p-6', VARIANT_STYLES[variant], className)}
      style={style}
    >
      {children}
    </Component>
  );
}

export { Card };
export type { CardProps };
