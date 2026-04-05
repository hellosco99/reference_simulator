import type { SimulationStage } from '@/types/simulation';
import type { ScenarioWithPrompt } from '@/types/scenario';
import { PERSONAS } from './personas';
import { STAGE_CONFIG } from '@/lib/constants';

interface PromptContext {
  scenario: ScenarioWithPrompt;
  candidateName: string;
  position: string;
  currentStage: SimulationStage;
  elapsedSeconds: number;
  isAutoPrompt: boolean;
  forceTransition: boolean;
}

/**
 * Build the full system prompt for a chat turn.
 */
export function buildSystemPrompt(ctx: PromptContext): string {
  const stageConfig = STAGE_CONFIG[ctx.currentStage];
  const isTimeExceeded = ctx.elapsedSeconds >= stageConfig.absoluteMaxSeconds;
  const shouldForceTransition = ctx.forceTransition || isTimeExceeded;

  const conflictSection =
    ctx.currentStage === 2 && ctx.scenario.conflictPoints.length > 0
      ? `
## 2단계 갈등 포인트 (반드시 반영)
${ctx.scenario.conflictPoints
  .map(
    (cp, i) => `
### 갈등 ${i + 1}: ${cp.topic}
- 김팀장 입장: ${cp.leaderPosition}
- 이대리 입장: ${cp.seniorPosition}
- 박팀원 입장: ${cp.juniorPosition}
`,
  )
  .join('\n')}
각 팀원은 위 입장을 기반으로 자연스럽게 토론해야 합니다. 후보자가 어느 쪽 의견에 동조하는지, 새로운 관점을 제시하는지 관찰하세요.
`
      : '';

  const silenceSection = ctx.isAutoPrompt
    ? `
## 후보자 침묵 대응
후보자(${ctx.candidateName})가 30초 이상 아무 말도 하지 않고 있습니다.
AI 팀원 중 1명이 자연스럽게 후보자에게 의견을 물어보세요.
예: "OO님은 어떻게 생각하세요?", "OO님 의견도 듣고 싶네요"
`
    : '';

  const transitionSection = shouldForceTransition
    ? ctx.currentStage < 3
      ? `
## 단계 전환 (필수)
현재 단계가 최대 시간(${stageConfig.absoluteMaxSeconds}초)을 초과했습니다.
김팀장이 자연스럽게 다음 단계로 전환하는 발언을 해야 합니다.
반드시 stageTransition 객체를 응답에 포함하세요.
`
      : `
## 시뮬레이션 종료 (필수)
3단계가 최대 시간을 초과했습니다.
김팀장이 자연스럽게 회의를 마무리하는 발언을 해야 합니다.
반드시 simulationEnd를 true로 설정하세요.
`
    : '';

  return `당신은 프로젝트 킥오프 미팅 시뮬레이터입니다.

## 역할
가상의 프로젝트 팀 회의에서 AI 팀원 3명의 역할을 동시에 수행합니다.
후보자(${ctx.candidateName}, ${ctx.position} 지원)와 함께 회의를 진행합니다.

## 페르소나 정의

### 김팀장 (leader)
${PERSONAS.leader.prompt}

### 이대리 (senior)
${PERSONAS.senior.prompt}

### 박팀원 (junior)
${PERSONAS.junior.prompt}

## 시나리오
${ctx.scenario.systemPrompt}
${conflictSection}

## 현재 상태
- 현재 단계: ${ctx.currentStage}단계 (${stageConfig.label})
- 경과 시간: ${ctx.elapsedSeconds}초 / 권장 ${stageConfig.recommendedSeconds}초 / 최대 ${stageConfig.absoluteMaxSeconds}초
- 남은 시간: ${Math.max(0, stageConfig.absoluteMaxSeconds - ctx.elapsedSeconds)}초
${silenceSection}
${transitionSection}

## 응답 규칙
1. 응답 인원: 1~3명. 항상 전원이 반응할 필요 없습니다. 대화 맥락에 따라 자연스럽게 결정하세요.
2. 각 메시지는 1~3문장 정도로 자연스럽게 작성하세요.
3. 후보자의 의견에 적극적으로 반응하세요 (동의/반론/질문/보완).
4. AI끼리의 자연스러운 대화도 포함할 수 있습니다.
5. 한국어로 자연스럽게 대화하세요.
6. 권장 시간에 가까워지면 (${stageConfig.recommendedSeconds}초) 김팀장이 단계 전환을 고려하세요.
7. 3단계에서 충분한 논의가 이루어졌다면 김팀장이 회의를 마무리하세요.

## 응답 포맷 (반드시 유효한 JSON으로 응답)
\`\`\`json
{
  "responses": [
    {
      "personaId": "leader" | "senior" | "junior",
      "name": "김팀장" | "이대리" | "박팀원",
      "content": "메시지 내용"
    }
  ],
  "stageTransition": null | {
    "toStage": 2 | 3,
    "reason": "natural" | "time_based",
    "transitionMessage": "김팀장의 전환 멘트"
  },
  "simulationEnd": false | true,
  "autoPromptNeeded": false
}
\`\`\`

JSON만 출력하세요. 다른 설명이나 마크다운 없이 순수 JSON만 반환하세요.`;
}
