import { NextRequest } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase/server';
import { errorResponse, successResponse } from '@/lib/api-utils';
import { generateReport } from '@/lib/claude/client';
import { REPORT_SYSTEM_PROMPT, buildReportUserPrompt } from '@/lib/claude/report-prompt';
import { getScenarioById } from '@/lib/claude/scenarios';
import { checkRateLimit, getClientIP } from '@/lib/rate-limit';
import { RATE_LIMITS } from '@/lib/constants';
import { isValidUUID } from '@/lib/utils/uuid';
import type { ChatMessage } from '@/types/chat';

// ---------------------------------------------------------------------------
// POST /api/simulations/[id]/report - Generate report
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

    if (sim.status !== 'completed') {
      return errorResponse('SIMULATION_NOT_ACTIVE', '시뮬레이션이 완료되지 않았습니다', 409);
    }

    // Check if report already exists
    const { data: existingReport } = await supabase
      .from('reports')
      .select('id, status')
      .eq('simulation_id', id)
      .single();

    if (existingReport && existingReport.status === 'completed') {
      return successResponse({ reportId: existingReport.id, status: 'completed' });
    }

    if (existingReport && existingReport.status === 'generating') {
      return successResponse({ reportId: existingReport.id, status: 'generating' }, 202);
    }

    // Create or update report record
    let reportId: string;

    if (existingReport) {
      // Reset failed report
      await supabase
        .from('reports')
        .update({ status: 'generating' })
        .eq('id', existingReport.id);
      reportId = existingReport.id;
    } else {
      const { data: newReport, error: insertError } = await supabase
        .from('reports')
        .insert({
          simulation_id: id,
          overall_score: 0,
          summary: '',
          strengths: [],
          cautions: [],
          categories: [],
          highlights: [],
          status: 'generating',
        })
        .select('id')
        .single();

      if (insertError || !newReport) {
        console.error('[report/POST] Failed to create report record:', insertError);
        return errorResponse('INTERNAL_ERROR', '리포트 생성에 실패했습니다', 500);
      }

      reportId = newReport.id;
    }

    // Generate report async (fire-and-forget within the request)
    generateReportAsync(reportId, sim, supabase).catch((err) => {
      console.error('[report/POST] Async report generation failed:', err);
    });

    return successResponse({ reportId, status: 'generating' }, 202);
  } catch (err) {
    console.error('[report/POST] Error:', err);
    return errorResponse('INTERNAL_ERROR', '서버 오류가 발생했습니다', 500);
  }
}

// ---------------------------------------------------------------------------
// GET /api/simulations/[id]/report - Get report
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
    const rl = checkRateLimit(`GET:/api/simulations/${id}/report:${ip}`, RATE_LIMITS['GET /api']);
    if (!rl.allowed) {
      return errorResponse('RATE_LIMIT_EXCEEDED', '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.', 429);
    }

    const supabase = getSupabaseAdmin();

    // Fetch report
    const { data: report, error } = await supabase
      .from('reports')
      .select('*')
      .eq('simulation_id', id)
      .single();

    if (error || !report) {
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
        { status: 'failed', message: '리포트 생성에 실패했습니다. 재생성을 시도해주세요.' },
        200,
      );
    }

    // Fetch simulation for metadata
    const { data: sim } = await supabase
      .from('simulations')
      .select('*')
      .eq('id', id)
      .single();

    const scenario = sim ? getScenarioById(sim.scenario_id) : null;

    // Get message count
    const { count: messageCount } = await supabase
      .from('messages')
      .select('*', { count: 'exact', head: true })
      .eq('simulation_id', id);

    // Calculate duration
    let duration = 0;
    if (sim?.started_at && sim?.completed_at) {
      duration = Math.round(
        (new Date(sim.completed_at).getTime() - new Date(sim.started_at).getTime()) / 1000,
      );
    }

    return successResponse({
      id: report.id,
      simulationId: report.simulation_id,
      candidateName: sim?.candidate_name ?? '',
      position: sim?.position ?? '',
      scenarioTitle: scenario?.title ?? '',
      duration,
      messageCount: messageCount ?? 0,
      completedAt: sim?.completed_at ?? '',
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
    console.error('[report/GET] Error:', err);
    return errorResponse('INTERNAL_ERROR', '서버 오류가 발생했습니다', 500);
  }
}

// ---------------------------------------------------------------------------
// Async report generation
// ---------------------------------------------------------------------------
async function generateReportAsync(
  reportId: string,
  sim: Record<string, unknown>,
  supabase: ReturnType<typeof getSupabaseAdmin>,
) {
  try {
    console.log(`[report] Starting report generation for ${reportId}`);
    const startTime = Date.now();

    // Fetch all messages
    const { data: messages, error: msgError } = await supabase
      .from('messages')
      .select('*')
      .eq('simulation_id', sim.id)
      .order('created_at', { ascending: true });

    if (msgError || !messages || messages.length === 0) {
      throw new Error('No messages found for simulation');
    }

    const scenario = getScenarioById(sim.scenario_id as string);

    // Calculate duration
    let duration = 0;
    if (sim.started_at && sim.completed_at) {
      duration = Math.round(
        (new Date(sim.completed_at as string).getTime() -
          new Date(sim.started_at as string).getTime()) /
          1000,
      );
    }

    // Find stage transitions from system messages
    const stageTransitions = messages
      .filter((m: Record<string, unknown>) => m.sender_type === 'system')
      .map((m: Record<string, unknown>) => ({
        stage: m.stage as number,
        timestamp: m.created_at as string,
      }));

    // Map messages to ChatMessage type
    const chatMessages: ChatMessage[] = messages.map((m: Record<string, unknown>) => ({
      id: m.id as string,
      simulationId: m.simulation_id as string,
      senderType: m.sender_type as ChatMessage['senderType'],
      senderId: m.sender_id as ChatMessage['senderId'],
      senderName: m.sender_name as string | null,
      content: m.content as string,
      stage: m.stage as ChatMessage['stage'],
      createdAt: m.created_at as string,
    }));

    // Build prompt
    const userPrompt = buildReportUserPrompt({
      candidateName: sim.candidate_name as string,
      position: sim.position as string,
      scenarioTitle: scenario?.title ?? '',
      messages: chatMessages,
      duration,
      stageTransitions,
    });

    // Call Claude API
    const responseText = await generateReport(REPORT_SYSTEM_PROMPT, userPrompt);

    // Parse JSON response
    let jsonText = responseText.trim();
    const jsonMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonText = jsonMatch[1].trim();
    }

    const reportData = JSON.parse(jsonText);

    // Update report record
    await supabase
      .from('reports')
      .update({
        overall_score: reportData.overallScore,
        summary: reportData.summary,
        strengths: reportData.strengths,
        cautions: reportData.cautions,
        categories: reportData.categories,
        highlights: reportData.highlights,
        status: 'completed',
        generated_at: new Date().toISOString(),
      })
      .eq('id', reportId);

    const elapsed = Date.now() - startTime;
    console.log(`[report] Report ${reportId} generated successfully in ${elapsed}ms`);
  } catch (err) {
    console.error(`[report] Report generation failed for ${reportId}:`, err);

    // Mark as failed
    await supabase
      .from('reports')
      .update({ status: 'failed' })
      .eq('id', reportId);
  }
}
