'use client';

import { useState } from 'react';
import type { SimulationListItem } from '@/types/simulation';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils/cn';
import { formatDuration } from '@/lib/utils/format';
import { copyToClipboard } from '@/lib/utils/clipboard';
import { useToast } from '@/components/ui/Toast';

interface SimulationCardProps {
  simulation: SimulationListItem;
}

const STATUS_MAP: Record<string, 'pending' | 'active' | 'completed' | 'error'> = {
  pending: 'pending',
  active: 'active',
  completed: 'completed',
};

function SimulationCard({ simulation }: SimulationCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const { toast } = useToast();

  const candidateUrl = `${window.location.origin}/sim/${simulation.candidateToken}`;
  const reportUrl = `${window.location.origin}/report/${simulation.reportToken}`;

  const handleCopy = async (url: string, field: string) => {
    const success = await copyToClipboard(url);
    if (success) {
      setCopiedField(field);
      toast('success', '링크가 복사되었습니다');
      setTimeout(() => setCopiedField(null), 2000);
    }
  };

  const createdDate = new Date(simulation.createdAt).toLocaleDateString('ko-KR', {
    month: '2-digit',
    day: '2-digit',
  });

  return (
    <div
      role="article"
      aria-label={`${simulation.candidateName} 시뮬레이션 정보`}
      className={cn(
        'bg-white border border-gray-200 rounded-xl transition-shadow duration-150',
        isExpanded ? 'shadow-md' : 'shadow-sm hover:shadow-md',
      )}
    >
      <button
        className="w-full text-left px-4 md:px-6 py-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-inset rounded-xl"
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
      >
        {/* Desktop row */}
        <div className="hidden md:grid md:grid-cols-[1fr_1fr_1fr_auto_auto] gap-4 items-center">
          <span className="font-medium text-gray-900">{simulation.candidateName}</span>
          <span className="text-gray-600 text-sm">{simulation.position}</span>
          <span className="text-gray-600 text-sm">{simulation.scenarioTitle}</span>
          <Badge variant={STATUS_MAP[simulation.status] || 'pending'} />
          <span className="text-xs text-gray-400">{createdDate}</span>
        </div>
        {/* Mobile card */}
        <div className="md:hidden space-y-1">
          <div className="flex items-center justify-between">
            <span className="font-medium text-gray-900">{simulation.candidateName}</span>
            <Badge variant={STATUS_MAP[simulation.status] || 'pending'} />
          </div>
          <p className="text-sm text-gray-600">{simulation.position}</p>
          <p className="text-sm text-gray-500">{simulation.scenarioTitle}</p>
        </div>
      </button>

      {isExpanded && (
        <div className="px-4 md:px-6 pb-4 pt-0 border-t border-gray-100 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-3">
            <span className="text-sm text-gray-500 w-24 flex-shrink-0">후보자 링크:</span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => handleCopy(candidateUrl, 'candidate')}
            >
              {copiedField === 'candidate' ? '복사됨' : '복사'}
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <span className="text-sm text-gray-500 w-24 flex-shrink-0">리포트 링크:</span>
            {simulation.status === 'completed' ? (
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => handleCopy(reportUrl, 'report')}
                >
                  {copiedField === 'report' ? '복사됨' : '복사'}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => window.open(reportUrl, '_blank')}
                >
                  리포트 보기
                </Button>
              </div>
            ) : (
              <span className="text-sm text-gray-400">시뮬레이션 완료 후 생성됩니다</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500 w-24 flex-shrink-0">
              {simulation.status === 'completed' ? '소요시간:' : '현재 상태:'}
            </span>
            <span className="text-sm text-gray-700">
              {simulation.status === 'completed' && simulation.duration
                ? formatDuration(simulation.duration)
                : simulation.status === 'active' && simulation.currentStage
                  ? `${simulation.currentStage}단계 진행 중`
                  : '아직 참여하지 않았습니다'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export { SimulationCard };
