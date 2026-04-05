import { NextRequest } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import { errorResponse, successResponse } from '@/lib/api-utils';
import { UpdateSimulationSchema } from '@/lib/validations';
import { getScenarioById } from '@/lib/claude/scenarios';
import { getPersonasPublic } from '@/lib/claude/personas';
import { checkRateLimit, getClientIP } from '@/lib/rate-limit';
import { RATE_LIMITS } from '@/lib/constants';
import { isValidUUID } from '@/lib/utils/uuid';

// ---------------------------------------------------------------------------
// GET /api/simulations/[id] - Get simulation detail
// ---------------------------------------------------------------------------
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    // Rate limit
    const ip = getClientIP(request);
    const rl = checkRateLimit(`GET:/api/simulations/${id}:${ip}`, RATE_LIMITS['GET /api']);
    if (!rl.allowed) {
      return errorResponse('RATE_LIMIT_EXCEEDED', '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.', 429);
    }

    const supabase = getSupabaseAdmin();

    // Support lookup by ID (UUID) or candidateToken (UUID)
    let query;
    if (isValidUUID(id)) {
      // Try both id and candidate_token
      query = supabase
        .from('simulations')
        .select('*')
        .or(`id.eq.${id},candidate_token.eq.${id}`)
        .limit(1)
        .single();
    } else {
      return errorResponse('VALIDATION_ERROR', '유효하지 않은 식별자입니다', 400);
    }

    const { data: sim, error } = await query;

    if (error || !sim) {
      return errorResponse('SIMULATION_NOT_FOUND', '시뮬레이션을 찾을 수 없습니다', 404);
    }

    const scenario = getScenarioById(sim.scenario_id);
    const personas = getPersonasPublic();

    return successResponse({
      id: sim.id,
      dashboardId: sim.dashboard_id,
      candidateToken: sim.candidate_token,
      reportToken: sim.report_token,
      candidateName: sim.candidate_name,
      position: sim.position,
      memo: sim.memo,
      scenarioId: sim.scenario_id,
      scenario: scenario
        ? {
            id: scenario.id,
            title: scenario.title,
            description: scenario.description,
            difficulty: scenario.difficulty,
            estimatedMinutes: scenario.estimatedMinutes,
          }
        : null,
      personas,
      status: sim.status,
      currentStage: sim.current_stage,
      startedAt: sim.started_at,
      completedAt: sim.completed_at,
      createdAt: sim.created_at,
    });
  } catch (err) {
    console.error('[simulations/[id]/GET] Error:', err);
    return errorResponse('INTERNAL_ERROR', '서버 오류가 발생했습니다', 500);
  }
}

// ---------------------------------------------------------------------------
// PATCH /api/simulations/[id] - Update simulation status
// ---------------------------------------------------------------------------
export async function PATCH(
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
    const rl = checkRateLimit(`PATCH:/api/simulations/${id}:${ip}`, RATE_LIMITS['GET /api']);
    if (!rl.allowed) {
      return errorResponse('RATE_LIMIT_EXCEEDED', '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.', 429);
    }

    const body = await request.json();
    const parsed = UpdateSimulationSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse('VALIDATION_ERROR', parsed.error.issues[0].message, 400);
    }

    const supabase = getSupabaseAdmin();

    // Check current state
    const { data: currentSim, error: fetchError } = await supabase
      .from('simulations')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError || !currentSim) {
      return errorResponse('SIMULATION_NOT_FOUND', '시뮬레이션을 찾을 수 없습니다', 404);
    }

    if (currentSim.status === 'completed') {
      return errorResponse('SIMULATION_ALREADY_COMPLETED', '이미 완료된 시뮬레이션입니다', 409);
    }

    // Validate state transitions
    const VALID_TRANSITIONS: Record<string, string[]> = {
      pending: ['active'],
      active: ['completed'],
    };

    if (parsed.data.status) {
      const allowed = VALID_TRANSITIONS[currentSim.status] || [];
      if (!allowed.includes(parsed.data.status)) {
        return errorResponse(
          'INVALID_STATE_TRANSITION',
          `'${currentSim.status}'에서 '${parsed.data.status}'로 전환할 수 없습니다`,
          409,
        );
      }
    }

    // Build update object
    const update: Record<string, unknown> = { updated_at: new Date().toISOString() };

    if (parsed.data.status) {
      update.status = parsed.data.status;
      if (parsed.data.status === 'active' && !currentSim.started_at) {
        update.started_at = new Date().toISOString();
      }
      if (parsed.data.status === 'completed') {
        update.completed_at = new Date().toISOString();
      }
    }

    if (parsed.data.currentStage !== undefined) {
      update.current_stage = parsed.data.currentStage;
    }

    const { data: updated, error: updateError } = await supabase
      .from('simulations')
      .update(update)
      .eq('id', id)
      .select('*')
      .single();

    if (updateError || !updated) {
      console.error('[simulations/[id]/PATCH] Supabase error:', updateError);
      return errorResponse('INTERNAL_ERROR', '시뮬레이션 업데이트에 실패했습니다', 500);
    }

    return successResponse({
      id: updated.id,
      dashboardId: updated.dashboard_id,
      candidateToken: updated.candidate_token,
      reportToken: updated.report_token,
      candidateName: updated.candidate_name,
      position: updated.position,
      status: updated.status,
      currentStage: updated.current_stage,
      startedAt: updated.started_at,
      completedAt: updated.completed_at,
      createdAt: updated.created_at,
    });
  } catch (err) {
    console.error('[simulations/[id]/PATCH] Error:', err);
    return errorResponse('INTERNAL_ERROR', '서버 오류가 발생했습니다', 500);
  }
}
