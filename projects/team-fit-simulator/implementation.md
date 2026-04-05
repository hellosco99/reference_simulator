# AI 팀 핏 시뮬레이터 구현 현황

## Frontend 구현 현황

### 완료된 항목

#### 공유 UI 컴포넌트 (디자인 시스템)
- [x] `src/components/ui/Button.tsx`: Button 컴포넌트 (primary/secondary/ghost/danger, sm/md/lg, loading, fullWidth, icon 지원)
- [x] `src/components/ui/Input.tsx`: Input 컴포넌트 (text/textarea/select, label, error, helperText, required, maxLength)
- [x] `src/components/ui/Card.tsx`: Card 컴포넌트 (default/elevated/outlined/interactive 변형)
- [x] `src/components/ui/Badge.tsx`: Badge 컴포넌트 (pending/active/completed/error 상태)
- [x] `src/components/ui/Avatar.tsx`: Avatar 컴포넌트 (sm/md/lg, 페르소나별 색상, 이니셜 표시)
- [x] `src/components/ui/Modal.tsx`: Modal 컴포넌트 (sm/md/lg, 포커스 트랩, ESC 닫기, 오버레이)
- [x] `src/components/ui/Toast.tsx`: Toast 컴포넌트 + ToastProvider + useToast (success/error/warning/info, 자동 사라짐 5초)
- [x] `src/components/ui/Skeleton.tsx`: Skeleton 컴포넌트 (text/title/avatar/card/chatBubble 변형, shimmer 애니메이션)
- [x] `src/components/ui/EmptyState.tsx`: EmptyState 컴포넌트 (아이콘, 제목, 설명, CTA)
- [x] `src/components/ui/StageIndicator.tsx`: StageIndicator 컴포넌트 (3단계 진행 표시, compact 모드)
- [x] `src/components/ui/Timer.tsx`: Timer 컴포넌트 (경과 시간, warning/danger 색상 전환)

#### 레이아웃 컴포넌트
- [x] `src/components/layout/Header.tsx`: Header 컴포넌트 (로고, 도움말, rightContent 슬롯)
- [x] `src/components/layout/PageContainer.tsx`: PageContainer 컴포넌트 (sm/md/lg/xl/full 최대 너비)

#### 시뮬레이션 관리 기능
- [x] `src/features/simulation/api.ts`: API 호출 함수 (fetchSimulations, createSimulation, fetchScenarios)
- [x] `src/features/simulation/hooks/useSimulations.ts`: 시뮬레이션 목록 조회 훅 (검색, 필터, 페이지네이션, debounce)
- [x] `src/features/simulation/hooks/useCreateSimulation.ts`: 시뮬레이션 생성 훅
- [x] `src/features/simulation/components/SimulationCard.tsx`: 시뮬레이션 카드 (아코디언 확장, 링크 복사, 리포트 보기)
- [x] `src/features/simulation/components/SimulationList.tsx`: 시뮬레이션 목록 (로딩/빈/에러 상태)
- [x] `src/features/simulation/components/ScenarioSelector.tsx`: 시나리오 카드 그리드 (라디오 셀렉트, 로딩/에러 상태)
- [x] `src/features/simulation/components/SetupForm.tsx`: 2단계 설정 폼 (후보자 정보 + 시나리오 선택, Zod 유효성 검사)
- [x] `src/features/simulation/components/CompletionModal.tsx`: 생성 완료 모달 (후보자 링크 + 리포트 링크 복사)

#### 채팅 기능
- [x] `src/features/chat/store.ts`: Zustand 채팅 스토어 (messages, currentStage, typing, connected, sending, error)
- [x] `src/features/chat/api.ts`: 채팅 API (SSE 스트리밍 파싱, 시뮬레이션 시작, 피드백 제출)
- [x] `src/features/chat/hooks/useChat.ts`: 채팅 관리 훅 (메시지 전송, SSE 이벤트 처리, 30초 침묵 타이머, 자동 재시도)
- [x] `src/features/chat/components/ChatBubble.tsx`: 채팅 버블 (other/mine/system 변형, 아바타, 페르소나 색상)
- [x] `src/features/chat/components/TypingIndicator.tsx`: 타이핑 인디케이터 (아바타 + 점 3개 bounce)
- [x] `src/features/chat/components/ChatInput.tsx`: 채팅 입력 (auto-resize, Enter 전송, Shift+Enter 줄바꿈, 단계별 플레이스홀더)
- [x] `src/features/chat/components/ChatArea.tsx`: 채팅 영역 (메시지 목록, 자동 스크롤, 로딩/에러 상태)
- [x] `src/features/chat/components/SidePanel.tsx`: 사이드 패널 (시나리오, 현재 단계, 타이머, 참여자, 가이드, 접기/펼치기)
- [x] `src/features/chat/components/SystemMessage.tsx`: 시스템 메시지 (중앙 정렬 구분선)

#### 온보딩 기능
- [x] `src/features/onboarding/hooks/useSimulationInfo.ts`: 시뮬레이션 정보 조회 훅 (상태별 분기 처리)
- [x] `src/features/onboarding/components/GreetingSection.tsx`: 환영 메시지 (이름 + 포지션)
- [x] `src/features/onboarding/components/GuideSteps.tsx`: 3가지 안내 사항 (순서 목록)
- [x] `src/features/onboarding/components/ScenarioPreview.tsx`: 시나리오 프리뷰 (카드 형태)
- [x] `src/features/onboarding/components/TeamIntro.tsx`: AI 팀원 소개 (아바타 + 이름 + 역할 + 소개)

#### 리포트 기능
- [x] `src/features/report/api.ts`: 리포트 API (fetchReport, 202 generating 처리)
- [x] `src/features/report/hooks/useReport.ts`: 리포트 조회 훅 (상태별 분기, 10초 폴링)
- [x] `src/features/report/components/CircularProgress.tsx`: 원형 프로그레스 (SVG, 카운트업 애니메이션, 점수별 색상)
- [x] `src/features/report/components/ScaleBar.tsx`: 양극 스케일 바 (뷰포트 진입 시 채우기 애니메이션)
- [x] `src/features/report/components/ScoreCard.tsx`: 세부 영역 스코어 카드 (점수 + 스케일 바 + 분석)
- [x] `src/features/report/components/OverallScore.tsx`: 종합 스코어 (원형 프로그레스 + 한줄 요약 + 강점/주의)
- [x] `src/features/report/components/HighlightSection.tsx`: 대화 하이라이트 (단계별 배경 + 인용 + 분석)
- [x] `src/features/report/components/ReportPDF.tsx`: PDF 다운로드 (window.print 기반 MVP)

#### 페이지
- [x] `src/app/layout.tsx`: 루트 레이아웃 (ToastProvider, 폰트, 글로벌 CSS)
- [x] `src/app/globals.css`: 글로벌 스타일 (애니메이션, print 스타일, reduced-motion)
- [x] `src/app/page.tsx`: 루트 리다이렉트
- [x] `src/app/hr/[dashboardId]/page.tsx`: HR 대시보드 (검색, 필터, 시뮬레이션 목록, 페이지네이션, 4가지 상태)
- [x] `src/app/hr/[dashboardId]/new/page.tsx`: 시뮬레이션 설정 (2단계 폼, 4가지 상태)
- [x] `src/app/sim/[candidateToken]/page.tsx`: 후보자 온보딩 (환영, 가이드, 시나리오, 팀원, 시작 확인, 4가지 상태)
- [x] `src/app/sim/[candidateToken]/chat/page.tsx`: 시뮬레이션 채팅 (SSE, 타이핑, 타이머, 사이드패널, 4가지 상태)
- [x] `src/app/sim/[candidateToken]/complete/page.tsx`: 시뮬레이션 완료 (요약, 피드백, 바운스 애니메이션, 4가지 상태)
- [x] `src/app/report/[reportToken]/page.tsx`: 팀 핏 리포트 (종합/세부 스코어, 하이라이트, 면책, PDF, 4가지 상태)

#### 유틸리티
- [x] `src/lib/utils/clipboard.ts`: 클립보드 복사 유틸리티 (navigator.clipboard + fallback)
- [x] `src/lib/utils/cn.ts`: className 병합 유틸리티 (clsx + tailwind-merge)

#### 설정
- [x] `tailwind.config.ts`: 디자인 토큰 매핑 (colors, fontFamily, animation, keyframes, surface colors)

### 진행 중
- (없음)

### 미착수
- [ ] `@react-pdf/renderer` 기반 PDF 생성: 현재 window.print() 폴백 사용 중, 향후 서버사이드 PDF 렌더링 구현 필요

### 이슈 / 참고사항
- PDF 다운로드는 MVP 단계에서 `window.print()`를 사용하여 브라���저 인쇄 기능으로 대체함. `@react-pdf/renderer`를 사용한 서버사이드 PDF 생성은 후속 구현 필요.
- 채팅 페이지 초기 진입 시 빈 메시지로 AI 첫 발언을 트리거하는 방식으로 구현. 백엔드에서 `isAutoPrompt: true`인 경우 AI 팀장이 먼저 발언을 시작해야 함.
- `src/app/page.tsx`의 루트 리다이렉트는 `/hr/default`로 설정. 실제 운영 시 대시보드 생성 플로우 또는 랜딩 페이지로 교체 필요.
- 반응형 레이아웃: Desktop (1280px+), Tablet (768px~1279px), Mobile (~767px) 3단계 반응형 구현 완료.
- 접근성: 시맨틱 HTML, ARIA 라벨, role 속성, 키보드 내비게이션, 포커스 관리 구현 완료.
- 모션 배려: `prefers-reduced-motion` 미디어 쿼리로 애니메이션 비활��화 지원.

---

## Backend 구현 현황

### 완료된 항목

#### 프로젝트 설정
- [x] `package.json`: Next.js 15 + React 19 + 전체 의존성 정의
- [x] `tsconfig.json`: TypeScript 설정 + `@/*` path alias
- [x] `next.config.ts`: Next.js 설정
- [x] `postcss.config.mjs`: PostCSS 설정
- [x] `.env.example`: 환경 변수 템플릿 (Supabase, Claude API, Base URL)

#### 공유 타입 (`src/types/`)
- [x] `src/types/simulation.ts`: Simulation, SimulationListItem, SimulationDetail, CreateSimulationRequest/Response
- [x] `src/types/chat.ts`: ChatMessage, SendMessageRequest, ChatEvent (SSE 이벤트 discriminated union)
- [x] `src/types/report.ts`: Report, ReportCategory, ReportHighlight, ScaleItem
- [x] `src/types/scenario.ts`: Scenario, ScenarioWithPrompt, ConflictPoint, Persona
- [x] `src/types/api.ts`: ApiError, PaginatedResponse, FeedbackRequest, EmotionType
- [x] `src/types/index.ts`: 배럴 export

#### DB 스키마 (`supabase/migrations/`)
- [x] `001_create_scenarios.sql`: scenarios 테이블 + 4개 시나리오 시드 데이터
- [x] `002_create_simulations.sql`: simulations 테이블 + 5개 인덱스 + updated_at 트리거
- [x] `003_create_messages.sql`: messages 테이블 + 3개 인덱스
- [x] `004_create_reports.sql`: reports 테이블 (simulation_id UNIQUE)
- [x] `005_create_feedback.sql`: feedback 테이블 + 인덱스
- [x] `006_add_rls_policies.sql`: 전체 테이블 RLS 정책 (read: public, write: service role)

#### Supabase 클라이언트 (`src/lib/supabase/`)
- [x] `src/lib/supabase/server.ts`: Service-role 키 사용 서버 클라이언트 (싱글톤)
- [x] `src/lib/supabase/client.ts`: Anon-key 사용 브라우저 클라이언트 (싱글톤)

#### AI 엔진 (`src/lib/claude/`)
- [x] `src/lib/claude/client.ts`: Claude API 래퍼 (재시도 로직 2회, 지수 백오프, 타임아웃, JSON 파싱)
- [x] `src/lib/claude/personas.ts`: 3명 페르소나 정의 (김팀장/이대리/박팀원) + 프롬프트
- [x] `src/lib/claude/scenarios.ts`: 4개 시나리오 정의 (시스템 프롬프트 + 갈등 포인트)
- [x] `src/lib/claude/system-prompt.ts`: 채팅용 시스템 프롬프트 빌더 (단계/시간/침묵/강제전환 동적 반영)
- [x] `src/lib/claude/report-prompt.ts`: 리포트 분석 시스템 프롬프트 + 사용자 프롬프트 빌더

#### 유틸리티 (`src/lib/`)
- [x] `src/lib/constants.ts`: 단계별 시간 설정, AI 모델/토큰, 레이트 리밋, 페이지네이션
- [x] `src/lib/validations.ts`: Zod 스키마 6개 (CreateSimulation, UpdateSimulation, SimulationListQuery, SendMessage, Feedback)
- [x] `src/lib/api-utils.ts`: 표준 API 응답 헬퍼 (errorResponse, successResponse)
- [x] `src/lib/rate-limit.ts`: In-memory 레이트 리미터 (IP 기반, 엔드포인트별 제한, 자동 정리)
- [x] `src/lib/utils/uuid.ts`: UUID v4 생성 + 정규식 검증
- [x] `src/lib/utils/format.ts`: 시간 포맷, 소요시간 계산

#### API Route Handlers (`src/app/api/`)
- [x] `POST /api/simulations`: 시뮬레이션 생성 (UUID 토큰 3종 자동 발급, 시나리오 검증)
- [x] `GET /api/simulations`: 대시보드별 목록 조회 (상태 필터, 이름/포지션 검색, 페이지네이션)
- [x] `GET /api/simulations/[id]`: 상세 조회 (ID 또는 candidateToken 모두 지원)
- [x] `PATCH /api/simulations/[id]`: 상태 업데이트 (시작/단계 전환/완료, 상태 머신 검증)
- [x] `POST /api/simulations/[id]/chat`: AI 대화 + SSE 스트리밍 (1-3초 타이핑 딜레이, 메시지 DB 저장)
- [x] `POST /api/simulations/[id]/complete`: 시뮬레이션 완료 + 리포트 생성 트리거 (fire-and-forget)
- [x] `POST /api/simulations/[id]/report`: 비동기 리포트 생성 (generating -> completed/failed)
- [x] `GET /api/simulations/[id]/report`: 리포트 조회 (시뮬레이션 ID로)
- [x] `GET /api/reports/[id]`: 리포트 조회 (리포트 토큰으로)
- [x] `GET /api/scenarios`: 시나리오 목록 조회 (프롬프트 제외 공개 데이터)
- [x] `POST /api/feedback`: 후보자 피드백 제출 (기존 피드백 자동 업데이트)

#### 미들웨어
- [x] `src/middleware.ts`: UUID v4 형식 검증 (sim/report 라우트)

### 진행 중
- 없음

### 미착수
- [ ] Vitest 단위 테스트 (API Route Handler, Zod 스키마)
- [ ] E2E 통합 테스트 (전체 시뮬레이션 플로우)

### API 엔드포인트 현황

| 엔드포인트 | 메서드 | 상태 | 파일 |
|-----------|--------|------|------|
| `/api/simulations` | POST | 완료 | `src/app/api/simulations/route.ts` |
| `/api/simulations` | GET | 완료 | `src/app/api/simulations/route.ts` |
| `/api/simulations/[id]` | GET | 완료 | `src/app/api/simulations/[id]/route.ts` |
| `/api/simulations/[id]` | PATCH | 완료 | `src/app/api/simulations/[id]/route.ts` |
| `/api/simulations/[id]/chat` | POST | 완료 | `src/app/api/simulations/[id]/chat/route.ts` |
| `/api/simulations/[id]/complete` | POST | 완료 | `src/app/api/simulations/[id]/complete/route.ts` |
| `/api/simulations/[id]/report` | POST | 완료 | `src/app/api/simulations/[id]/report/route.ts` |
| `/api/simulations/[id]/report` | GET | 완료 | `src/app/api/simulations/[id]/report/route.ts` |
| `/api/reports/[id]` | GET | 완료 | `src/app/api/reports/[id]/route.ts` |
| `/api/scenarios` | GET | 완료 | `src/app/api/scenarios/route.ts` |
| `/api/feedback` | POST | 완료 | `src/app/api/feedback/route.ts` |

### Backend 이슈 / 참고사항

#### Frontend 전달 사항
1. **SSE 이벤트 파싱**: `POST /api/simulations/[id]/chat` 응답은 `text/event-stream` 형식. 각 이벤트는 `data: {JSON}\n\n` 형태.
2. **시뮬레이션 조회**: `GET /api/simulations/[id]`는 시뮬레이션 ID 또는 candidateToken 모두 지원.
3. **리포트 폴링**: 리포트가 `generating` 상태(HTTP 202)이면 10초 간격으로 재조회 권장.
4. **30초 침묵**: 프론트에서 `isAutoPrompt: true`, `message: ""` 으로 채팅 API 호출.
5. **단계 시작**: 시뮬레이션 시작 시 `PATCH /api/simulations/[id]` (status: 'active', currentStage: 1) 호출 필요.
6. **피드백 제출**: 기존 피드백이 있으면 자동 업데이트 (중복 제출 안전).
7. **에러 응답 형식**: 모든 에러는 `{ error: string, message: string }` 형식.

#### 알려진 제약
- 단계별 경과 시간은 시뮬레이션 시작 시각 기준으로 추정 (개별 단계 시작 시각은 별도 추적하지 않음)
- In-memory 레이트 리미터는 서버리스 환경에서 인스턴스 간 공유되지 않음 (프로덕션에서는 Redis 권장)
- 리포트 생성은 서버리스 함수 타임아웃(기본 10초, Vercel Pro 60초)에 영향받을 수 있음

---

_작성일: 2026-04-04_
_작성자: frontend + backend_
_상태: [x] 완료_
