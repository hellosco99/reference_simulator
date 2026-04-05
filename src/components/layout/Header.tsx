import { cn } from '@/lib/utils/cn';

interface HeaderProps {
  showHelp?: boolean;
  rightContent?: React.ReactNode;
  className?: string;
}

function Header({ showHelp = false, rightContent, className }: HeaderProps) {
  return (
    <header
      className={cn(
        'sticky top-0 z-20 bg-white border-b border-gray-200 px-4 md:px-6',
        className,
      )}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between h-14">
        <div className="flex items-center gap-2">
          <svg
            className="w-7 h-7 text-primary-500"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
          </svg>
          <span className="font-semibold text-gray-900 text-sm md:text-base">
            AI 팀 핏 시뮬레이터
          </span>
        </div>
        <div className="flex items-center gap-3">
          {rightContent}
          {showHelp && (
            <button
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="도움말"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

export { Header };
