# team-fit-simulator 상세 코드 리뷰

## 리뷰 개요
- **리뷰어**: reviewer
- **리뷰일**: 2026-04-04
- **대상**: 전체 MVP 구현 (Frontend + Backend + DB 스키마)
- **검토 파일 수**: ~70개 (TypeScript/TSX, SQL, CSS, Config)

## 요약
- CRITICAL: 2건
- WARNING: 7건
- SUGGESTION: 5건

---

## CRITICAL

### [CRITICAL-01] 리포트 조회 API 경로 불일치 (Frontend-Backend 간 404 발생)

- **파일**: `src/features/report/api.ts:6`
- **문제**: 프론트엔드에서 리포트를 조회할 때 `/api/report/${reportToken}` (단수)으로 호출하지만, 실제 백엔드 Route Handler는 `/api/reports/[id]/route.ts` (복수)에 정의되어 있다. 이로 인해 리포트 열람 페이지(06-report)가 항상 404를 반환하게 되어, HR/팀 리드가 리포트를 열람할 수 없다. 서비스의 최종 산출물인 리포트 열람이 불가능하므로 MVP 핵심 기능이 동작하지 않는 상태다.
- **수정안**:

```typescript
// 수정 전 (src/features/report/api.ts:6)
const res = await fetch(`${BASE_URL}/api/report/${reportToken}`);

// 수정 후
const res = await fetch(`${BASE_URL}/api/reports/${reportToken}`);
```

또는, 백엔드 라우트 디렉토리를 `/api/report/[id]/route.ts`로 변경하는 방법도 있으나, tech-spec.md의 API 설계서에는 `/api/report/[reportToken]`으로 명시되어 있으므로 tech-spec과 backend 모두 `/api/reports/`로 통일하는 것을 권장한다.

---

### [CRITICAL-02] 검색 쿼리의 Supabase PostgREST 인젝션 취약점

- **파일**: `src/app/api/simulations/route.ts:115`
- **문제**: 검색어(`search`)를 Supabase의 `.or()` 필터에 직접 문자열 보간으로 삽입하고 있다. PostgREST 필터 문법에서 `.`(마침표), `,`(쉼표), `(`(괄호) 등은 특수 의미를 가지므로, 공격자가 `search` 파라미터에 `%,id.eq.` 등을 입력하면 의도하지 않은 필터 조건을 주입하여 다른 대시보드의 시뮬레이션 데이터에 접근할 수 있다.

```typescript
// 현재 코드 (취약)
query = query.or(`candidate_name.ilike.%${search}%,position.ilike.%${search}%`);
```

- **수정안**:

```typescript
// 수정 후 - 특수 문자 이스케이프 처리
const sanitized = search.replace(/[%_\\.,()]/g, (c) => `\\${c}`);
query = query.or(
  `candidate_name.ilike.%${sanitized}%,position.ilike.%${sanitized}%`
);
```

또는 Supabase의 `.ilike()` 메서드를 개별적으로 사용하여 파라미터 바인딩을 활용:

```typescript
// 대안 - 개별 필터 체이닝
query = query.or(
  `candidate_name.ilike.%${encodeURIComponent(search)}%,position.ilike.%${encodeURIComponent(search)}%`
);
```

가장 안전한 방법은 Supabase RPC를 통해 서버 사이드에서 파라미터화된 쿼리를 실행하는 것이다.

---

## WARNING

### [WARNING-01] 시뮬레이션 상태 머신 검증 누락 (PATCH 엔드포인트)

- **파일**: `src/app/api/simulations/[id]/route.ts:87-174`
- **문제**: PATCH 엔드포인트에서 `completed` 상태인지만 확인하고 있으나, 상태 전이의 유효성을 검증하지 않는다. 예를 들어 `pending` 상태에서 바로 `completed`로 전환하거나, `active` 상태에서 다시 `active`로 전환하는 것이 허용된다. tech-spec.md에서는 `pending -> active -> completed`라는 순차적 상태 전이를 전제하고 있다.
- **수정안**:

```typescript
// PATCH 핸들러에 상태 머신 검증 추가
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
```

---

### [WARNING-02] 리포트 생성 이중 트리거 - 레이스 컨디션

- **파일**: `src/app/api/simulations/[id]/chat/route.ts:354`, `src/app/api/simulations/[id]/complete/route.ts:84`
- **문제**: 시뮬레이션 종료 시 리포트 생성이 두 곳에서 트리거된다: (1) chat route의 `simulationEnd` 이벤트 처리 시, (2) complete route 호출 시. 두 요청이 거의 동시에 실행되면 동일 시뮬레이션에 대해 리포트 생성이 2번 시도될 수 있다. report route에서 `existing report` 체크가 있긴 하지만, 두 요청이 동시에 도달하면 `reports` 테이블의 `simulation_id UNIQUE` 제약으로 인해 하나는 실패하고 에러 로그가 발생한다.
- **수정안**: 리포트 생성 트리거를 한 곳으로 통합하거나, report route의 INSERT에 `ON CONFLICT DO NOTHING` 패턴을 적용한다. 가장 깔끔한 해결은 chat route에서 `simulationEnd` 시 리포트 트리거를 제거하고, complete route에서만 트리거하는 것이다.

---

### [WARNING-03] N+1 쿼리 - 시뮬레이션 목록의 messageCount 조회

- **파일**: `src/app/api/simulations/route.ts:131-168`
- **문제**: GET /api/simulations 에서 시뮬레이션 목록 조회 후, 각 시뮬레이션마다 개별적으로 메시지 카운트를 조회하는 N+1 패턴이 존재한다. 목록이 10개일 때 총 11번의 DB 쿼리가 발생한다. 시뮬레이션이 많아지면 응답 시간이 선형으로 증가한다.
- **수정안**:

```sql
-- 메시지 카운트를 포함하는 단일 쿼리 (Supabase View 또는 RPC 활용)
SELECT s.*, COUNT(m.id) as message_count
FROM simulations s
LEFT JOIN messages m ON s.id = m.simulation_id
WHERE s.dashboard_id = $1
GROUP BY s.id
ORDER BY s.created_at DESC;
```

또는 Supabase의 `.select('*, messages(count)')` 관계 쿼리를 사용:

```typescript
const { data } = await supabase
  .from('simulations')
  .select('*, messages(count)')
  .eq('dashboard_id', dashboardId);
```

---

### [WARNING-04] useChat 훅의 store 참조로 인한 무한 재렌더링 가능성

- **파일**: `src/features/chat/hooks/useChat.ts:17, 69, 118`
- **문제**: `useCallback`의 의존성 배열에 `store` 객체 전체가 포함되어 있다. Zustand의 `useChatStore()` 호출은 매 렌더링마다 새로운 참조를 반환하지 않지만, `handleEvent`과 `sendMessage`의 `useCallback` 의존성에 `store`가 포함되어 있고, `useEffect`(silence timer)가 `sendMessage`에 의존하고 있다. store 상태 변경 시 `sendMessage` 참조가 갱신되고, 이로 인해 silence timer effect가 재실행되는 연쇄가 발생할 수 있다.
- **수정안**: store 메서드를 직접 구조분해하여 안정적인 참조를 사용하거나, Zustand의 `useStore.getState()`를 콜백 내에서 사용:

```typescript
// store 메서드는 Zustand에서 안정적 참조이므로 개별 선택
const addMessage = useChatStore((s) => s.addMessage);
const setTyping = useChatStore((s) => s.setTyping);
// ... 등
```

---

### [WARNING-05] 완료 페이지에서 메시지 수가 항상 0으로 표시

- **파일**: `src/app/sim/[candidateToken]/complete/page.tsx:56`
- **문제**: `messageCount`를 `0`으로 하드코딩하고 있으며, `// Will be computed server-side`라는 주석이 있지만 실제로 서버에서 받아오는 로직이 구현되어 있지 않다. 후보자 완료 화면의 참여 요약에 항상 "0개"가 표시된다.
- **수정안**: `GET /api/simulations/[id]` 응답에 `messageCount` 필드를 추가하거나, `POST /api/simulations/[id]/complete`의 응답(이미 `messageCount` 포함)을 활용하여 complete 페이지에서 해당 API를 호출한다.

---

### [WARNING-06] RLS 정책이 사실상 무효 (모든 테이블 SELECT public)

- **파일**: `supabase/migrations/006_add_rls_policies.sql`
- **문제**: 모든 테이블의 SELECT 정책이 `USING (true)`로 설정되어 있다. service-role key를 사용하는 API Route에서는 RLS가 바이패스되므로 이 정책은 anon key 사용 시에만 적용된다. 그런데 `src/lib/supabase/client.ts`에서 브라우저용 클라이언트(anon key)가 정의되어 있어, 만약 프론트엔드에서 직접 Supabase 쿼리를 실행할 경우 모든 데이터에 접근 가능해진다. MVP 수준에서는 수용 가능하나, 프론트엔드에서 Supabase 클라이언트를 직접 사용하지 않도록 주의해야 한다.
- **수정안**: MVP 이후 2차 릴리스에서 인증 시스템 도입 시 RLS 정책을 강화한다. 당장은 `src/lib/supabase/client.ts` 파일에 주석으로 경고를 추가하거나, 사용하지 않는다면 해당 파일을 삭제하는 것을 권장한다.

---

### [WARNING-07] In-memory Rate Limiter의 setInterval 메모리 누수 가능성

- **파일**: `src/lib/rate-limit.ts:15-24`
- **문제**: `setInterval`로 5분마다 만료 엔트리를 정리하지만, 서버리스 환경(Vercel)에서는 함수 인스턴스가 종료될 때 `clearInterval`이 호출되지 않는다. 또한 `typeof setInterval !== 'undefined'` 가드가 있지만, 서버리스 환경에서 cold start마다 새로운 interval이 생성될 수 있다. 인스턴스가 유지되는 warm 기간 동안 여러 interval이 중첩될 가능성이 있다.
- **수정안**: 정리 로직을 interval 대신 각 `checkRateLimit` 호출 시 lazy cleanup으로 변경:

```typescript
let lastCleanup = 0;
const CLEANUP_INTERVAL = 5 * 60 * 1000;

export function checkRateLimit(key: string, maxRequests: number): RateLimitResult {
  const now = Date.now();
  // Lazy cleanup
  if (now - lastCleanup > CLEANUP_INTERVAL) {
    for (const [k, entry] of store.entries()) {
      if (entry.resetAt <= now) store.delete(k);
    }
    lastCleanup = now;
  }
  // ... rest of logic
}
```

---

## SUGGESTION

### [SUGGESTION-01] 타입 안전성 강화 - `Record<string, unknown>` 대신 구체적 타입 사용

- **파일**: `src/app/api/simulations/[id]/report/route.ts:205`, `src/app/api/simulations/[id]/chat/route.ts:226`
- **제안**: `sim: Record<string, unknown>`으로 Supabase 쿼리 결과를 받고 있어, 이후 `sim.id as string`, `sim.candidate_name as string` 등의 타입 단언이 필요하다. Supabase의 자동 생성 타입(`supabase/types.ts`)을 사용하거나, 명시적 인터페이스를 정의하여 타입 안전성을 높이면 런타임 에러 가능성을 줄일 수 있다.

---

### [SUGGESTION-02] 에러 바운더리 컴포넌트 도입

- **파일**: 각 페이지 파일 전반
- **제안**: 현재 각 페이지에서 try-catch와 상태 기반으로 에러를 처리하고 있으나, 예상치 못한 런타임 에러(예: undefined 접근)가 발생하면 화면이 완전히 깨진다. Next.js의 `error.tsx` 또는 React Error Boundary를 도입하여 graceful degradation을 제공하는 것을 권장한다.

---

### [SUGGESTION-03] SVG 아이콘을 컴포넌트로 추출

- **파일**: 다수 페이지 (onboarding, complete, report, chat 등)
- **제안**: 동일한 SVG 아이콘(체크마크, 경고, X, 스피너)이 여러 파일에 인라인으로 반복 작성되어 있다. `src/components/ui/Icon.tsx`로 추출하면 일관성과 유지보수성이 향상된다.

---

### [SUGGESTION-04] API 응답 필드명 일관성 - simulations vs data

- **파일**: `src/app/api/simulations/route.ts:170-175`, `src/types/api.ts:7-12`
- **제안**: tech-spec.md에서는 목록 API 응답의 필드명이 `simulations`이지만, `PaginatedResponse<T>` 타입에서는 `data`로 정의되어 있다. 실제 구현은 `simulations`를 사용한다. 타입 정의와 실제 응답을 일치시키면 프론트엔드에서의 혼동을 줄일 수 있다.

---

### [SUGGESTION-05] StageIndicator 컴포넌트의 totalStages prop 미스매치

- **파일**: `src/features/simulation/components/SetupForm.tsx:122-125`
- **제안**: SetupForm에서 `StageIndicator`를 `totalStages={2}`로 사용하면서 `currentStage`를 `step as 1 | 2 | 3`으로 캐스팅하고 있다. StageIndicator가 시뮬레이션 3단계 표시와 설정 2단계 표시를 모두 지원하는 것은 좋지만, 타입 수준에서 더 명확하게 분리하면 혼동을 방지할 수 있다.

---

## 보안 체크리스트

- [x] SQL 인젝션 방지: Supabase ORM 사용으로 기본적 방어, 단 `.or()` 문자열 보간에 취약점 존재 (CRITICAL-02)
- [x] XSS 방지: React의 자동 이스케이프로 기본 방어, `dangerouslySetInnerHTML` 미사용
- [x] UUID 토큰 보안: `crypto.randomUUID()` 및 PostgreSQL `gen_random_uuid()` 사용, UUID v4 122비트 엔트로피 확보
- [x] 입력 유효성 검증: Zod 스키마 6개 정의, 서버 사이드 검증 적용
- [x] 환경 변수 관리: `.env.example` 존재, 민감 키는 `NEXT_PUBLIC_` 접두사 없음
- [x] 에러 메시지에 민감정보 미포함: 프로덕션에서 details 필드 숨김 (`NODE_ENV` 체크)
- [x] Rate limiting: 엔드포인트별 차등 제한 적용 (생성 10/분, 채팅 30/분, 조회 60/분)
- [ ] 미들웨어 UUID 검증: `/hr/` 경로에 대한 UUID 검증이 누락 (미들웨어에서 sim/report만 처리)

---

## 잘된 점

1. **체계적인 디렉토리 구조**: tech-spec.md의 설계를 충실히 반영한 모듈 구조 (`features/`, `components/`, `lib/`, `types/`). 관심사 분리가 명확하고 파일 위치를 예측하기 쉽다.

2. **타입 시스템 활용**: 공유 타입 정의(`src/types/`)를 프론트엔드와 백엔드가 함께 사용하여 API 계약의 타입 안전성을 확보했다. `ChatEvent`의 discriminated union 패턴이 특히 잘 설계되었다.

3. **Zod 기반 입력 검증**: 6개의 Zod 스키마가 서버 사이드에서 일관되게 적용되어 있으며, 한국어 에러 메시지가 사용자 친화적이다.

4. **SSE 구현의 완성도**: 채팅 API의 SSE 스트리밍이 typing -> message -> stage_transition -> done의 순서로 잘 구조화되어 있다. 프론트엔드의 SSE 파싱 로직도 buffer 기반으로 안정적이다.

5. **상태 관리 설계**: Zustand 스토어의 구조가 깔끔하고, 채팅/타이핑/단계/에러 상태가 명확히 분리되어 있다. 30초 침묵 타이머의 자동 프롬프트 구현도 기획 의도를 정확히 반영했다.

6. **AI 프롬프트 엔지니어링**: 시스템 프롬프트의 구조가 매우 체계적이다. 시나리오/페르소나/현재 상태/응답 규칙/포맷을 명확히 구분하여 AI 응답의 일관성을 높였다. 갈등 포인트를 2단계에만 주입하는 설계도 의도적이고 효과적이다.

7. **비동기 리포트 생성 패턴**: 후보자 완료 경험을 차단하지 않으면서 리포트를 백그라운드로 생성하고, 폴링 기반으로 상태를 확인하는 패턴이 UX 관점에서 적절하다.

8. **접근성 고려**: ARIA label, role, semantic HTML, 키보드 내비게이션, `prefers-reduced-motion` 등이 전반적으로 잘 적용되어 있다.

9. **에러 상태 UI**: 모든 페이지에서 로딩/에러/빈 상태/정상 상태의 4가지 UI를 구현하여, 네트워크 오류나 데이터 부재 시에도 사용자에게 명확한 피드백을 제공한다.

10. **DB 스키마 설계**: CHECK 제약 조건, 적절한 인덱스, ON DELETE CASCADE, updated_at 트리거 등이 잘 적용되어 있다. 4개 시나리오 시드 데이터의 ON CONFLICT 처리도 안전하다.

---

## 설계 준수도 (tech-spec.md 대비)

| 항목 | 준수 여부 | 비고 |
|------|-----------|------|
| 디렉토리 구조 | 완전 일치 | tech-spec.md의 구조를 정확히 따름 |
| API 엔드포인트 | 거의 일치 | `/api/simulations/[id]/complete` 추가됨 (tech-spec에 없음, 합리적 추가) |
| DB 스키마 | 완전 일치 | 5개 테이블 + RLS 정책 |
| 타입 정의 | 완전 일치 | discriminated union, interface 모두 일치 |
| AI 아키텍처 | 일치 | 단일 호출 + 멀티 페르소나 JSON 응답 |
| 스트리밍 방식 | 일치 | SSE (Server-Sent Events) |
| 단계 전환 방식 | 일치 | 서버 주도 + 시간 세이프가드 |
| 리포트 생성 | 일치 | 비동기 처리 + 폴링 |
| 환경 변수 | 일치 | .env.example에 5개 변수 정의 |

---

## 디자인 일치도 (design.md 대비)

| 화면 | 일치도 | 비고 |
|------|--------|------|
| 01. HR 대시보드 | 높음 | 검색, 필터, 카드 리스트, 페이지네이션, 4가지 상태 |
| 02. 시뮬레이션 설정 | 높음 | 2단계 폼, 시나리오 카드 셀렉트, 완료 모달 |
| 03. 후보자 온보딩 | 높음 | 환영/가이드/시나리오/팀원 소개, 확인 모달 |
| 04. 시뮬레이션 채팅 | 높음 | 채팅+사이드패널, 타이핑 인디케이터, 단계별 플레이스홀더 |
| 05. 시뮬레이션 완료 | 높음 | 요약/피드백, 바운스 애니메이션 |
| 06. 팀 핏 리포트 | 높음 | 종합/세부 스코어, 하이라이트, PDF, 면책 |
| 디자인 토큰 | 높음 | Primary Indigo, 페르소나별 색상, 타이포 체계 |
| 반응형 전략 | 높음 | Desktop/Tablet/Mobile 3단계 |

---

## 다음 단계

1. **CRITICAL 2건을 즉시 수정** (리포트 API 경로 불일치, 검색 쿼리 인젝션)
2. **WARNING 수정 후 재리뷰** 요청
3. 재리뷰 통과 후 배포 가능

리뷰 완료 후 director에게 결과를 전달하세요.
예: "director에게 team-fit-simulator의 리뷰가 완료되었다고 전달해줘. CRITICAL 2건 수정이 필요합니다."

---

_작성일: 2026-04-04_
_작성자: reviewer_
_상태: [x] 완료_
