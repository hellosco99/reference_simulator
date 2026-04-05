'use client';

import { useState } from 'react';
import { Avatar } from '@/components/ui/Avatar';
import { Card } from '@/components/ui/Card';
import { Timer } from '@/components/ui/Timer';
import { cn } from '@/lib/utils/cn';
import { STAGE_CONFIG } from '@/lib/constants';
import type { SimulationStage } from '@/types/simulation';
import type { Persona } from '@/types/scenario';

const STAGE_GUIDES: Record<SimulationStage, string> = {
  1: '자유롭게 아이디어를 제안하고, 팀원들의 의견에 반응해주세요',
  2: '어떤 아이디어가 더 중요한지, 우선순위를 정해보세요',
  3: '누가 어떤 역할을 맡을지 구체적으로 제안해주세요',
};

interface SidePanelProps {
  scenarioTitle: string;
  scenarioDescription: string;
  currentStage: SimulationStage;
  elapsedSeconds: number;
  personas: Persona[];
  candidateName: string;
}

function SidePanel({
  scenarioTitle,
  scenarioDescription,
  currentStage,
  elapsedSeconds,
  personas,
  candidateName,
}: SidePanelProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const config = STAGE_CONFIG[currentStage];

  if (isCollapsed) {
    return (
      <button
        onClick={() => setIsCollapsed(false)}
        className="hidden lg:flex items-center justify-center w-10 h-10 bg-white border border-gray-200 rounded-lg shadow-sm hover:bg-gray-50 transition-colors"
        aria-label="사이드 패널 열기"
      >
        <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>
    );
  }

  return (
    <aside
      className={cn(
        'hidden lg:flex flex-col w-80 border-l border-gray-200 bg-white overflow-y-auto',
      )}
    >
      <div className="p-4 border-b border-gray-100 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-900">시뮬레이션 정보</h2>
        <button
          onClick={() => setIsCollapsed(true)}
          className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors"
          aria-label="사이드 패널 접기"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="p-4 space-y-5">
        {/* Scenario */}
        <div>
          <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">시나리오</h3>
          <Card variant="outlined" className="p-3">
            <p className="font-medium text-gray-900 text-sm">{scenarioTitle}</p>
            <p className="text-xs text-gray-500 mt-1 line-clamp-3">{scenarioDescription}</p>
          </Card>
        </div>

        {/* Current Stage */}
        <div>
          <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">현재 단계</h3>
          <p className="text-sm font-medium text-gray-900">
            {currentStage}단계: {config.label}
          </p>
          <div className="mt-2">
            <Timer
              elapsedSeconds={elapsedSeconds}
              warningThreshold={config.warningSeconds}
              dangerThreshold={config.dangerSeconds}
            />
          </div>
          <p className="text-xs text-gray-400 mt-1">
            권장 시간 {Math.floor(config.recommendedSeconds / 60)}분
          </p>
        </div>

        {/* Participants */}
        <div>
          <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">참여자</h3>
          <div className="space-y-2.5">
            {personas.map((persona) => (
              <div key={persona.id} className="flex items-center gap-2.5">
                <Avatar size="sm" name={persona.name} personaId={persona.id} showStatus />
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {persona.name} ({persona.role})
                  </p>
                  <p className="text-xs text-gray-500 line-clamp-1">{persona.description}</p>
                </div>
              </div>
            ))}
            <div className="flex items-center gap-2.5">
              <Avatar size="sm" name={candidateName} personaId="candidate" showStatus />
              <div>
                <p className="text-sm font-medium text-gray-900">{candidateName} (후보자)</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stage Guide */}
        <div>
          <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">진행 가이드</h3>
          <p className="text-sm text-gray-600">{STAGE_GUIDES[currentStage]}</p>
        </div>
      </div>
    </aside>
  );
}

export { SidePanel };
