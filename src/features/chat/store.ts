import { create } from 'zustand';
import type { ChatMessage, PersonaId } from '@/types/chat';
import type { SimulationStage } from '@/types/simulation';

interface ChatStore {
  messages: ChatMessage[];
  currentStage: SimulationStage;
  stageStartTime: number;
  isAiTyping: boolean;
  typingPersona: { id: PersonaId; name: string } | null;
  isConnected: boolean;
  isSending: boolean;
  lastActivityTime: number;
  error: string | null;

  addMessage: (msg: ChatMessage) => void;
  setTyping: (persona: { id: PersonaId; name: string } | null) => void;
  setStage: (stage: SimulationStage) => void;
  setConnected: (connected: boolean) => void;
  setSending: (sending: boolean) => void;
  setError: (error: string | null) => void;
  resetSilenceTimer: () => void;
  reset: () => void;
}

const INITIAL_STATE = {
  messages: [],
  currentStage: 1 as SimulationStage,
  stageStartTime: Date.now(),
  isAiTyping: false,
  typingPersona: null,
  isConnected: false,
  isSending: false,
  lastActivityTime: Date.now(),
  error: null,
};

export const useChatStore = create<ChatStore>((set) => ({
  ...INITIAL_STATE,

  addMessage: (msg) =>
    set((state) => ({
      messages: [...state.messages, msg],
      lastActivityTime: Date.now(),
      isAiTyping: false,
      typingPersona: null,
    })),

  setTyping: (persona) =>
    set({
      isAiTyping: !!persona,
      typingPersona: persona,
    }),

  setStage: (stage) =>
    set({
      currentStage: stage,
      stageStartTime: Date.now(),
    }),

  setConnected: (connected) => set({ isConnected: connected }),

  setSending: (sending) => set({ isSending: sending }),

  setError: (error) => set({ error }),

  resetSilenceTimer: () => set({ lastActivityTime: Date.now() }),

  reset: () => set(INITIAL_STATE),
}));
