import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let browserClient: SupabaseClient | null = null;

/**
 * Returns a Supabase client using the anon key for browser-side usage.
 *
 * ⚠️ WARNING: MVP의 RLS 정책이 모든 테이블에 SELECT public으로 설정되어 있으므로,
 * 이 클라이언트로 직접 Supabase 쿼리를 실행하면 모든 데이터에 접근 가능합니다.
 * 프론트엔드에서는 반드시 API Route를 통해 데이터를 조회하세요.
 * 인증 시스템 도입 후 RLS 정책을 강화해야 합니다.
 */
export function getSupabaseBrowser(): SupabaseClient {
  if (browserClient) return browserClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

  browserClient = createClient(url, anonKey);
  return browserClient;
}
