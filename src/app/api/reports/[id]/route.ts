import { NextRequest } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import { errorResponse, successResponse } from '@/lib/api-utils';
import { getScenarioById } from '@/lib/claude/scenarios';
import { checkRateLimit, getClientIP } from '@/lib/rate-limit';
import { RATE_LIMITS } from '@/lib/constants';
import { isValidUUID } from '@/lib/utils/uuid';

// ---------------------------------------------------------------------------
// GET /api/reports/[id] - Get report by report token
// ---------------------------------------------------------------------------
export async function GET(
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
    const rl = checkRateLimit(`GET:/api/reports/${id}:${ip}`, RATE_LIMITS['GET /api']);
    if (!rl.allowed) {
      return errorResponse('RATE_LIMIT_EXCEEDED', '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.', 429);
    }

    const supabase = getSupabaseAdmin();

    // Find simulation by report_token
    const { data: sim, error: simError } = await supabase
      .from('simulations')
      .select('*')
      .eq('report_token', id)
      .single();

    if (simError || !sim) {
      return errorResponse('REPORT_NOT_FOUND', '리포트를 찾을 수 없습니다', 404);
    }

    // Fetch report
    const { data: report, error: reportError } = await supabase
      .from('reports')
      .select('*')
      .eq('simulation_id', sim.id)
      .single();

    if (reportError || !report) {
      // Report hasn't been created yet
      if (sim.status === 'completed') {
        return successResponse(
          { status: 'generating', message: '리포트를 생성 중입니다. 잠시 후 다시 시도해주세요.' },
          202,
        );
      }
      return errorResponse('REPORT_NOT_FOUND', '리포트를 찾을 수 없습니다', 404);
    }

    if (report.status === 'generating') {
      return successResponse(
        { status: 'generating', message: '리포트를 생성 중입니다. 잠시 후 다시 시도해주세요.' },
        202,
      );
    }

    if (report.status === 'failed') {
      return successResponse(
        {
          status: 'failed',
          message: '리포트 생성에 실패했습니다. 재생성을 시도해주세요.',
          simulationId: sim.id,
        },
        200,
      );
    }

    const scenario = getScenarioById(sim.scenario_id);

    // Get message count
    const { count: messageCount } = await supabase
      .from('messages')
      .select('*', { count: 'exact', head: true })
      .eq('simulation_id', sim.id);

    // Calculate duration
    let duration = 0;
    if (sim.started_at && sim.completed_at) {
      duration = Math.round(
        (new Date(sim.completed_at).getTime() - new Date(sim.started_at).getTime()) / 1000,
      );
    }

    return successResponse({
      id: report.id,
      simulationId: report.simulation_id,
      candidateName: sim.candidate_name,
      position: sim.position,
      scenarioTitle: scenario?.title ?? '',
      duration,
      messageCount: messageCount ?? 0,
      completedAt: sim.completed_at,
      overallScore: report.overall_score,
      summary: report.summary,
      strengths: report.strengths,
      cautions: report.cautions,
      categories: report.categories,
      highlights: report.highlights,
      status: report.status,
      generatedAt: report.generated_at,
    });
  } catch (err) {
    console.error('[reports/[id]/GET] Error:', err);
    return errorResponse('INTERNAL_ERROR', '서버 오류가 발생했습니다', 500);
  }
}
