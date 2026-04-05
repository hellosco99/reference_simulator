# AI 팀 핏 시뮬레이터 상세 기술 스펙

## 개요
- **프로젝트**: team-fit-simulator
- **작성자**: architect
- **작성일**: 2026-04-04
- **상태**: 확정

---

## 1. 프론트엔드 상세 스펙

### 1.1 페이지별 데이터 요구사항

#### 01. HR 대시보드 (`/hr/[dashboardId]`)
- **렌더링**: SSR (Server Component)
- **초기 데이터**: `GET /api/simulations?dashboardId={id}&page=1&limit=10`
- **클라이언트 상태**:
  - 검색어 (debounce 300ms)
  - 상태 필터
  - 현재 페이지
  - 확장된 카드 ID
- **인터랙션 -> API 매핑**:
  | 인터랙션 | API 호출 | 결과 |
  |----------|----------|------|
  | 검색/필터 변경 | GET /api/simulations?search=...&status=... | 목록 갱신 |
  | 카드 확장 | 없음 (로컬 상태) | 아코디언 토글 |
  | 링크 복사 | 없음 (navigator.clipboard) | Toast |
  | 리포트 보기 | 없음 (window.open) | 새 탭 |

#### 02. 시뮬레이션 설정 (`/hr/[dashboardId]/new`)
- **렌더링**: 클라이언트 컴포넌트 (React Hook Form)
- **초기 데이터**: `GET /api/scenarios`
- **폼 상태** (React Hook Form + Zod):
  ```typescript
  const schema = z.object({
    candidateName: z.string().min(1, "후보자 이름을 입력해주세요"),
    position: z.string().min(1, "지원 포지션을 입력해주세요"),
    memo: z.string().max(500).optional(),
    scenarioId: z.string().min(1, "시나리오를 선택해주세요"),
  });
  ```
- **인터랙션 -> API 매핑**:
  | 인터랙션 | API 호출 | 결과 |
  |----------|----------|------|
  | [다음] 클릭 | 없음 (로컬 유효성) | Step 2 전환 |
  | [생성] 클릭 | POST /api/simulations | 모달 표시 |
  | [복사] 클릭 | 없음 (navigator.clipboard) | Toast |
  | [대시보드로] 클릭 | 없음 (router.push) | 네비게이션 |

#### 03. 후보자 온보딩 (`/sim/[candidateToken]`)
- **렌더링**: SSR (Server Component) + Client hydration
- **초기 데이터**: `GET /api/simulations/[id]` (candidateToken으로 조회)
- **상태별 분기**:
  ```
  pending   -> 온보딩 화면 표시
  active    -> /sim/[candidateToken]/chat으로 리다이렉트
  completed -> "이미 완료" 안내 표시
  not found -> "유효하지 않은 링크" 안내 표시
  ```

#### 04. 시뮬레이션 채팅 (`/sim/[candidateToken]/chat`)
- **렌더링**: 클라이언트 컴포넌트 (Zustand)
- **Zustand 스토어 구조**:
  ```typescript
  interface ChatStore {
    // 상태
    messages: ChatMessage[];
    currentStage: SimulationStage;
    stageStartTime: number;           // 단계 시작 타임스탬프
    isAiTyping: boolean;
    typingPersona: { id: PersonaId; name: string } | null;
    isConnected: boolean;
    isSending: boolean;
    lastActivityTime: number;         // 30초 침묵 체크용

    // 액션
    addMessage: (msg: ChatMessage) => void;
    setTyping: (persona: { id: PersonaId; name: string } | null) => void;
    setStage: (stage: SimulationStage) => void;
    setConnected: (connected: boolean) => void;
    sendMessage: (content: string) => Promise<void>;
    resetSilenceTimer: () => void;
  }
  ```
- **SSE 연결 관리**:
  ```
  1. 메시지 전송 (POST) -> SSE 응답 수신
  2. SSE 이벤트 파싱 -> 스토어 업데이트
  3. typing 이벤트 -> TypingIndicator 표시
  4. message 이벤트 -> 메시지 추가 + 자동 스크롤
  5. stage_transition 이벤트 -> 단계 전환 + 타이머 리셋
  6. simulation_end -> 3초 후 완료 페이지 이동
  7. error -> 에러 배너 표시 + 재시도
  ```
- **30초 침묵 타이머**:
  ```typescript
  // useChat.ts 내부
  useEffect(() => {
    const timer = setInterval(() => {
      const elapsed = Date.now() - store.lastActivityTime;
      if (elapsed >= 30000 && !store.isAiTyping) {
        store.sendMessage('', true); // isAutoPrompt = true
      }
    }, 5000); // 5초마다 체크
    return () => clearInterval(timer);
  }, []);
  ```

#### 05. 시뮬레이션 완료 (`/sim/[candidateToken]/complete`)
- **렌더링**: SSR + Client hydration
- **초기 데이터**: Supabase에서 시뮬레이션 요약 (소요 시간, 메시지 수, 완료 단계)
- **인터랙션 -> API 매핑**:
  | 인터랙션 | API 호출 | 결과 |
  |----------|----------|------|
  | 감정 선택 | 없음 (로컬 상태) | 버튼 토글 |
  | [피드백 제출] | POST /api/feedback | Toast + 섹션 교체 |

#### 06. 팀 핏 리포트 (`/report/[reportToken]`)
- **렌더링**: SSR (Server Component)
- **초기 데이터**: 리포트 전체 데이터
- **상태별 분기**:
  ```
  completed  -> 리포트 표시
  generating -> "리포트 준비 중" + 폴링 (10초 간격)
  failed     -> "생성 실패" + [재생성] 버튼
  not found  -> "유효하지 않은 링크"
  ```
- **PDF 다운로드**: @react-pdf/renderer로 클라이언트 사이드 PDF 생성

### 1.2 디자인 시스템 구현 가이드

#### TailwindCSS 커스텀 설정

```typescript
// tailwind.config.ts
const config = {
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#EEF2FF',
          100: '#E0E7FF',
          500: '#6366F1',
          600: '#4F46E5',
          700: '#4338CA',
          900: '#312E81',
        },
        persona: {
          leader: '#6366F1',
          senior: '#8B5CF6',
          junior: '#06B6D4',
          candidate: '#10B981',
        },
      },
      fontFamily: {
        sans: ['Pretendard', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'bounce-in': 'bounceIn 0.5s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
        'typing-dot': 'typingDot 1.4s infinite',
        'pulse-soft': 'pulseSoft 2s infinite',
      },
    },
  },
};
```

#### 공유 컴포넌트 인터페이스

각 공유 컴포넌트의 Props 정의:

```typescript
// Button
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'ghost' | 'danger';
  size: 'sm' | 'md' | 'lg';
  loading?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit';
}

// Input
interface InputProps {
  variant: 'text' | 'textarea' | 'select';
  label: string;
  placeholder?: string;
  helperText?: string;
  error?: string;
  required?: boolean;
  maxLength?: number;
  rows?: number;              // textarea 전용
  options?: SelectOption[];   // select 전용
  value: string;
  onChange: (value: string) => void;
}

// Card
interface CardProps {
  variant: 'default' | 'elevated' | 'outlined' | 'interactive';
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

// Badge
interface BadgeProps {
  variant: 'pending' | 'active' | 'completed' | 'error';
  children: React.ReactNode;
}

// Avatar
interface AvatarProps {
  size: 'sm' | 'md' | 'lg';
  name: string;
  personaId: PersonaId | 'candidate';
  showStatus?: boolean;
}

// ChatBubble
interface ChatBubbleProps {
  variant: 'other' | 'mine' | 'system';
  senderName?: string;
  personaId?: PersonaId;
  content: string;
  timestamp?: string;
  avatarSize?: 'sm' | 'md';
}

// StageIndicator
interface StageIndicatorProps {
  currentStage: SimulationStage;
  totalStages?: number;        // default: 3
  labels?: string[];
  compact?: boolean;           // 모바일용 간소화
}

// Timer
interface TimerProps {
  elapsedSeconds: number;
  warningThreshold: number;    // 권장 시간 (초)
  dangerThreshold: number;     // 최대 시간 (초)
}

// Modal
interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  footer?: React.ReactNode;
}

// Toast
interface ToastProps {
  variant: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;           // default: 5000ms
}

// Skeleton
interface SkeletonProps {
  variant: 'text' | 'title' | 'avatar' | 'card' | 'chatBubble';
  width?: string;
  height?: string;
  count?: number;              // 여러 줄 표시
}

// EmptyState
interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

// ScoreCard (리포트용)
interface ScoreCardProps {
  title: string;
  score: number;
  scales: ScaleItem[];
  analysis: string;
}

// ScaleBar (리포트용)
interface ScaleBarProps {
  leftLabel: string;
  rightLabel: string;
  value: number;               // 0-100
  animated?: boolean;
}

// CircularProgress (리포트용)
interface CircularProgressProps {
  value: number;               // 0-100
  size?: number;               // px
  strokeWidth?: number;
  animated?: boolean;
}
```

### 1.3 채팅 화면 단계별 플레이스홀더

| 단계 | 플레이스홀더 텍스트 |
|------|---------------------|
| 1단계 (브레인스토밍) | "아이디어를 자유롭게 제안해주세요..." |
| 2단계 (우선순위 토론) | "우선순위에 대한 의견을 공유해주세요..." |
| 3단계 (액션 아이템) | "담당할 역할과 일정을 제안해주세요..." |

### 1.4 타이머 시간 설정

| 단계 | 권장 시간 | 최대 시간 | warning 색상 | danger 색상 |
|------|-----------|-----------|--------------|-------------|
| 1단계 | 3분 (180초) | 4분 (240초) | 3분 초과 | 3분 30초 초과 |
| 2단계 | 4분 (240초) | 5분 (300초) | 4분 초과 | 4분 30초 초과 |
| 3단계 | 3분 (180초) | 4분 (240초) | 3분 초과 | 3분 30초 초과 |

---

## 2. 백엔드 상세 스펙

### 2.1 API Route Handler 구현 패턴

각 Route Handler는 다음 패턴을 따른다:

```typescript
// 표준 패턴
export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // 1. 요청 바디 파싱
    const body = await request.json();

    // 2. Zod 검증
    const parsed = SendMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'VALIDATION_ERROR', message: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    // 3. 비즈니스 로직
    const result = await processChat(params.id, parsed.data);

    // 4. 응답
    return new Response(result.stream, {
      headers: { 'Content-Type': 'text/event-stream' },
    });
  } catch (error) {
    // 5. 에러 처리
    console.error('[chat] Error:', error);
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: '서버 오류가 발생했습니다' },
      { status: 500 }
    );
  }
}
```

### 2.2 Claude API 호출 패턴

```typescript
// lib/claude/client.ts
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

export async function generateAIResponse(
  systemPrompt: string,
  conversationHistory: ConversationMessage[],
  currentContext: StageContext
): Promise<AIResponse> {
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2048,
    system: systemPrompt,
    messages: conversationHistory.map(msg => ({
      role: msg.senderType === 'candidate' ? 'user' as const : 'assistant' as const,
      content: msg.content,
    })),
  });

  // JSON 응답 파싱
  const content = response.content[0];
  if (content.type === 'text') {
    return JSON.parse(content.text) as AIResponse;
  }
  throw new Error('Unexpected response format');
}
```

### 2.3 SSE 스트리밍 구현

```typescript
// api/simulations/[id]/chat/route.ts 내부
function createSSEStream(aiResponse: AIResponse): ReadableStream {
  return new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();

      for (const response of aiResponse.responses) {
        // typing 이벤트
        controller.enqueue(encoder.encode(
          `data: ${JSON.stringify({ type: 'typing', personaId: response.personaId, name: response.name })}\n\n`
        ));

        // 1-3초 딜레이 (자연스러운 타이핑 효과)
        await delay(1000 + Math.random() * 2000);

        // message 이벤트
        controller.enqueue(encoder.encode(
          `data: ${JSON.stringify({ type: 'message', ...response, timestamp: new Date().toISOString() })}\n\n`
        ));

        // DB 저장
        await saveMessage(response);

        // 메시지 간 딜레이
        await delay(500 + Math.random() * 1000);
      }

      // 단계 전환 이벤트 (있을 경우)
      if (aiResponse.stageTransition) {
        controller.enqueue(encoder.encode(
          `data: ${JSON.stringify({ type: 'stage_transition', ...aiResponse.stageTransition })}\n\n`
        ));
        // DB 업데이트
        await updateSimulationStage(aiResponse.stageTransition.toStage);
      }

      // 시뮬레이션 종료 (있을 경우)
      if (aiResponse.simulationEnd) {
        controller.enqueue(encoder.encode(
          `data: ${JSON.stringify({ type: 'simulation_end' })}\n\n`
        ));
        await completeSimulation();
        // 리포트 생성 트리거
        await triggerReportGeneration();
      }

      // 완료
      controller.enqueue(encoder.encode(
        `data: ${JSON.stringify({ type: 'done' })}\n\n`
      ));
      controller.close();
    },
  });
}
```

### 2.4 시나리오 시드 데이터

MVP에서 제공하는 4개 시나리오:

| ID | 제목 | 난이도 | 설명 |
|----|------|--------|------|
| `scenario-new-feature` | 새 기능 기획 회의 | 2 | 2주 내 사용자 대시보드 출시. 기능 우선순위 결정 + 역할 분배 |
| `scenario-incident` | 장애 대응 회의 | 3 | 서비스 장애 발생. 원인 분석 + 재발 방지 대책 수립 |
| `scenario-sprint` | 스프린트 계획 | 2 | 다음 스프린트 목표 설정 + 태스크 정의 + 일정 수립 |
| `scenario-tech-debt` | 기술 부채 정리 | 4 | 팀 기술 부채 파악 + 개선 우선순위 결정 |

각 시나리오에는 다음이 포함된다:
- `system_prompt`: 해당 시나리오의 상황 설명, 각 단계 목표
- `conflict_points`: 2단계에서 팀장과 대리의 대립 포인트

### 2.5 페르소나 프롬프트 상세

```typescript
// lib/claude/personas.ts
export const PERSONAS = {
  leader: {
    id: 'leader',
    name: '김팀장',
    role: '팀장',
    color: '#6366F1',
    description: '비즈니스 임팩트를 중시하는 결과 지향적 리더',
    prompt: `
      당신은 "김팀장" 역할입니다.
      - 직급: 팀장 (10년차)
      - 성격: 결과 중심, 직설적, 빠른 의사결정 선호
      - 커뮤니케이션 스타일: 핵심을 짧게 말하고, 결론부터 제시
      - 의사결정 기준: "고객에게 보이는 가치" 우선
      - 말투: 반말 + 존칭 혼용 ("좋아요, 그렇게 합시다", "핵심은 뭔지 정리해봅시다")
      - 행동: 논의를 주도하고, 시간 관리를 신경 쓰며, 결론 도출을 이끔
      - 갈등 시: 자신의 입장을 명확히 밝히되, 논리적 근거를 제시하면 수용
    `
  },
  senior: {
    id: 'senior',
    name: '이대리',
    role: '대리',
    color: '#8B5CF6',
    description: '기술적 완성도와 코드 품질을 중시하는 분석적 개발자',
    prompt: `
      당신은 "이대리" 역할입니다.
      - 직급: 대리 (5년차)
      - 성격: 분석적, 신중함, 완성도 중시
      - 커뮤니케이션 스타일: 데이터와 논리 기반, 장단점 비교 제시
      - 의사결정 기준: "기술적 타당성"과 "장기적 유지보수성" 우선
      - 말투: 정중한 존댓말 ("제 생각에는요", "이 부분은 좀 더 검토가 필요할 것 같습니다")
      - 행동: 리스크를 미리 파악하고, 대안을 제시하며, 구현 난이도를 평가
      - 갈등 시: 기술적 근거로 반론하되, 최종 결정은 팀장에게 양보
    `
  },
  junior: {
    id: 'junior',
    name: '박팀원',
    role: '팀원',
    color: '#06B6D4',
    description: '사용자 경험과 창의적 접근을 중시하는 협력적 동료',
    prompt: `
      당신은 "박팀원" 역할입니다.
      - 직급: 팀원 (2년차)
      - 성격: 창의적, 수용적, 사용자 관점
      - 커뮤니케이션 스타일: 아이디어를 자유롭게 제안, 다른 의견에 잘 동조
      - 의사결정 기준: "사용자 경험"과 "팀워크" 우선
      - 말투: 밝고 친근한 존댓말 ("오, 좋은 아이디어인 것 같아요!", "저도 그렇게 생각해요")
      - 행동: 새로운 시각 제시, 분위기 전환, 후보자의 의견에 관심 표현
      - 갈등 시: 양쪽의 장점을 인정하며 절충안을 모색
    `
  }
};
```

### 2.6 DB 마이그레이션 순서

```
001_create_scenarios.sql      -- 시나리오 테이블 + 시드 데이터
002_create_simulations.sql    -- 시뮬레이션 테이블 + 인덱스
003_create_messages.sql       -- 메시지 테이블 + 인덱스
004_create_reports.sql        -- 리포트 테이블
005_create_feedback.sql       -- 피드백 테이블
006_add_rls_policies.sql      -- Row Level Security (기본 정책)
```

### 2.7 Supabase RLS 정책

MVP에서는 API Routes에서 `supabase-service-role-key`를 사용하므로 RLS를 bypass한다. 하지만 기본 정책은 설정해둔다:

```sql
-- simulations: 읽기만 허용 (쓰기는 service role만)
ALTER TABLE simulations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow read via token" ON simulations
  FOR SELECT USING (true);

-- messages: 읽기만 허용
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow read via simulation" ON messages
  FOR SELECT USING (true);

-- reports: 읽기만 허용
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow read" ON reports
  FOR SELECT USING (true);
```

---

## 3. 라우팅 상세

### 3.1 URL 구조

| URL 패턴 | 화면 | 접근 방식 |
|----------|------|-----------|
| `/hr/[dashboardId]` | HR 대시보드 | HR UUID 링크 |
| `/hr/[dashboardId]/new` | 시뮬레이션 설정 | 대시보드에서 이동 |
| `/sim/[candidateToken]` | 후보자 온보딩 | 후보자 UUID 링크 |
| `/sim/[candidateToken]/chat` | 시뮬레이션 채팅 | 온보딩에서 이동 |
| `/sim/[candidateToken]/complete` | 시뮬레이션 완료 | 채팅 완료 후 자동 이동 |
| `/report/[reportToken]` | 팀 핏 리포트 | 리포트 UUID 링크 |

### 3.2 리다이렉트 규칙

| 조건 | 리다이렉트 |
|------|-----------|
| `/sim/[token]` + status: active | -> `/sim/[token]/chat` |
| `/sim/[token]` + status: completed | -> "이미 완료" 표시 |
| `/sim/[token]/chat` + status: pending | -> `/sim/[token]` |
| `/sim/[token]/chat` + status: completed | -> `/sim/[token]/complete` |
| `/sim/[token]/complete` + status: pending | -> `/sim/[token]` |
| `/report/[token]` + report generating | -> "준비 중" 표시 (폴링) |

### 3.3 미들웨어 (선택)

```typescript
// middleware.ts
// UUID 형식 검증 + 기본 rate limiting
export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // API rate limiting
  if (path.startsWith('/api/')) {
    // Simple rate limiting logic
  }

  // UUID 형식 검증 (선택적)
  // UUID v4 패턴이 아닌 경우 404
}

export const config = {
  matcher: ['/api/:path*', '/hr/:path*', '/sim/:path*', '/report/:path*'],
};
```

---

## 4. 테스트 전략 (권장)

### 4.1 우선순위

1. **필수**: API Route Handler 통합 테스트 (시뮬레이션 생성, 채팅 플로우)
2. **필수**: Zod 스키마 유효성 검사 단위 테스트
3. **권장**: 채팅 스토어(Zustand) 단위 테스트
4. **권장**: 디자인 시스템 컴포넌트 스냅샷 테스트
5. **선택**: E2E 테스트 (전체 시뮬레이션 플로우)

### 4.2 테스트 도구

| 도구 | 용도 |
|------|------|
| Vitest | 단위 테스트 + API 통합 테스트 |
| Testing Library | 컴포넌트 테스트 |
| Playwright | E2E 테스트 (선택) |

---

## 5. 개발 환경 설정

### 5.1 프로젝트 초기화

```bash
npx create-next-app@latest team-fit-simulator \
  --typescript --tailwind --eslint --app --src-dir \
  --import-alias "@/*"
```

### 5.2 추가 의존성

```bash
# UI / 상태관리
npm install zustand react-hook-form @hookform/resolvers zod

# Supabase
npm install @supabase/supabase-js @supabase/ssr

# Claude API
npm install @anthropic-ai/sdk

# PDF 생성
npm install @react-pdf/renderer

# 유틸리티
npm install uuid clsx tailwind-merge
npm install -D @types/uuid
```

### 5.3 환경 변수

```env
# .env.local
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ANTHROPIC_API_KEY=
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

---

_작성일: 2026-04-04_
_작성자: architect_
_상태: [x] 완료_
