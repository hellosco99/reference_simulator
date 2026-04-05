'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import { Header } from '@/components/layout/Header';
import { StageIndicator } from '@/components/ui/StageIndicator';
import { Timer } from '@/components/ui/Timer';
import { ChatArea } from '@/features/chat/components/ChatArea';
import { ChatInput } from '@/features/chat/components/ChatInput';
import { SidePanel } from '@/features/chat/components/SidePanel';
import { useChat } from '@/features/chat/hooks/useChat';
import { fetchSimulationDetail } from '@/features/chat/api';
import { STAGE_CONFIG } from '@/lib/constants';
import { useChatStore } from '@/features/chat/store';
import type { SimulationDetail } from '@/types/simulation';

export default function SimulationChatPage() {
  const params = useParams();
  const router = useRouter();
  const candidateToken = params.candidateToken as string;

  const [simulation, setSimulation] = useState<SimulationDetail | null>(null);
  const [isPageLoading, setIsPageLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const store = useChatStore();
  const chat = useChat(simulation?.id || '');

  // Load simulation data
  useEffect(() => {
    async function load() {
      try {
        const data = await fetchSimulationDetail(candidateToken);
        if (data.status === 'pending') {
          router.push(`/sim/${candidateToken}`);
          return;
        }
        if (data.status === 'completed') {
          router.push(`/sim/${candidateToken}/complete`);
          return;
        }
        setSimulation(data);
        store.setConnected(true);

        // Send initial message to get AI to start
        if (store.messages.length === 0) {
          chat.sendMessage('', true);
        }
      } catch {
        setPageError('시뮬레이션 정보를 불러올 수 없습니다');
      } finally {
        setIsPageLoading(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [candidateToken]);

  // Timer tick
  useEffect(() => {
    timerRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - chat.stageStartTime) / 1000);
      setElapsedSeconds(elapsed);
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [chat.stageStartTime]);

  // Handle simulation end - redirect to complete
  useEffect(() => {
    const lastMessage = chat.messages[chat.messages.length - 1];
    if (lastMessage?.senderType === 'system' && lastMessage.content.includes('완료')) {
      const timer = setTimeout(() => {
        router.push(`/sim/${candidateToken}/complete`);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [chat.messages, router, candidateToken]);

  const currentConfig = STAGE_CONFIG[chat.currentStage];

  if (isPageLoading) {
    return (
      <div className="h-screen flex flex-col bg-gray-50">
        <Header />
        <ChatArea
          messages={[]}
          isAiTyping={false}
          typingPersona={null}
          isLoading={true}
          error={null}
        />
      </div>
    );
  }

  if (pageError || !simulation) {
    return (
      <div className="h-screen flex flex-col bg-gray-50">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center px-4">
            <p className="text-red-500 mb-3">{pageError || '오류가 발생했습니다'}</p>
            <button
              onClick={() => window.location.reload()}
              className="text-primary-500 hover:text-primary-600 font-medium text-sm"
            >
              새로고침
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <Header
        rightContent={
          <div className="flex items-center gap-3">
            {/* Desktop: full stage indicator */}
            <div className="hidden md:block">
              <StageIndicator currentStage={chat.currentStage} />
            </div>
            {/* Mobile: compact stage + timer */}
            <div className="md:hidden flex items-center gap-2">
              <span className="text-sm font-medium text-gray-600">
                {chat.currentStage}단계
              </span>
              <Timer
                elapsedSeconds={elapsedSeconds}
                warningThreshold={currentConfig.warningSeconds}
                dangerThreshold={currentConfig.dangerSeconds}
                className="text-sm"
              />
            </div>
          </div>
        }
      />

      {/* Main area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Chat */}
        <div className="flex-1 flex flex-col min-w-0">
          <ChatArea
            messages={chat.messages}
            isAiTyping={chat.isAiTyping}
            typingPersona={chat.typingPersona}
            isLoading={false}
            error={chat.error}
          />
          <ChatInput
            onSend={(msg) => chat.sendMessage(msg)}
            disabled={chat.isSending}
            stage={chat.currentStage}
          />
        </div>

        {/* Side panel (desktop only) */}
        <SidePanel
          scenarioTitle={simulation.scenario.title}
          scenarioDescription={simulation.scenario.description}
          currentStage={chat.currentStage}
          elapsedSeconds={elapsedSeconds}
          personas={simulation.personas}
          candidateName={simulation.candidateName}
        />
      </div>
    </div>
  );
}
