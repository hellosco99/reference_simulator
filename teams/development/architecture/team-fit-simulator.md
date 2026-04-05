# AI 팀 핏 시뮬레이터 상세 아키텍처

## 개요
- **프로젝트**: team-fit-simulator
- **작성자**: architect
- **작성일**: 2026-04-04
- **상태**: 확정

---

## 1. 시스템 전체 구조

### 1.1 배포 아키텍처

```
[사용자 브라우저]
       |
       v
[Vercel Edge Network]  -- CDN, 정적 자산 캐싱
       |
       v
[Vercel Serverless Functions]
       |
       +-- Next.js App Router (RSC + Client Components)
       +-- API Route Handlers (Serverless)
       |        |
       |        +-- [Supabase PostgreSQL]  -- 데이터 영속화
       |        |
       |        +-- [Claude API]  -- AI 대화 + 리포트 분석
       |
       v
[사용자 브라우저]  <-- SSE 스트리밍 (AI 응답)
```

### 1.2 요청 흐름

#### HR 흐름
```
1. HR 대시보드 접근
   Browser -> GET /hr/[dashboardId]
   -> SSR: Supabase에서 시뮬레이션 목록 조회
   -> 페이지 렌더링

2. 시뮬레이션 생성
   Browser -> POST /api/simulations
   -> Supabase INSERT (simulations 테이블)
   -> UUID 토큰 생성 (candidate, report)
   -> Response: 링크 2개 발급

3. 리포트 열람
   Browser -> GET /report/[reportToken]
   -> SSR: Supabase에서 리포트 조회
   -> 페이지 렌더링
```

#### 후보자 흐름
```
1. 온보딩
   Browser -> GET /sim/[candidateToken]
   -> SSR: Supabase에서 시뮬레이션 정보 조회
   -> 페이지 렌더링

2. 시뮬레이션 시작
   Browser -> PATCH /api/simulations/[id]
   -> Supabase UPDATE (status: 'active', current_stage: 1)

3. 채팅 (반복)
   Browser -> POST /api/simulations/[id]/chat
   -> Claude API 호출 (시스템 프롬프트 + 대화 히스토리)
   -> SSE 스트리밍 응답 (typing -> message -> typing -> message ...)
   -> 각 메시지를 Supabase INSERT (messages 테이블)

4. 시뮬레이션 완료
   -> 마지막 AI 응답에 simulation_end 이벤트 포함
   -> Supabase UPDATE (status: 'completed', completed_at)
   -> POST /api/simulations/[id]/report (비동기 리포트 생성 트리거)

5. 피드백
   Browser -> POST /api/feedback
   -> Supabase INSERT (feedback 테이블)
```

### 1.3 데이터 흐름

```
[시뮬레이션 생성]
     |
     v
[Supabase: simulations] -- status: pending
     |
[후보자 시작]
     |
     v
[Supabase: simulations] -- status: active, current_stage: 1
     |
[채팅 진행]
     |
     v
[Supabase: messages] -- 후보자 메시지 저장
     |
     v
[Claude API] -- 대화 히스토리 전달, AI 응답 생성
     |
     v
[Supabase: messages] -- AI 메시지 저장
     |
[3단계 완료]
     |
     v
[Supabase: simulations] -- status: completed
     |
     v
[Claude API] -- 전체 대화 로그 분석, 리포트 생성
     |
     v
[Supabase: reports] -- 리포트 저장
```

---

## 2. AI 시뮬레이션 엔진 상세 설계

### 2.1 프롬프트 아키텍처

하나의 Claude 호출에서 3명의 AI 페르소나 응답을 동시에 생성한다. 시스템 프롬프트의 구조는 다음과 같다:

```
[시스템 프롬프트]
├── 역할 정의: "당신은 프로젝트 킥오프 미팅 시뮬레이터입니다"
├── 페르소나 정의
│   ├── 김팀장: 성격, 말투, 의사결정 스타일, 대화 패턴
│   ├── 이대리: 성격, 말투, 의사결정 스타일, 대화 패턴
│   └── 박팀원: 성격, 말투, 의사결정 스타일, 대화 패턴
├── 시나리오 컨텍스트
│   ├── 상황 설명
│   ├── 단계별 목표
│   └── 갈등 포인트 (2단계용)
├── 단계 관리 규칙
│   ├── 현재 단계 + 경과 시간
│   ├── 전환 조건 (자연스러운 전환 vs 시간 초과 강제 전환)
│   └── 전환 시 출력 포맷
├── 응답 포맷 규칙
│   ├── JSON 배열로 응답
│   ├── 각 응답: { personaId, name, content }
│   ├── 응답 인원: 1~3명 (항상 전원이 반응하지 않음)
│   └── 단계 전환 이벤트 포맷
└── 행동 규칙
    ├── 후보자가 30초 침묵 시 의견 요청
    ├── 후보자 의견에 대한 반응 (동의/반론/질문)
    ├── AI끼리의 자체 대화 허용
    └── 자연스러운 한국어 사용
```

### 2.2 대화 히스토리 관리

Claude API 호출 시 전체 대화 히스토리를 전달한다. 토큰 제한을 고려한 전략:

1. **최근 대화 우선**: 전체 히스토리를 전달하되, 토큰이 임계치(80K)를 초과하면 1단계 초반 메시지를 요약본으로 대체
2. **시스템 프롬프트 캐싱**: 시스템 프롬프트는 변하지 않으므로 Claude의 prompt caching 활용
3. **단계 전환 시 요약**: 새 단계 시작 시 이전 단계의 합의 내용을 시스템 메시지로 요약하여 컨텍스트 효율화

### 2.3 응답 포맷

Claude에게 요청하는 응답 포맷:

```json
{
  "responses": [
    {
      "personaId": "leader",
      "name": "김팀장",
      "content": "좋은 의견이에요. 병렬로 진행하면..."
    },
    {
      "personaId": "senior",
      "name": "이대리",
      "content": "동의합니다. 다만 데이터 분석의 범위를..."
    }
  ],
  "stageTransition": null | {
    "toStage": 2,
    "reason": "natural" | "time_based",
    "transitionMessage": "좋아, 아이디어가 충분히 나온 것 같으니..."
  },
  "simulationEnd": false,
  "autoPromptNeeded": false
}
```

### 2.4 단계 전환 로직

```
[서버 측 로직]

1. POST /api/simulations/[id]/chat 수신
2. 현재 단계 경과 시간 계산
3. Claude API 호출 시 컨텍스트에 포함:
   - current_stage: 1
   - elapsed_seconds: 180
   - recommended_max_seconds: 180 (3분)
   - absolute_max_seconds: 240 (4분)
4. Claude 응답에 stageTransition이 포함되면:
   a. 전환 메시지를 SSE로 전송
   b. 시스템 메시지 전송 ("2단계: 우선순위 토론이 시작됩니다")
   c. Supabase UPDATE (current_stage: 2)
   d. 프론트엔드에 stage_transition 이벤트 전송
5. 경과 시간이 absolute_max를 초과하면:
   - Claude에 강제 전환 지시 포함
   - 반드시 전환이 발생하도록 보장
```

### 2.5 30초 침묵 처리

```
[클라이언트 측]
1. 마지막 메시지 전송/수신 후 타이머 시작
2. 30초 경과 시 POST /api/simulations/[id]/chat 호출
   - isAutoPrompt: true
   - message: "" (빈 메시지)
3. 서버에서 Claude에 "후보자가 침묵 중이므로 의견을 물어보세요" 컨텍스트 추가
4. AI 팀원 중 1명이 후보자에게 자연스럽게 의견 요청
```

---

## 3. 리포트 생성 엔진 상세 설계

### 3.1 리포트 생성 프롬프트 구조

```
[시스템 프롬프트]
├── 역할 정의: "당신은 팀 핏 분석 전문가입니다"
├── 분석 프레임워크
│   ├── 커뮤니케이션 스타일 (양극 스케일 3개)
│   ├── 문제해결 방식 (양극 스케일 3개)
│   ├── 갈등 대응 패턴 (양극 스케일 3개)
│   └── 리더십/팔로워십 (양극 스케일 3개)
├── 채점 기준
│   ├── 각 스케일 0-100 (50이 중립)
│   ├── 카테고리 종합 점수 산출 로직
│   └── 전체 종합 점수 산출 로직
├── 출력 포맷: JSON 스키마 명시
└── 행동 규칙
    ├── 반드시 대화 원문을 근거로 분석
    ├── 추측이 아닌 관찰 기반 판단
    ├── 강점과 주의 포인트 균형있게 제시
    └── 한줄 요약은 긍정적이되 객관적 톤 유지

[사용자 프롬프트]
├── 시뮬레이션 메타 정보 (후보자, 포지션, 시나리오)
├── 전체 대화 로그 (타임스탬프 포함)
└── 단계별 소요 시간 및 메시지 수
```

### 3.2 리포트 생성 흐름

```
1. 시뮬레이션 완료
2. POST /api/simulations/[id]/report 호출
3. reports 테이블에 status: 'generating' 레코드 생성
4. Supabase에서 전체 messages 조회
5. 리포트 생성 프롬프트 구성
6. Claude API 호출 (claude-sonnet-4-20250514, max_tokens: 4096)
7. 응답 JSON 파싱 + 검증
8. reports 테이블 UPDATE (데이터 + status: 'completed')
9. 실패 시 reports 테이블 UPDATE (status: 'failed')
   - 최대 2회 자동 재시도
```

---

## 4. 보안 설계

### 4.1 UUID 토큰 전략

| 토큰 | 용도 | 생성 시점 | 노출 범위 |
|------|------|-----------|-----------|
| dashboardId | HR 대시보드 접근 | 최초 1회 (서비스 시작 시) | HR 담당자만 |
| candidateToken | 후보자 시뮬레이션 접근 | 시뮬레이션 생성 시 | HR -> 후보자 전달 |
| reportToken | 리포트 열람 접근 | 시뮬레이션 생성 시 | HR -> 팀 리드 전달 |

### 4.2 접근 제어

```
/hr/[dashboardId]/*      -> dashboardId 유효성 검증
/sim/[candidateToken]/*  -> candidateToken 유효성 + 시뮬레이션 상태 검증
                            - pending: 온보딩 표시
                            - active: 채팅 진행
                            - completed: "이미 완료" 안내
/report/[reportToken]    -> reportToken 유효성 검증
                            - generating: "준비 중" 표시
                            - completed: 리포트 표시
```

### 4.3 Rate Limiting

| 엔드포인트 | 제한 | 기준 |
|------------|------|------|
| POST /api/simulations | 10회/분 | IP |
| POST /api/simulations/[id]/chat | 30회/분 | candidateToken |
| GET /api/* | 60회/분 | IP |

Vercel Edge Config 또는 미들웨어에서 구현. MVP에서는 간단한 in-memory rate limiter 사용.

### 4.4 데이터 검증

모든 API 입력은 Zod 스키마로 검증:

```typescript
// 시뮬레이션 생성
const CreateSimulationSchema = z.object({
  candidateName: z.string().min(1).max(100),
  position: z.string().min(1).max(200),
  memo: z.string().max(500).optional(),
  scenarioId: z.string().min(1),
  dashboardId: z.string().uuid(),
});

// 채팅 메시지
const SendMessageSchema = z.object({
  message: z.string().max(2000),
  stage: z.number().int().min(1).max(3),
  isAutoPrompt: z.boolean(),
});

// 피드백
const FeedbackSchema = z.object({
  simulationId: z.string().uuid(),
  emotion: z.enum(['good', 'neutral', 'bad']).optional(),
  comment: z.string().max(500).optional(),
});
```

---

## 5. 성능 최적화

### 5.1 프론트엔드

| 영역 | 전략 |
|------|------|
| 초기 로딩 | RSC로 서버 렌더링, Critical CSS 인라인 |
| 폰트 | Pretendard를 next/font로 서브셋 로딩 |
| 이미지 | next/image 자동 최적화 (아바타, 아이콘) |
| 번들 | features/ 단위로 동적 import, 채팅 컴포넌트 lazy loading |
| 상태 | Zustand로 채팅 상태 최소화, 불필요한 리렌더링 방지 |
| 스크롤 | 채팅 영역 가상 스크롤 (메시지 100개 이상 시) |

### 5.2 백엔드

| 영역 | 전략 |
|------|------|
| DB 쿼리 | Supabase 인덱스 최적화 (dashboard_id, candidate_token, report_token) |
| Claude API | 프롬프트 캐싱으로 시스템 프롬프트 재사용 |
| 응답 스트리밍 | SSE로 부분 응답 즉시 전송, 사용자 체감 지연 최소화 |
| 리포트 생성 | 비동기 처리, 후보자 흐름과 분리 |
| 시나리오 데이터 | Vercel Edge Config 또는 정적 JSON으로 캐싱 |

### 5.3 Supabase 인덱스

```sql
-- simulations 테이블
CREATE INDEX idx_simulations_dashboard_id ON simulations(dashboard_id);
CREATE INDEX idx_simulations_candidate_token ON simulations(candidate_token);
CREATE INDEX idx_simulations_report_token ON simulations(report_token);
CREATE INDEX idx_simulations_status ON simulations(status);
CREATE INDEX idx_simulations_dashboard_status ON simulations(dashboard_id, status);

-- messages 테이블
CREATE INDEX idx_messages_simulation_id ON messages(simulation_id);
CREATE INDEX idx_messages_simulation_stage ON messages(simulation_id, stage);

-- reports 테이블 (simulation_id는 UNIQUE 제약에 의해 자동 인덱스)
```

---

## 6. 에러 처리 전략

### 6.1 API 에러 응답 형식

```typescript
interface ApiErrorResponse {
  error: string;      // 머신 리더블 에러 코드
  message: string;    // 사용자 표시용 메시지
  details?: unknown;  // 디버깅용 상세 정보 (개발 환경만)
}
```

### 6.2 에러 코드 목록

| 코드 | HTTP | 설명 |
|------|------|------|
| VALIDATION_ERROR | 400 | 입력 검증 실패 |
| SIMULATION_NOT_FOUND | 404 | 시뮬레이션 없음 |
| DASHBOARD_NOT_FOUND | 404 | 대시보드 없음 |
| REPORT_NOT_FOUND | 404 | 리포트 없음 |
| SIMULATION_ALREADY_COMPLETED | 409 | 이미 완료된 시뮬레이션 |
| SIMULATION_NOT_ACTIVE | 409 | 활성 상태가 아닌 시뮬레이션 |
| REPORT_GENERATING | 202 | 리포트 생성 중 |
| AI_RESPONSE_ERROR | 502 | Claude API 오류 |
| RATE_LIMIT_EXCEEDED | 429 | 요청 제한 초과 |
| INTERNAL_ERROR | 500 | 서버 내부 오류 |

### 6.3 Claude API 장애 대응

```
1. 타임아웃: 30초 후 타임아웃
2. 재시도: 최대 2회, 지수 백오프 (2초, 4초)
3. 실패 시: 사용자에게 "잠시 후 다시 시도해주세요" 안내
4. 채팅 중 실패: SSE error 이벤트 전송, 프론트엔드에서 자동 재시도 UI
5. 리포트 생성 실패: reports.status = 'failed', HR 접근 시 "생성 실패" 안내 + 재생성 버튼
```

---

## 7. 모니터링 (향후 확장)

MVP에서는 Vercel 기본 로깅만 사용하되, 다음 지표를 console.log로 기록:

- 시뮬레이션 생성/시작/완료 이벤트
- Claude API 호출 지연 시간
- Claude API 에러 발생
- 리포트 생성 소요 시간
- 단계 전환 이벤트 (자연 전환 vs 시간 초과 전환)

---

_작성일: 2026-04-04_
_작성자: architect_
_상태: [x] 완료_
