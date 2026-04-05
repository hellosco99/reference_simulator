# AI 팀 핏 시뮬레이터 기술 스펙

## 개요
- **프로젝트**: team-fit-simulator
- **작성자**: architect
- **작성일**: 2026-04-04
- **상태**: [x] 완료

---

## 기술 스택

| 영역 | 기술 | 선택 근거 |
|------|------|-----------|
| Frontend | Next.js 14+ (App Router) | RSC 지원으로 초기 로딩 최적화, 라우팅 내장, Vercel 최적 배포 |
| Backend | Next.js API Routes (Route Handlers) | 별도 서버 없이 프론트와 동일 리포지토리에서 API 제공, 배포 단순화 |
| Database | Supabase (PostgreSQL) | 호스팅된 PostgreSQL + 실시간 구독 + REST API 자동 생성, MVP에 적합한 BaaS |
| AI | Claude API (claude-sonnet-4-20250514) | 페르소나 역할극 + 분석 리포트 생성에 필요한 고품질 추론 능력 |
| AI SDK | Anthropic TypeScript SDK | 스트리밍 응답 지원, TypeScript 네이티브 타입 제공 |
| Hosting | Vercel | Next.js 최적 호스팅, Edge Functions, 자동 프리뷰 배포 |
| Styling | TailwindCSS 3.4+ | 디자인 토큰 직접 매핑 가능, 유틸리티 기반 빠른 개발 |
| 상태관리 | Zustand | 채팅 상태 관리에 적합한 경량 상태관리, 보일러플레이트 최소화 |
| 폼 관리 | React Hook Form + Zod | 유효성 검사와 타입 안전성 동시 확보 |
| PDF 생성 | @react-pdf/renderer | 리포트 PDF 다운로드 기능, 서버사이드 렌더링 가능 |

---

## 시스템 아키텍처

```
[Browser]
    |
    v
[Vercel Edge Network]
    |
    v
[Next.js App Router]
    |
    +-- /hr/[dashboardId]           --> HR 대시보드
    +-- /hr/[dashboardId]/new       --> 시뮬레이션 설정
    +-- /sim/[candidateToken]       --> 후보자 온보딩 + 채팅 + 완료
    +-- /report/[reportToken]       --> 팀 핏 리포트
    |
    +-- /api/simulations            --> 시뮬레이션 CRUD
    +-- /api/simulations/[id]/chat  --> AI 대화 (스트리밍)
    +-- /api/simulations/[id]/report --> 리포트 생성
    +-- /api/feedback               --> 피드백 제출
    |
    v
[Supabase PostgreSQL]              --> 데이터 저장
    |
[Claude API]                       --> AI 대화 + 리포트 분석
```

### 모듈 구조

```
[Pages Layer]       화면 렌더링, 라우팅
      |
[Feature Modules]   비즈니스 로직 (시뮬레이션, 채팅, 리포트)
      |
[Shared Layer]      공유 컴포넌트, 타입, 유틸리티
      |
[API Layer]         Route Handlers, DB 접근, AI 연동
      |
[Infrastructure]    Supabase Client, Claude Client, 설정
```

---

## 디렉토리 구조

```
src/
├── app/                              # Next.js App Router
│   ├── layout.tsx                    # 루트 레이아웃 (Pretendard 폰트, 글로벌 프로바이더)
│   ├── page.tsx                      # 루트 리다이렉트
│   │
│   ├── hr/                           # HR 흐름
│   │   └── [dashboardId]/
│   │       ├── page.tsx              # 01. HR 대시보드
│   │       └── new/
│   │           └── page.tsx          # 02. 시뮬레이션 설정
│   │
│   ├── sim/                          # 후보자 흐름
│   │   └── [candidateToken]/
│   │       ├── page.tsx              # 03. 후보자 온보딩
│   │       ├── chat/
│   │       │   └── page.tsx          # 04. 시뮬레이션 채팅
│   │       └── complete/
│   │           └── page.tsx          # 05. 시뮬레이션 완료
│   │
│   ├── report/                       # 리포트 흐름
│   │   └── [reportToken]/
│   │       └── page.tsx              # 06. 팀 핏 리포트
│   │
│   └── api/                          # API Route Handlers
│       ├── simulations/
│       │   ├── route.ts              # POST: 시뮬레이션 생성, GET: 목록 조회
│       │   └── [id]/
│       │       ├── route.ts          # GET: 단건 조회, PATCH: 상태 업데이트
│       │       ├── chat/
│       │       │   └── route.ts      # POST: AI 대화 (스트리밍 응답)
│       │       └── report/
│       │           └── route.ts      # POST: 리포트 생성, GET: 리포트 조회
│       ├── scenarios/
│       │   └── route.ts              # GET: 시나리오 목록
│       └── feedback/
│           └── route.ts              # POST: 피드백 제출
│
├── features/                         # 기능별 모듈
│   ├── simulation/
│   │   ├── components/               # 시뮬레이션 관련 컴포넌트
│   │   │   ├── SimulationCard.tsx
│   │   │   ├── SimulationList.tsx
│   │   │   ├── ScenarioSelector.tsx
│   │   │   ├── SetupForm.tsx
│   │   │   └── CompletionModal.tsx
│   │   ├── hooks/
│   │   │   ├── useSimulations.ts     # 시뮬레이션 목록 조회
│   │   │   └── useCreateSimulation.ts
│   │   └── api.ts                    # API 호출 함수
│   │
│   ├── chat/
│   │   ├── components/
│   │   │   ├── ChatArea.tsx
│   │   │   ├── ChatBubble.tsx
│   │   │   ├── ChatInput.tsx
│   │   │   ├── SystemMessage.tsx
│   │   │   ├── TypingIndicator.tsx
│   │   │   └── SidePanel.tsx
│   │   ├── hooks/
│   │   │   └── useChat.ts            # 채팅 상태 관리 + AI 통신
│   │   ├── store.ts                  # Zustand 채팅 스토어
│   │   └── api.ts
│   │
│   ├── report/
│   │   ├── components/
│   │   │   ├── OverallScore.tsx
│   │   │   ├── CircularProgress.tsx
│   │   │   ├── ScoreCard.tsx
│   │   │   ├── ScaleBar.tsx
│   │   │   ├── HighlightSection.tsx
│   │   │   └── ReportPDF.tsx         # PDF 렌더링 컴포넌트
│   │   ├── hooks/
│   │   │   └── useReport.ts
│   │   └── api.ts
│   │
│   └── onboarding/
│       ├── components/
│       │   ├── GreetingSection.tsx
│       │   ├── GuideSteps.tsx
│       │   ├── ScenarioPreview.tsx
│       │   └── TeamIntro.tsx
│       └── hooks/
│           └── useSimulationInfo.ts
│
├── components/                       # 공유 UI 컴포넌트 (디자인 시스템)
│   ├── ui/
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Card.tsx
│   │   ├── Badge.tsx
│   │   ├── Avatar.tsx
│   │   ├── Modal.tsx
│   │   ├── Toast.tsx
│   │   ├── Skeleton.tsx
│   │   ├── EmptyState.tsx
│   │   ├── StageIndicator.tsx
│   │   └── Timer.tsx
│   └── layout/
│       ├── Header.tsx
│       └── PageContainer.tsx
│
├── lib/                              # 인프라 / 유틸리티
│   ├── supabase/
│   │   ├── client.ts                 # 브라우저용 Supabase 클라이언트
│   │   ├── server.ts                 # 서버용 Supabase 클라이언트
│   │   └── types.ts                  # Supabase 자동 생성 타입
│   ├── claude/
│   │   ├── client.ts                 # Anthropic SDK 클라이언트
│   │   ├── personas.ts              # AI 페르소나 프롬프트 정의
│   │   ├── scenarios.ts             # 시나리오별 시스템 프롬프트
│   │   └── report-prompt.ts         # 리포트 생성 프롬프트
│   ├── utils/
│   │   ├── uuid.ts                  # UUID 생성 유틸리티
│   │   ├── format.ts                # 날짜, 시간 포맷
│   │   └── clipboard.ts            # 클립보드 복사
│   └── constants.ts                 # 전역 상수 (시간 제한 등)
│
└── types/                           # 공유 타입 정의
    ├── simulation.ts
    ├── chat.ts
    ├── report.ts
    ├── scenario.ts
    └── api.ts
```

---

## API 설계

### 시뮬레이션 관리

#### POST /api/simulations
시뮬레이션 생성. 후보자 토큰과 리포트 토큰을 발급한다.

- Request:
```json
{
  "candidateName": "이진수",
  "position": "프론트엔드 개발자",
  "memo": "3년차, React 경험 풍부",
  "scenarioId": "scenario-new-feature",
  "dashboardId": "uuid-dashboard-token"
}
```

- Response (201):
```json
{
  "id": "uuid-simulation-id",
  "candidateToken": "uuid-candidate-token",
  "reportToken": "uuid-report-token",
  "candidateUrl": "https://domain/sim/uuid-candidate-token",
  "reportUrl": "https://domain/report/uuid-report-token",
  "status": "pending",
  "createdAt": "2026-04-04T10:00:00Z"
}
```

- Error (400): `{ "error": "VALIDATION_ERROR", "message": "후보자 이름을 입력해주세요" }`
- Error (404): `{ "error": "DASHBOARD_NOT_FOUND", "message": "유효하지 않은 대시보드입니다" }`

#### GET /api/simulations?dashboardId={id}&status={status}&search={query}&page={n}&limit={n}
대시보드별 시뮬레이션 목록 조회.

- Response (200):
```json
{
  "simulations": [
    {
      "id": "uuid",
      "candidateName": "이진수",
      "position": "프론트엔드 개발자",
      "scenarioTitle": "새 기능 기획 회의",
      "status": "completed",
      "candidateToken": "uuid-candidate-token",
      "reportToken": "uuid-report-token",
      "currentStage": 3,
      "duration": 572,
      "messageCount": 14,
      "createdAt": "2026-04-04T10:00:00Z",
      "completedAt": "2026-04-04T10:09:32Z"
    }
  ],
  "total": 15,
  "page": 1,
  "limit": 10
}
```

#### GET /api/simulations/[id]
시뮬레이션 단건 조회 (온보딩 화면에서 시뮬레이션 정보 표시용).

- Response (200):
```json
{
  "id": "uuid",
  "candidateName": "이진수",
  "position": "프론트엔드 개발자",
  "scenario": {
    "id": "scenario-new-feature",
    "title": "새 기능 기획 회의",
    "description": "2주 내 사용자 대시보드를 출시해야 합니다...",
    "difficulty": 2
  },
  "personas": [
    { "id": "leader", "name": "김팀장", "role": "팀장", "description": "비즈니스 임팩트를 중시하는 결과 지향적 리더" },
    { "id": "senior", "name": "이대리", "role": "대리", "description": "기술적 완성도와 코드 품질을 중시하는 분석적 개발자" },
    { "id": "junior", "name": "박팀원", "role": "팀원", "description": "사용자 경험과 창의적 접근을 중시하는 협력적 동료" }
  ],
  "status": "pending",
  "currentStage": null
}
```

- Error (404): `{ "error": "SIMULATION_NOT_FOUND" }`

#### PATCH /api/simulations/[id]
시뮬레이션 상태 업데이트 (시작, 단계 전환, 완료).

- Request:
```json
{
  "status": "active",
  "currentStage": 1
}
```

- Response (200): 업데이트된 시뮬레이션 객체

### AI 대화

#### POST /api/simulations/[id]/chat
AI 팀원 응답 요청. Server-Sent Events (SSE)로 스트리밍 응답.

- Request:
```json
{
  "message": "기존 데이터를 보면서 동시에 핵심 지표를 정하면 효율적일 것 같아요.",
  "stage": 1,
  "isAutoPrompt": false
}
```

- Response (200): `Content-Type: text/event-stream`
```
data: {"type":"typing","personaId":"leader","name":"김팀장"}

data: {"type":"message","personaId":"leader","name":"김팀장","content":"좋은 의견이에요. 병렬로 진행하면...","timestamp":"2026-04-04T10:03:15Z"}

data: {"type":"typing","personaId":"senior","name":"이대리"}

data: {"type":"message","personaId":"senior","name":"이대리","content":"동의합니다. 다만 데이터 분석의 범위를...","timestamp":"2026-04-04T10:03:18Z"}

data: {"type":"stage_transition","fromStage":1,"toStage":2,"triggeredBy":"leader","reason":"time_based"}

data: {"type":"system","content":"2단계: 우선순위 토론이 시작됩니다"}

data: {"type":"done"}
```

- Error (409): `{ "error": "SIMULATION_ALREADY_COMPLETED" }`

### 리포트

#### POST /api/simulations/[id]/report
시뮬레이션 완료 후 리포트 생성 (백그라운드 처리).

- Response (202):
```json
{
  "reportId": "uuid-report-id",
  "status": "generating"
}
```

#### GET /api/simulations/[id]/report 또는 GET /api/report/[reportToken]
리포트 조회.

- Response (200):
```json
{
  "id": "uuid-report-id",
  "simulationId": "uuid-simulation-id",
  "candidateName": "이진수",
  "position": "프론트엔드 개발자",
  "scenarioTitle": "새 기능 기획 회의",
  "duration": 572,
  "messageCount": 14,
  "completedAt": "2026-04-04T10:09:32Z",
  "overallScore": 78,
  "summary": "논리적이고 체계적인 의사소통을 바탕으로 팀에 안정적으로 기여할 수 있는 후보자입니다",
  "strengths": ["논리적 근거를 들어 설득", "기술적 타당성 검토 꼼꼼", "구체적 일정 제안 능력"],
  "cautions": ["의견 충돌 시 다소 소극적", "감정적 설득보다 논리에 의존하는 경향"],
  "categories": [
    {
      "name": "커뮤니케이션 스타일",
      "score": 82,
      "scales": [
        { "leftLabel": "주도형", "rightLabel": "협력형", "value": 70 },
        { "leftLabel": "직접적", "rightLabel": "우회적", "value": 60 },
        { "leftLabel": "간결함", "rightLabel": "상세함", "value": 40 }
      ],
      "analysis": "논리적 근거를 기반으로 자신의 의견을 명확히 전달하는 스타일..."
    },
    {
      "name": "문제해결 방식",
      "score": 75,
      "scales": [
        { "leftLabel": "논리적", "rightLabel": "창의적", "value": 80 },
        { "leftLabel": "계획적", "rightLabel": "즉흥적", "value": 75 },
        { "leftLabel": "신중함", "rightLabel": "과감함", "value": 65 }
      ],
      "analysis": "기존 데이터 분석을 우선시하며, 단계적으로 접근하는 방식..."
    },
    {
      "name": "갈등 대응 패턴",
      "score": 71,
      "scales": [
        { "leftLabel": "회피", "rightLabel": "직면", "value": 20 },
        { "leftLabel": "타협", "rightLabel": "고수", "value": 50 },
        { "leftLabel": "설득", "rightLabel": "수용", "value": 75 }
      ],
      "analysis": "의견 충돌 시 상대방의 입장을 먼저 인정한 후..."
    },
    {
      "name": "리더십/팔로워십",
      "score": 80,
      "scales": [
        { "leftLabel": "주도", "rightLabel": "지원", "value": 60 },
        { "leftLabel": "독립", "rightLabel": "협력", "value": 65 },
        { "leftLabel": "전략", "rightLabel": "실행", "value": 70 }
      ],
      "analysis": "팀장의 방향을 존중하면서도 기술적 관점에서..."
    }
  ],
  "highlights": [
    {
      "stage": 1,
      "stageTitle": "브레인스토밍",
      "context": "팀장이 핵심 지표를 먼저 정하자고 제안",
      "quote": "기존 데이터를 보면서 동시에 핵심 지표를 정하면 효율적일 것 같아요...",
      "analysis": "두 의견을 조합한 절충안 제시. 시간 제약을 인식하고 실행 가능한 대안을 도출하는 능력 확인됨"
    }
  ],
  "generatedAt": "2026-04-04T10:10:05Z"
}
```

- Response (202 - 아직 생성 중):
```json
{
  "status": "generating",
  "message": "리포트를 생성 중입니다. 잠시 후 다시 시도해주세요."
}
```

### 시나리오

#### GET /api/scenarios
사전 정의된 시나리오 목록 조회.

- Response (200):
```json
{
  "scenarios": [
    {
      "id": "scenario-new-feature",
      "title": "새 기능 기획 회의",
      "description": "2주 내 사용자 대시보드를 출시해야 합니다. 기능 우선순위를 정하고 역할을 분배하세요.",
      "difficulty": 2,
      "estimatedMinutes": 10
    }
  ]
}
```

### 피드백

#### POST /api/feedback
시뮬레이션 완료 후 후보자 피드백 제출.

- Request:
```json
{
  "simulationId": "uuid-simulation-id",
  "emotion": "good",
  "comment": "재미있었습니다"
}
```

- Response (201): `{ "success": true }`

---

## DB 스키마

### simulations
| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | uuid | PK, DEFAULT gen_random_uuid() | 시뮬레이션 고유 ID |
| dashboard_id | uuid | NOT NULL, INDEX | HR 대시보드 식별자 |
| candidate_token | uuid | UNIQUE, NOT NULL, DEFAULT gen_random_uuid() | 후보자 접근 토큰 |
| report_token | uuid | UNIQUE, NOT NULL, DEFAULT gen_random_uuid() | 리포트 접근 토큰 |
| candidate_name | varchar(100) | NOT NULL | 후보자 이름 |
| position | varchar(200) | NOT NULL | 지원 포지션 |
| memo | text | NULL | HR 메모 |
| scenario_id | varchar(50) | NOT NULL | 시나리오 ID |
| status | varchar(20) | NOT NULL, DEFAULT 'pending' | pending / active / completed |
| current_stage | smallint | NULL | 현재 단계 (1, 2, 3) |
| started_at | timestamptz | NULL | 시뮬레이션 시작 시각 |
| completed_at | timestamptz | NULL | 시뮬레이션 완료 시각 |
| created_at | timestamptz | NOT NULL, DEFAULT now() | 생성일시 |
| updated_at | timestamptz | NOT NULL, DEFAULT now() | 수정일시 |

### messages
| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | uuid | PK, DEFAULT gen_random_uuid() | 메시지 고유 ID |
| simulation_id | uuid | NOT NULL, FK -> simulations.id, INDEX | 시뮬레이션 ID |
| sender_type | varchar(20) | NOT NULL | candidate / ai / system |
| sender_id | varchar(20) | NULL | AI: leader / senior / junior, system: null |
| sender_name | varchar(50) | NULL | 표시 이름 |
| content | text | NOT NULL | 메시지 내용 |
| stage | smallint | NOT NULL | 메시지가 속한 단계 (1, 2, 3) |
| created_at | timestamptz | NOT NULL, DEFAULT now() | 전송 시각 |

### reports
| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | uuid | PK, DEFAULT gen_random_uuid() | 리포트 고유 ID |
| simulation_id | uuid | NOT NULL, UNIQUE, FK -> simulations.id | 시뮬레이션 ID |
| overall_score | smallint | NOT NULL | 종합 점수 (0-100) |
| summary | text | NOT NULL | 한줄 요약 |
| strengths | jsonb | NOT NULL | 강점 배열 |
| cautions | jsonb | NOT NULL | 주의 포인트 배열 |
| categories | jsonb | NOT NULL | 세부 영역 분석 (4개 카테고리) |
| highlights | jsonb | NOT NULL | 주요 대화 하이라이트 |
| status | varchar(20) | NOT NULL, DEFAULT 'generating' | generating / completed / failed |
| generated_at | timestamptz | NULL | 생성 완료 시각 |
| created_at | timestamptz | NOT NULL, DEFAULT now() | 생성일시 |

### feedback
| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | uuid | PK, DEFAULT gen_random_uuid() | 피드백 고유 ID |
| simulation_id | uuid | NOT NULL, FK -> simulations.id | 시뮬레이션 ID |
| emotion | varchar(20) | NULL | good / neutral / bad |
| comment | text | NULL | 추가 의견 (최대 500자) |
| created_at | timestamptz | NOT NULL, DEFAULT now() | 제출일시 |

### scenarios (시드 데이터 테이블)
| 컬럼 | 타입 | 제약 | 설명 |
|------|------|------|------|
| id | varchar(50) | PK | 시나리오 식별자 |
| title | varchar(200) | NOT NULL | 시나리오 제목 |
| description | text | NOT NULL | 시나리오 설명 |
| difficulty | smallint | NOT NULL | 난이도 (1-5) |
| estimated_minutes | smallint | NOT NULL, DEFAULT 10 | 예상 소요 시간 |
| system_prompt | text | NOT NULL | AI 시스템 프롬프트 |
| conflict_points | jsonb | NOT NULL | 2단계 갈등 포인트 정의 |
| is_active | boolean | NOT NULL, DEFAULT true | 활성화 여부 |

---

## 타입 정의

```typescript
// types/simulation.ts
export type SimulationStatus = 'pending' | 'active' | 'completed';
export type SimulationStage = 1 | 2 | 3;

export interface Simulation {
  id: string;
  dashboardId: string;
  candidateToken: string;
  reportToken: string;
  candidateName: string;
  position: string;
  memo: string | null;
  scenarioId: string;
  status: SimulationStatus;
  currentStage: SimulationStage | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
}

export interface SimulationListItem extends Simulation {
  scenarioTitle: string;
  duration: number | null;       // 초 단위
  messageCount: number;
}

export interface SimulationDetail extends Simulation {
  scenario: Scenario;
  personas: Persona[];
}

export interface CreateSimulationRequest {
  candidateName: string;
  position: string;
  memo?: string;
  scenarioId: string;
  dashboardId: string;
}

export interface CreateSimulationResponse {
  id: string;
  candidateToken: string;
  reportToken: string;
  candidateUrl: string;
  reportUrl: string;
  status: SimulationStatus;
  createdAt: string;
}

// types/chat.ts
export type SenderType = 'candidate' | 'ai' | 'system';
export type PersonaId = 'leader' | 'senior' | 'junior';

export interface ChatMessage {
  id: string;
  simulationId: string;
  senderType: SenderType;
  senderId: PersonaId | null;
  senderName: string | null;
  content: string;
  stage: SimulationStage;
  createdAt: string;
}

export interface SendMessageRequest {
  message: string;
  stage: SimulationStage;
  isAutoPrompt: boolean;        // 30초 침묵 시 자동 프롬프트 여부
}

// SSE 이벤트 타입
export type ChatEvent =
  | { type: 'typing'; personaId: PersonaId; name: string }
  | { type: 'message'; personaId: PersonaId; name: string; content: string; timestamp: string }
  | { type: 'stage_transition'; fromStage: SimulationStage; toStage: SimulationStage; triggeredBy: PersonaId; reason: 'natural' | 'time_based' }
  | { type: 'system'; content: string }
  | { type: 'simulation_end' }
  | { type: 'done' }
  | { type: 'error'; message: string };

// types/report.ts
export type ReportStatus = 'generating' | 'completed' | 'failed';

export interface ScaleItem {
  leftLabel: string;
  rightLabel: string;
  value: number;                 // 0-100, 50이 중립
}

export interface ReportCategory {
  name: string;
  score: number;
  scales: ScaleItem[];
  analysis: string;
}

export interface ReportHighlight {
  stage: SimulationStage;
  stageTitle: string;
  context: string;
  quote: string;
  analysis: string;
}

export interface Report {
  id: string;
  simulationId: string;
  candidateName: string;
  position: string;
  scenarioTitle: string;
  duration: number;
  messageCount: number;
  completedAt: string;
  overallScore: number;
  summary: string;
  strengths: string[];
  cautions: string[];
  categories: ReportCategory[];
  highlights: ReportHighlight[];
  status: ReportStatus;
  generatedAt: string | null;
}

// types/scenario.ts
export interface Scenario {
  id: string;
  title: string;
  description: string;
  difficulty: number;
  estimatedMinutes: number;
}

export interface Persona {
  id: PersonaId;
  name: string;
  role: string;
  description: string;
  color: string;                // 디자인 토큰 참조
}

// types/api.ts
export interface ApiError {
  error: string;
  message: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export type EmotionType = 'good' | 'neutral' | 'bad';

export interface FeedbackRequest {
  simulationId: string;
  emotion?: EmotionType;
  comment?: string;
}
```

---

## 핵심 설계 결정

### 1. AI 대화 아키텍처: 단일 Claude 호출 + 멀티 페르소나 응답

Claude API에 하나의 시스템 프롬프트로 3명의 페르소나를 정의하고, 한 번의 호출에서 여러 캐릭터의 응답을 구조화된 JSON으로 받는다. 각 페르소나별로 별도 API를 호출하지 않는다.

- **근거**: 페르소나별 개별 호출(3회)은 지연 시간이 3배가 되어 채팅 UX가 크게 저하된다. 단일 호출로 전체 대화 맥락을 유지하면서 여러 캐릭터 응답을 한번에 받으면 응답 속도와 맥락 일관성을 동시에 확보할 수 있다.
- **구현**: 응답을 JSON 배열로 받아 프론트엔드에서 SSE 이벤트로 순차 전송하되, 각 메시지 사이에 1-3초 딜레이를 넣어 자연스러운 타이핑 효과를 연출한다.

### 2. 채팅 스트리밍: Server-Sent Events (SSE)

WebSocket 대신 SSE를 사용한다.

- **근거**: 양방향 통신이 불필요하다 (후보자 -> 서버는 일반 POST, 서버 -> 후보자만 스트리밍). SSE는 Vercel Serverless Functions에서 네이티브 지원되고, WebSocket보다 인프라 복잡도가 낮다. 연결 끊김 시 자동 재연결이 내장되어 있다.
- **대안**: WebSocket (양방향이나 Vercel에서 제약), Long Polling (지연 큼)

### 3. 단계 전환: 서버 주도 + 시간 세이프가드

단계 전환 로직은 서버에서 판단한다. AI 응답 생성 시 현재 단계의 경과 시간을 체크하여, 최대 시간 초과 시 AI 팀장의 전환 멘트를 포함한 응답을 생성한다.

- **근거**: 클라이언트에서 타이머로 전환하면 AI 대화 흐름이 끊긴다. 서버에서 AI 응답 생성 시 단계 전환을 자연스럽게 녹이면 대화 맥락이 유지된다.
- **시간 설정**: 1단계 권장 3분/최대 4분, 2단계 권장 4분/최대 5분, 3단계 권장 3분/최대 4분

### 4. 리포트 생성: 비동기 처리

시뮬레이션 완료 즉시 리포트 생성 API를 호출하되, 생성 완료를 기다리지 않고 후보자에게 완료 화면을 먼저 보여준다. HR/팀 리드가 리포트 링크에 접속하면 생성 상태를 확인하고, 미완료 시 "준비 중" 화면을 표시한다.

- **근거**: 전체 대화 로그를 분석하는 Claude API 호출은 10-30초 소요될 수 있다. 후보자의 완료 경험을 지연시키지 않으면서, 리포트는 HR이 열람하는 시점(보통 시뮬레이션 완료 후 수분~수시간 뒤)까지 충분히 생성된다.

### 5. UUID 링크 보안 전략

대시보드, 후보자, 리포트 각각에 별도 UUID 토큰을 발급한다. UUID v4의 무작위성(122비트 엔트로피)으로 추측 공격을 방지한다.

- **근거**: MVP에서 인증 없이 보안을 확보하는 실용적 방법. 링크 노출 리스크는 존재하나, 기획서에서 "개인정보가 아닌 행동 분석 데이터이므로 MVP 수준에서 수용 가능"으로 판단했다.
- **추가 보호**: Rate Limiting (API별 분당 60회), 시뮬레이션 1회 완료 후 candidateToken 재사용 차단

---

## 개발 작업 배정

### Frontend 담당 범위

- **디렉토리**: `src/app/`, `src/features/`, `src/components/`
- **주요 파일**:
  - 6개 페이지 (app/hr/, app/sim/, app/report/)
  - 디자인 시스템 컴포넌트 (components/ui/ 12개)
  - 기능 컴포넌트 (features/ 4개 모듈)
  - Zustand 채팅 스토어 (features/chat/store.ts)
- **의존 인터페이스**:
  - Backend API 엔드포인트 (위 API 설계 문서)
  - `src/types/` 공유 타입 정의
- **제공 인터페이스**:
  - 없음 (페이지/컴포넌트는 최종 소비자)
- **완료 기준**:
  - 6개 화면이 디자인 스펙대로 렌더링된다
  - 반응형 (Desktop/Tablet/Mobile) 대응 완료
  - 채팅 화면에서 SSE 수신 + 타이핑 인디케이터 + 자동 스크롤 동작
  - 30초 침묵 시 자동 프롬프트 전송
  - 단계 전환 시 StageIndicator + 타이머 리셋 + 시스템 메시지 표시
  - 폼 유효성 검사 (시뮬레이션 생성 폼)
  - 클립보드 복사 + Toast 알림 동작
  - 로딩/에러/빈 상태 모두 구현
  - WCAG 2.1 AA 접근성 기준 충족

### Backend 담당 범위

- **디렉토리**: `src/app/api/`, `src/lib/`, `src/types/`
- **주요 파일**:
  - API Route Handlers (api/simulations/, api/scenarios/, api/feedback/)
  - Supabase 클라이언트 + 서버 헬퍼 (lib/supabase/)
  - Claude 클라이언트 + 프롬프트 (lib/claude/)
  - 공유 타입 정의 (types/)
  - DB 마이그레이션 스크립트 (supabase/migrations/)
  - 시나리오 시드 데이터
- **의존 인터페이스**:
  - Supabase 프로젝트 (환경 변수: SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY)
  - Claude API (환경 변수: ANTHROPIC_API_KEY)
- **제공 인터페이스**:
  - REST API 엔드포인트 (위 API 설계 문서)
  - `src/types/` 공유 타입 정의 (Frontend와 공유)
  - DB 스키마 + 마이그레이션
- **완료 기준**:
  - 모든 API 엔드포인트가 설계대로 동작한다
  - 시뮬레이션 생성 시 UUID 토큰 3종(dashboard, candidate, report) 발급
  - AI 대화 API가 3명의 페르소나 응답을 SSE로 스트리밍한다
  - 30초 침묵 자동 프롬프트 트리거 로직 구현
  - 단계 전환 로직 (시간 기반 세이프가드 포함) 동작
  - 리포트 생성 API가 대화 로그를 분석하여 정량+정성 리포트를 생성한다
  - DB 마이그레이션이 깔끔하게 실행된다
  - 4개 시나리오 시드 데이터 입력
  - API 에러 응답이 일관된 형식이다
  - Rate Limiting 적용 (분당 60회)

### 공유 코드 소유권

| 파일/디렉토리 | 소유자 | 변경 프로세스 |
|---------------|--------|--------------|
| `src/types/` | Backend (초기 작성), 양팀 공유 | 타입 변경 시 양팀 합의 필요 |
| `src/lib/constants.ts` | Backend | 상수 추가 시 PR 리뷰 |
| `src/lib/utils/` | 작성자 | 기존 유틸 수정 시 PR 리뷰 |

---

## 환경 변수

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# Claude API
ANTHROPIC_API_KEY=sk-ant-...

# App
NEXT_PUBLIC_BASE_URL=https://team-fit-simulator.vercel.app
```

---

## 다음 단계

이 기술 스펙을 기반으로 frontend와 backend 구현을 시작합니다.

-> frontend 에이전트를 호출하여 화면을 구현하세요.
   예: "frontend에게 team-fit-simulator의 화면을 구현해달라고 해줘"

-> backend 에이전트를 호출하여 API를 구현하세요.
   예: "backend에게 team-fit-simulator의 API를 구현해달라고 해줘"

frontend와 backend는 `src/types/` 공유 타입을 기준으로 병렬 개발 가능합니다.
Backend가 먼저 타입 파일을 작성하고, Frontend는 해당 타입을 import하여 사용합니다.

---

_작성일: 2026-04-04_
_작성자: architect_
_상태: [x] 완료_
