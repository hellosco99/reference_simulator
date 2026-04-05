import { cn } from '@/lib/utils/cn';

interface PageContainerProps {
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  className?: string;
}

const MAX_WIDTH_STYLES = {
  sm: 'max-w-lg',
  md: 'max-w-2xl',
  lg: 'max-w-4xl',
  xl: 'max-w-7xl',
  full: 'max-w-full',
} as const;

function PageContainer({ children, maxWidth = 'xl', className }: PageContainerProps) {
  return (
    <main
      className={cn(
        'mx-auto px-4 md:px-6 py-8 md:py-12',
        MAX_WIDTH_STYLES[maxWidth],
        className,
      )}
    >
      {children}
    </main>
  );
}

export { PageContainer };
