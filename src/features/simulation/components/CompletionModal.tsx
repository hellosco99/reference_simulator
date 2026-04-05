'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { CreateSimulationResponse } from '@/types/simulation';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { copyToClipboard } from '@/lib/utils/clipboard';

interface CompletionModalProps {
  result: CreateSimulationResponse;
  candidateName: string;
  position: string;
  scenarioTitle: string;
  dashboardId: string;
}

function CompletionModal({
  result,
  candidateName,
  position,
  scenarioTitle,
  dashboardId,
}: CompletionModalProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleCopy = async (url: string, field: string) => {
    const success = await copyToClipboard(url);
    if (success) {
      setCopiedField(field);
      toast('success', '링크가 복사되었습니다');
      setTimeout(() => setCopiedField(null), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/50 animate-fade-in">
      <div
        className="w-full max-w-lg bg-white rounded-2xl shadow-xl animate-scale-in p-6 md:p-8"
        role="dialog"
        aria-modal="true"
        aria-labelledby="completion-title"
      >
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 id="completion-title" className="text-xl font-bold text-gray-900 mb-2">
            시뮬레이션이 생성되었습니다!
          </h2>
          <div className="text-sm text-gray-600 space-y-0.5">
            <p>후보자: {candidateName}</p>
            <p>포지션: {position}</p>
            <p>시나리오: {scenarioTitle}</p>
          </div>
        </div>

        <div className="border-t border-gray-200 pt-5 space-y-5">
          <LinkField
            label="후보자 참여 링크"
            url={result.candidateUrl}
            helpText="이 링크를 후보자에게 전달하세요"
            copied={copiedField === 'candidate'}
            onCopy={() => handleCopy(result.candidateUrl, 'candidate')}
          />
          <LinkField
            label="리포트 열람 링크"
            url={result.reportUrl}
            helpText="이 링크를 팀 리드에게 공유하세요"
            copied={copiedField === 'report'}
            onCopy={() => handleCopy(result.reportUrl, 'report')}
          />
        </div>

        <div className="border-t border-gray-200 mt-5 pt-5 text-center">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={() => router.push(`/hr/${dashboardId}`)}
          >
            대시보드로 돌아가기
          </Button>
        </div>
      </div>
    </div>
  );
}

function LinkField({
  label,
  url,
  helpText,
  copied,
  onCopy,
}: {
  label: string;
  url: string;
  helpText: string;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <div>
      <p className="text-sm font-medium text-gray-700 mb-1.5">{label}</p>
      <div className="flex items-center gap-2">
        <div className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-600 truncate">
          {url}
        </div>
        <Button variant="secondary" size="sm" onClick={onCopy}>
          {copied ? '복사됨' : '복사'}
        </Button>
      </div>
      <p className="text-xs text-gray-400 mt-1">{helpText}</p>
    </div>
  );
}

export { CompletionModal };
