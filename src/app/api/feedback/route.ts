import { NextRequest } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import { errorResponse, successResponse } from '@/lib/api-utils';
import { FeedbackSchema } from '@/lib/validations';
import { checkRateLimit, getClientIP } from '@/lib/rate-limit';
import { RATE_LIMITS } from '@/lib/constants';

// ---------------------------------------------------------------------------
// POST /api/feedback - Submit candidate feedback
// ---------------------------------------------------------------------------
export async function POST(request: NextRequest) {
  try {
    // Rate limit
    const ip = getClientIP(request);
    const rl = checkRateLimit(`POST:/api/feedback:${ip}`, RATE_LIMITS['GET /api']);
    if (!rl.allowed) {
      return errorResponse('RATE_LIMIT_EXCEEDED', '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.', 429);
    }

    // Parse body
    const body = await request.json();

    // Validate
    const parsed = FeedbackSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse('VALIDATION_ERROR', parsed.error.issues[0].message, 400);
    }

    const { simulationId, emotion, comment } = parsed.data;

    const supabase = getSupabaseAdmin();

    // Check simulation exists
    const { data: sim, error: simError } = await supabase
      .from('simulations')
      .select('id, status')
      .eq('id', simulationId)
      .single();

    if (simError || !sim) {
      return errorResponse('SIMULATION_NOT_FOUND', '시뮬레이션을 찾을 수 없습니다', 404);
    }

    // Check if feedback already exists
    const { data: existingFeedback } = await supabase
      .from('feedback')
      .select('id')
      .eq('simulation_id', simulationId)
      .limit(1)
      .single();

    if (existingFeedback) {
      // Update existing feedback
      await supabase
        .from('feedback')
        .update({
          emotion: emotion || null,
          comment: comment || null,
        })
        .eq('id', existingFeedback.id);
    } else {
      // Insert new feedback
      const { error: insertError } = await supabase.from('feedback').insert({
        simulation_id: simulationId,
        emotion: emotion || null,
        comment: comment || null,
      });

      if (insertError) {
        console.error('[feedback/POST] Supabase error:', insertError);
        return errorResponse('INTERNAL_ERROR', '피드백 제출에 실패했습니다', 500);
      }
    }

    return successResponse({ success: true }, 201);
  } catch (err) {
    console.error('[feedback/POST] Error:', err);
    return errorResponse('INTERNAL_ERROR', '서버 오류가 발생했습니다', 500);
  }
}
