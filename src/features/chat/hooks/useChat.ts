'use client';

import { useEffect, useRef, useCallback } from 'react';
import { useChatStore } from '../store';
import { sendChatMessage } from '../api';
import { SILENCE_TIMEOUT_MS } from '@/lib/constants';
import type { ChatEvent, ChatMessage } from '@/types/chat';

const SILENCE_CHECK_INTERVAL = 5000;

export function useChat(simulationId: string) {
  // Select individual store actions for stable references
  const addMessage = useChatStore((s) => s.addMessage);
  const setTyping = useChatStore((s) => s.setTyping);
  const setStage = useChatStore((s) => s.setStage);
  const setConnected = useChatStore((s) => s.setConnected);
  const setSending = useChatStore((s) => s.setSending);
  const setError = useChatStore((s) => s.setError);
  const resetSilenceTimer = useChatStore((s) => s.resetSilenceTimer);

  // Select reactive state individually
  const messages = useChatStore((s) => s.messages);
  const currentStage = useChatStore((s) => s.currentStage);
  const stageStartTime = useChatStore((s) => s.stageStartTime);
  const isAiTyping = useChatStore((s) => s.isAiTyping);
  const typingPersona = useChatStore((s) => s.typingPersona);
  const isSending = useChatStore((s) => s.isSending);
  const error = useChatStore((s) => s.error);
  const lastActivityTime = useChatStore((s) => s.lastActivityTime);

  const silenceTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const retryCountRef = useRef(0);
  const MAX_RETRIES = 3;

  const handleEvent = useCallback(
    (event: ChatEvent) => {
      switch (event.type) {
        case 'typing':
          setTyping({ id: event.personaId, name: event.name });
          break;
        case 'message': {
          const msg: ChatMessage = {
            id: crypto.randomUUID(),
            simulationId,
            senderType: 'ai',
            senderId: event.personaId,
            senderName: event.name,
            content: event.content,
            stage: useChatStore.getState().currentStage,
            createdAt: event.timestamp,
          };
          addMessage(msg);
          retryCountRef.current = 0;
          break;
        }
        case 'system': {
          const sysMsg: ChatMessage = {
            id: crypto.randomUUID(),
            simulationId,
            senderType: 'system',
            senderId: null,
            senderName: null,
            content: event.content,
            stage: useChatStore.getState().currentStage,
            createdAt: new Date().toISOString(),
          };
          addMessage(sysMsg);
          break;
        }
        case 'stage_transition':
          setStage(event.toStage);
          break;
        case 'simulation_end':
          setConnected(false);
          break;
        case 'error':
          setError(event.message);
          break;
        case 'done':
          setSending(false);
          break;
      }
    },
    [simulationId, setTyping, addMessage, setStage, setConnected, setError, setSending],
  );

  const sendMessage = useCallback(
    async (content: string, isAutoPrompt = false) => {
      const state = useChatStore.getState();
      if (state.isSending && !isAutoPrompt) return;

      setSending(true);
      setError(null);

      if (content.trim() && !isAutoPrompt) {
        const userMsg: ChatMessage = {
          id: crypto.randomUUID(),
          simulationId,
          senderType: 'candidate',
          senderId: null,
          senderName: null,
          content,
          stage: state.currentStage,
          createdAt: new Date().toISOString(),
        };
        addMessage(userMsg);
      }

      resetSilenceTimer();

      try {
        await sendChatMessage(
          simulationId,
          {
            message: content,
            stage: useChatStore.getState().currentStage,
            isAutoPrompt,
          },
          handleEvent,
        );
      } catch (err) {
        if (retryCountRef.current < MAX_RETRIES) {
          retryCountRef.current++;
          setError('응답을 가져오는 중 문제가 발생했습니다. 잠시 후 다시 시도합니다...');
          setTimeout(() => sendMessage(content, isAutoPrompt), 2000 * retryCountRef.current);
        } else {
          setError('연결이 끊어졌습니다. 페이지를 새로고침해주세요.');
        }
      } finally {
        setSending(false);
      }
    },
    [simulationId, setSending, setError, addMessage, resetSilenceTimer, handleEvent],
  );

  // Silence timer - prompt AI if candidate is quiet for 30 seconds
  useEffect(() => {
    silenceTimerRef.current = setInterval(() => {
      const state = useChatStore.getState();
      const elapsed = Date.now() - state.lastActivityTime;
      if (elapsed >= SILENCE_TIMEOUT_MS && !state.isAiTyping && !state.isSending) {
        sendMessage('', true);
      }
    }, SILENCE_CHECK_INTERVAL);

    return () => {
      if (silenceTimerRef.current) clearInterval(silenceTimerRef.current);
    };
  }, [sendMessage]);

  return {
    messages,
    currentStage,
    stageStartTime,
    isAiTyping,
    typingPersona,
    isSending,
    error,
    sendMessage,
    setConnected,
    setError,
  };
}
