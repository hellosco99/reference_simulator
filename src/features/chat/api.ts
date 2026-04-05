import type { SendMessageRequest, ChatEvent } from '@/types/chat';
import type { SimulationDetail } from '@/types/simulation';

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || '';

export async function fetchSimulationDetail(candidateToken: string): Promise<SimulationDetail> {
  const res = await fetch(`${BASE_URL}/api/simulations/${candidateToken}?by=token`);
  if (!res.ok) throw new Error('시뮬레이션 정보를 불러올 수 없습니다');
  return res.json();
}

export async function startSimulation(simulationId: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/simulations/${simulationId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'active', currentStage: 1 }),
  });
  if (!res.ok) throw new Error('시뮬레이션 시작에 실패했습니다');
}

export async function sendChatMessage(
  simulationId: string,
  data: SendMessageRequest,
  onEvent: (event: ChatEvent) => void,
): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/simulations/${simulationId}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'AI 응답에 실패했습니다');
  }

  if (!res.body) throw new Error('스트리밍 응답을 받을 수 없습니다');

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        try {
          const event: ChatEvent = JSON.parse(line.slice(6));
          onEvent(event);
          if (event.type === 'done') return;
        } catch {
          // skip malformed events
        }
      }
    }
  }
}

export async function submitFeedback(data: {
  simulationId: string;
  emotion?: string;
  comment?: string;
}): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('피드백 제출에 실패했습니다');
}
