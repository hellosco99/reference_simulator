'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils/cn';
import type { SimulationStage } from '@/types/simulation';

const STAGE_PLACEHOLDERS: Record<SimulationStage, string> = {
  1: '아이디어를 자유롭게 제안해주세요...',
  2: '우선순위에 대한 의견을 공유해주세요...',
  3: '담당할 역할과 일정을 제안해주세요...',
};

const MAX_ROWS = 4;

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  stage: SimulationStage;
}

function ChatInput({ onSend, disabled = false, stage }: ChatInputProps) {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const adjustHeight = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const lineHeight = 24;
    const maxHeight = lineHeight * MAX_ROWS;
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`;
  }, []);

  useEffect(() => {
    adjustHeight();
  }, [value, adjustHeight]);

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue('');
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="border-t border-gray-200 bg-white p-3 md:p-4">
      <div className="flex items-end gap-2 max-w-4xl mx-auto">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={STAGE_PLACEHOLDERS[stage]}
          disabled={disabled}
          rows={1}
          className={cn(
            'flex-1 resize-none rounded-lg border border-gray-200 px-3 py-2.5 text-base text-gray-900',
            'placeholder:text-gray-400',
            'focus:outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20',
            'disabled:bg-gray-50 disabled:cursor-not-allowed',
          )}
          aria-label="메시지 입력"
        />
        <Button
          variant="primary"
          size="md"
          onClick={handleSend}
          disabled={!value.trim() || disabled}
          aria-label="메시지 전송"
          className="flex-shrink-0"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19V5m0 0l-7 7m7-7l7 7" />
          </svg>
        </Button>
      </div>
    </div>
  );
}

export { ChatInput };
