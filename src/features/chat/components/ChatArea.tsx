'use client';

import { useEffect, useRef } from 'react';
import type { ChatMessage } from '@/types/chat';
import { ChatBubble } from './ChatBubble';
import { TypingIndicator } from './TypingIndicator';
import { Skeleton } from '@/components/ui/Skeleton';
import type { PersonaId } from '@/types/chat';

interface ChatAreaProps {
  messages: ChatMessage[];
  isAiTyping: boolean;
  typingPersona: { id: PersonaId; name: string } | null;
  isLoading: boolean;
  error: string | null;
}

function ChatArea({ messages, isAiTyping, typingPersona, isLoading, error }: ChatAreaProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isAiTyping]);

  if (isLoading) {
    return (
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        <div className="flex justify-center my-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full text-sm text-gray-500">
            시뮬레이션을 준비하는 중...
          </div>
        </div>
        <div className="flex gap-2.5">
          <Skeleton variant="avatar" className="w-8 h-8" />
          <div className="space-y-2">
            <Skeleton variant="text" className="w-20" />
            <Skeleton variant="chatBubble" className="w-64" />
          </div>
        </div>
        <div className="flex gap-2.5">
          <Skeleton variant="avatar" className="w-8 h-8" />
          <div className="space-y-2">
            <Skeleton variant="text" className="w-20" />
            <Skeleton variant="chatBubble" className="w-48" />
          </div>
        </div>
        <div className="flex gap-2.5">
          <Skeleton variant="avatar" className="w-8 h-8" />
          <div className="space-y-2">
            <Skeleton variant="text" className="w-20" />
            <Skeleton variant="chatBubble" className="w-56" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto p-4 bg-gray-50"
      role="log"
      aria-live="polite"
    >
      {error && (
        <div className="sticky top-0 z-10 mb-3">
          <div className="bg-amber-50 border border-amber-200 text-amber-700 text-sm px-4 py-2 rounded-lg text-center">
            {error}
          </div>
        </div>
      )}

      {messages.map((msg) => {
        if (msg.senderType === 'system') {
          return <ChatBubble key={msg.id} variant="system" content={msg.content} />;
        }
        if (msg.senderType === 'candidate') {
          return (
            <ChatBubble
              key={msg.id}
              variant="mine"
              content={msg.content}
              timestamp={msg.createdAt}
            />
          );
        }
        return (
          <ChatBubble
            key={msg.id}
            variant="other"
            senderName={msg.senderName || undefined}
            personaId={msg.senderId || undefined}
            content={msg.content}
            timestamp={msg.createdAt}
          />
        );
      })}

      {isAiTyping && typingPersona && (
        <TypingIndicator personaId={typingPersona.id} name={typingPersona.name} />
      )}

      <div ref={bottomRef} />
    </div>
  );
}

export { ChatArea };
