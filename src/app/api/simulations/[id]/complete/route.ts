import { NextRequest } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import { errorResponse, successResponse } from '@/lib/api-utils';
import { checkRateLimit, getClientIP } from '@/lib/rate-limit';
import { RATE_LIMITS } from '@/lib/constants';
import { isValidUUID } from '@/lib/utils/uuid';

// ---------------------------------------------------------------------------
// POST /api/simulations/[id]/complete - Mark simulation as completed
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
    const rl = checkRateLimit(`POST:/api/simulations/${id}/complete:${ip}`, RATE_LIMITS['GET /api']);
    if (!rl.allowed) {
      return errorResponse('RATE_LIMIT_EXCEEDED', '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.', 429);
    }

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

    const completedAt = new Date().toISOString();

    // Update simulation
    const { data: updated, error: updateError } = await supabase
      .from('simulations')
      .update({
        status: 'completed',
        completed_at: completedAt,
        updated_at: completedAt,
      })
      .eq('id', id)
      .select('*')
      .single();

    if (updateError || !updated) {
      console.error('[complete/POST] Supabase error:', updateError);
      return errorResponse('INTERNAL_ERROR', '시뮬레이션 완료에 실패했습니다', 500);
    }

    // Get message count and duration for summary
    const { count: messageCount } = await supabase
      .from('messages')
      .select('*', { count: 'exact', head: true })
      .eq('simulation_id', id);

    let duration = 0;
    if (updated.started_at && updated.completed_at) {
      duration = Math.round(
        (new Date(updated.completed_at).getTime() - new Date(updated.started_at).getTime()) / 1000,
      );
    }

    // Trigger report generation (fire-and-forget)
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
    fetch(`${baseUrl}/api/simulations/${id}/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    }).catch((err) => console.error('[complete] Report trigger failed:', err));

    return successResponse({
      id: updated.id,
      status: updated.status,
      completedAt: updated.completed_at,
      duration,
      messageCount: messageCount ?? 0,
      currentStage: updated.current_stage,
    });
  } catch (err) {
    console.error('[complete/POST] Error:', err);
    return errorResponse('INTERNAL_ERROR', '서버 오류가 발생했습니다', 500);
  }
}
