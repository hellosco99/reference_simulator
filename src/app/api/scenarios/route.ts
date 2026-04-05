import { NextRequest } from 'next/server';
import { successResponse, errorResponse } from '@/lib/api-utils';
import { getScenariosPublic } from '@/lib/claude/scenarios';
import { checkRateLimit, getClientIP } from '@/lib/rate-limit';
import { RATE_LIMITS } from '@/lib/constants';

// ---------------------------------------------------------------------------
// GET /api/scenarios - List available scenarios
// ---------------------------------------------------------------------------
export async function GET(request: NextRequest) {
  try {
    // Rate limit
    const ip = getClientIP(request);
    const rl = checkRateLimit(`GET:/api/scenarios:${ip}`, RATE_LIMITS['GET /api']);
    if (!rl.allowed) {
      return errorResponse('RATE_LIMIT_EXCEEDED', '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.', 429);
    }

    const scenarios = getScenariosPublic();

    return successResponse({ scenarios });
  } catch (err) {
    console.error('[scenarios/GET] Error:', err);
    return errorResponse('INTERNAL_ERROR', '서버 오류가 발생했습니다', 500);
  }
}
