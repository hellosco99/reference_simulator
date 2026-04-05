import { NextRequest } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import { errorResponse } from '@/lib/api-utils';
import { SendMessageSchema } from '@/lib/validations';
import { generateAIResponse, type ConversationMessage, type AIResponse } from '@/lib/claude/client';
import { buildSystemPrompt } from '@/lib/claude/system-prompt';
import { getScenarioById } from '@/lib/claude/scenarios';
import { PERSONAS } from '@/lib/claude/personas';
import { checkRateLimit, getClientIP } from '@/lib/rate-limit';
import { RATE_LIMITS, STAGE_CONFIG } from '@/lib/constants';
import { isValidUUID } from '@/lib/utils/uuid';
import type { SimulationStage } from '@/types/simulation';

// ---------------------------------------------------------------------------
// POST /api/simulations/[id]/chat - Send message & get AI response via SSE
// ---------------------------------------------------------------------------
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    if (!isValidUUID(id)) {
      return errorResponse('VALIDATION_ERROR', '유효하지 않은 식별자입니다', 400);
    }

    // Rate limit
    const ip = getClientIP(request);
    const rl = checkRateLimit(
      `POST:/api/simulations/${id}/chat:${ip}`,
      RATE_LIMITS['POST /api/simulations/[id]/chat'],
    );
    if (!rl.allowed) {
      return errorResponse('RATE_LIMIT_EXCEEDED', '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.', 429);
    }

    // Parse body
    const body = await request.json();
    const parsed = SendMessageSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse('VALIDATION_ERROR', parsed.error.issues[0].message, 400);
    }

    const { message, stage, isAutoPrompt } = parsed.data;
    const supabase = getSupabaseAdmin();

    // Fetch simulation
    const { data: sim, error: simError } = await supabase
      .from('simulations')
      .select('*')
      .eq('id', id)
      .single();

    if (simError || !sim) {
      return errorResponse('SIMULATION_NOT_FOUND', '시뮬레이션을 찾을 수 없습니다', 404);
    }

    if (sim.status === 'completed') {
      return errorResponse('SIMULATION_ALREADY_COMPLETED', '이미 완료된 시뮬레이션입니다', 409);
    }

    if (sim.status !== 'active') {
      return errorResponse('SIMULATION_NOT_ACTIVE', '시뮬레이션이 활성 상태가 아닙니다', 409);
    }

    const scenario = getScenarioById(sim.scenario_id);
    if (!scenario) {
      return errorResponse('INTERNAL_ERROR', '시나리오를 찾을 수 없습니다', 500);
    }

    // Save candidate message (if not auto-prompt with empty message)
    if (!isAutoPrompt && message.trim()) {
      await supabase.from('messages').insert({
        simulation_id: id,
        sender_type: 'candidate',
        sender_id: null,
        sender_name: sim.candidate_name,
        content: message,
        stage,
      });
    }

    // Fetch conversation history
    const { data: messages } = await supabase
      .from('messages')
      .select('*')
      .eq('simulation_id', id)
      .order('created_at', { ascending: true });

    // Build conversation for Claude
    const conversationHistory = buildConversationHistory(messages || [], sim.candidate_name);

    // Calculate elapsed time for current stage
    const elapsedSeconds = calculateStageElapsed(sim, stage as SimulationStage);

    // Determine if forced transition is needed
    const stageConfig = STAGE_CONFIG[stage as SimulationStage];
    const forceTransition = elapsedSeconds >= stageConfig.absoluteMaxSeconds;

    // Build system prompt
    const systemPrompt = buildSystemPrompt({
      scenario,
      candidateName: sim.candidate_name,
      position: sim.position,
      currentStage: stage as SimulationStage,
      elapsedSeconds,
      isAutoPrompt,
      forceTransition,
    });

    // Call Claude API
    let aiResponse: AIResponse;
    try {
      aiResponse = await generateAIResponse(systemPrompt, conversationHistory);
    } catch (err) {
      console.error('[chat] Claude API error:', err);
      return errorResponse('AI_RESPONSE_ERROR', 'AI 응답 생성에 실패했습니다. 다시 시도해주세요.', 502);
    }

    // Create SSE stream
    const stream = createSSEStream(aiResponse, id, stage as SimulationStage, sim, supabase);

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no',
      },
    });
  } catch (err) {
    console.error('[chat] Error:', err);
    return errorResponse('INTERNAL_ERROR', '서버 오류가 발생했습니다', 500);
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function buildConversationHistory(
  messages: Array<{
    sender_type: string;
    sender_name: string | null;
    content: string;
    stage: number;
  }>,
  candidateName: string,
): ConversationMessage[] {
  const history: ConversationMessage[] = [];

  for (const msg of messages) {
    if (msg.sender_type === 'system') continue;

    if (msg.sender_type === 'candidate') {
      history.push({
        role: 'user',
        content: `[${candidateName}]: ${msg.content}`,
      });
    } else if (msg.sender_type === 'ai') {
      // Group consecutive AI messages or send individually
      history.push({
        role: 'assistant',
        content: `[${msg.sender_name}]: ${msg.content}`,
      });
    }
  }

  // Merge consecutive messages of the same role to comply with Claude API
  return mergeConsecutiveMessages(history);
}

function mergeConsecutiveMessages(messages: ConversationMessage[]): ConversationMessage[] {
  if (messages.length === 0) return [];

  const merged: ConversationMessage[] = [{ ...messages[0] }];

  for (let i = 1; i < messages.length; i++) {
    const prev = merged[merged.length - 1];
    const curr = messages[i];

    if (prev.role === curr.role) {
      prev.content += '\n' + curr.content;
    } else {
      merged.push({ ...curr });
    }
  }

  // Ensure the conversation starts with 'user' role
  if (merged.length > 0 && merged[0].role !== 'user') {
    merged.unshift({ role: 'user', content: '[시뮬레이션 시작]' });
  }

  return merged;
}

function calculateStageElapsed(
  sim: { started_at: string | null; current_stage: number | null },
  currentStage: SimulationStage,
): number {
  if (!sim.started_at) return 0;

  // For simplicity, we approximate elapsed time for the current stage.
  // A more precise approach would track stage_started_at separately.
  const startedAt = new Date(sim.started_at).getTime();
  const now = Date.now();
  const totalElapsed = Math.round((now - startedAt) / 1000);

  // Rough estimation: stage 1 starts at 0, stage 2 at ~4min, stage 3 at ~9min
  const stageOffsets: Record<SimulationStage, number> = { 1: 0, 2: 240, 3: 540 };
  const stageStart = stageOffsets[currentStage] || 0;

  return Math.max(0, totalElapsed - stageStart);
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createSSEStream(
  aiResponse: AIResponse,
  simulationId: string,
  stage: SimulationStage,
  sim: Record<string, unknown>,
  supabase: ReturnType<typeof getSupabaseAdmin>,
): ReadableStream {
  const encoder = new TextEncoder();

  return new ReadableStream({
    async start(controller) {
      try {
        for (const response of aiResponse.responses) {
          // Validate persona
          const persona = PERSONAS[response.personaId as keyof typeof PERSONAS];
          if (!persona) continue;

          // Send typing event
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({
                type: 'typing',
                personaId: response.personaId,
                name: response.name || persona.name,
              })}\n\n`,
            ),
          );

          // Typing delay (1-3 seconds)
          await delay(1000 + Math.random() * 2000);

          const timestamp = new Date().toISOString();

          // Send message event
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({
                type: 'message',
                personaId: response.personaId,
                name: response.name || persona.name,
                content: response.content,
                timestamp,
              })}\n\n`,
            ),
          );

          // Save message to DB
          await supabase.from('messages').insert({
            simulation_id: simulationId,
            sender_type: 'ai',
            sender_id: response.personaId,
            sender_name: response.name || persona.name,
            content: response.content,
            stage,
          });

          // Delay between messages
          await delay(500 + Math.random() * 1000);
        }

        // Stage transition
        if (aiResponse.stageTransition && aiResponse.stageTransition.toStage) {
          const transition = aiResponse.stageTransition;
          const toStage = transition.toStage as SimulationStage;

          // Send stage transition event
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({
                type: 'stage_transition',
                fromStage: stage,
                toStage,
                triggeredBy: 'leader',
                reason: transition.reason,
              })}\n\n`,
            ),
          );

          const stageLabels: Record<SimulationStage, string> = {
            1: '브레인스토밍',
            2: '우선순위 토론',
            3: '액션 아이템',
          };

          // Send system message
          const systemContent = `${toStage}단계: ${stageLabels[toStage]}이 시작됩니다`;
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({
                type: 'system',
                content: systemContent,
              })}\n\n`,
            ),
          );

          // Save system message
          await supabase.from('messages').insert({
            simulation_id: simulationId,
            sender_type: 'system',
            sender_id: null,
            sender_name: null,
            content: systemContent,
            stage: toStage,
          });

          // Update simulation stage
          await supabase
            .from('simulations')
            .update({
              current_stage: toStage,
              updated_at: new Date().toISOString(),
            })
            .eq('id', simulationId);
        }

        // Simulation end
        if (aiResponse.simulationEnd) {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ type: 'simulation_end' })}\n\n`),
          );

          // Update simulation as completed
          const completedAt = new Date().toISOString();
          await supabase
            .from('simulations')
            .update({
              status: 'completed',
              completed_at: completedAt,
              updated_at: completedAt,
            })
            .eq('id', simulationId);

          // Report generation is triggered by the /complete endpoint only
          // to avoid race conditions from double-triggering.
        }

        // Done event
        controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'done' })}\n\n`));
        controller.close();
      } catch (err) {
        console.error('[SSE] Stream error:', err);
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              type: 'error',
              message: '응답 스트리밍 중 오류가 발생했습니다',
            })}\n\n`,
          ),
        );
        controller.close();
      }
    },
  });
}

/**
 * Trigger async report generation.
 * In production this would call the report API endpoint.
 * Here we call it internally.
 */
async function triggerReportGeneration(simulationId: string): Promise<void> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  try {
    await fetch(`${baseUrl}/api/simulations/${simulationId}/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    console.log(`[chat] Report generation triggered for simulation ${simulationId}`);
  } catch (err) {
    console.error('[chat] Failed to trigger report generation:', err);
  }
}
