import { Avatar } from '@/components/ui/Avatar';
import type { PersonaId } from '@/types/chat';

interface TypingIndicatorProps {
  personaId: PersonaId;
  name: string;
}

function TypingIndicator({ personaId, name }: TypingIndicatorProps) {
  return (
    <div
      className="flex gap-2.5 mb-3"
      role="status"
      aria-label={`${name}이(가) 입력 중입니다`}
    >
      <Avatar size="sm" name={name} personaId={personaId} className="mt-1" />
      <div>
        <span className="text-sm font-medium text-gray-500 mb-1 block">{name}</span>
        <div className="bg-white border border-gray-200 rounded-xl rounded-tl-sm px-4 py-3 shadow-sm inline-flex items-center gap-1">
          <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
          <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
          <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  );
}

export { TypingIndicator };
