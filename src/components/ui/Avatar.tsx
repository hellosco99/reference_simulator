import { cn } from '@/lib/utils/cn';
import type { PersonaId } from '@/types/chat';

const SIZE_STYLES = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-lg',
} as const;

const PERSONA_COLORS: Record<PersonaId | 'candidate', string> = {
  leader: 'bg-indigo-500',
  senior: 'bg-violet-500',
  junior: 'bg-cyan-500',
  candidate: 'bg-emerald-500',
};

interface AvatarProps {
  size?: keyof typeof SIZE_STYLES;
  name: string;
  personaId: PersonaId | 'candidate';
  showStatus?: boolean;
  className?: string;
}

function Avatar({ size = 'md', name, personaId, showStatus, className }: AvatarProps) {
  const initial = name.charAt(0);

  return (
    <div className={cn('relative inline-flex flex-shrink-0', className)}>
      <div
        className={cn(
          'rounded-full flex items-center justify-center text-white font-semibold',
          SIZE_STYLES[size],
          PERSONA_COLORS[personaId],
        )}
        aria-label={name}
      >
        {initial}
      </div>
      {showStatus && (
        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full" />
      )}
    </div>
  );
}

export { Avatar };
export type { AvatarProps };
