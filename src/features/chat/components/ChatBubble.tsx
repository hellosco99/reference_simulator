import { Avatar } from '@/components/ui/Avatar';
import { cn } from '@/lib/utils/cn';
import type { PersonaId } from '@/types/chat';

const PERSONA_NAME_COLORS: Record<PersonaId, string> = {
  leader: 'text-indigo-600',
  senior: 'text-violet-600',
  junior: 'text-cyan-600',
};

interface ChatBubbleProps {
  variant: 'other' | 'mine' | 'system';
  senderName?: string;
  personaId?: PersonaId;
  content: string;
  timestamp?: string;
}

function ChatBubble({ variant, senderName, personaId, content, timestamp }: ChatBubbleProps) {
  const timeLabel = timestamp
    ? new Date(timestamp).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
    : '';

  if (variant === 'system') {
    return (
      <div className="flex justify-center my-4" role="status">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full text-sm text-gray-600">
          <span className="text-gray-400">--</span>
          <span>{content}</span>
          <span className="text-gray-400">--</span>
        </div>
      </div>
    );
  }

  if (variant === 'mine') {
    return (
      <div
        className="flex justify-end mb-3"
        role="article"
        aria-label={`나: ${content}`}
      >
        <div className="flex flex-col items-end max-w-[70%] md:max-w-[60%]">
          <div className="flex items-center gap-2 mb-1">
            {timeLabel && <span className="text-xs text-gray-400">{timeLabel}</span>}
          </div>
          <div className="bg-primary-50 text-gray-900 rounded-xl rounded-tr-sm px-4 py-3 text-base">
            <p className="whitespace-pre-wrap">{content}</p>
          </div>
        </div>
      </div>
    );
  }

  // variant === 'other' (AI messages)
  return (
    <div
      className="flex gap-2.5 mb-3"
      role="article"
      aria-label={`${senderName}: ${content}`}
    >
      {personaId && senderName && (
        <Avatar size="sm" name={senderName} personaId={personaId} className="mt-1" />
      )}
      <div className="max-w-[70%] md:max-w-[60%]">
        <div className="flex items-center gap-2 mb-1">
          {senderName && personaId && (
            <span className={cn('text-sm font-medium', PERSONA_NAME_COLORS[personaId])}>
              {senderName}
            </span>
          )}
          {timeLabel && <span className="text-xs text-gray-400">{timeLabel}</span>}
        </div>
        <div className="bg-white border border-gray-200 text-gray-900 rounded-xl rounded-tl-sm px-4 py-3 text-base shadow-sm">
          <p className="whitespace-pre-wrap">{content}</p>
        </div>
      </div>
    </div>
  );
}

export { ChatBubble };
export type { ChatBubbleProps };
