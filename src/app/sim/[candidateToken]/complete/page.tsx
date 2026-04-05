'use client';

import { useParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Header } from '@/components/layout/Header';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import { cn } from '@/lib/utils/cn';
import { formatDuration } from '@/lib/utils/format';
import { fetchSimulationDetail, submitFeedback } from '@/features/chat/api';
import type { EmotionType } from '@/types/api';

interface SummaryData {
  simulationId: string;
  candidateName: string;
  duration: number;
  messageCount: number;
  completedStages: number;
}

const EMOTIONS: { value: EmotionType; label: string; icon: string }[] = [
  { value: 'good', label: '좋았어요', icon: ':-) ' },
  { value: 'neutral', label: '보통이에요', icon: ':-| ' },
  { value: 'bad', label: '아쉬웠어요', icon: ':-( ' },
];

export default function SimulationCompletePage() {
  const params = useParams();
  const candidateToken = params.candidateToken as string;
  const { toast } = useToast();

  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedEmotion, setSelectedEmotion] = useState<EmotionType | null>(null);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await fetchSimulationDetail(candidateToken);

        // Fetch message count from the complete endpoint response stored in sessionStorage,
        // or count messages via simulation detail
        let messageCount = 0;
        try {
          const stored = sessionStorage.getItem(`sim_complete_${data.id}`);
          if (stored) {
            const parsed = JSON.parse(stored);
            messageCount = parsed.messageCount ?? 0;
          }
        } catch {
          // sessionStorage not available, leave as 0
        }

        setSummary({
          simulationId: data.id,
          candidateName: data.candidateName,
          duration: data.startedAt && data.completedAt
            ? Math.round((new Date(data.completedAt).getTime() - new Date(data.startedAt).getTime()) / 1000)
            : 0,
          messageCount,
          completedStages: data.currentStage || 3,
        });
      } catch {
        setError('데이터를 불러올 수 없습니다');
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [candidateToken]);

  async function handleSubmitFeedback() {
    if (!summary) return;
    if (!selectedEmotion && !comment.trim()) {
      toast('info', '피드백을 선택하거나 의견을 작성해주세요');
      return;
    }

    setIsSubmitting(true);
    try {
      await submitFeedback({
        simulationId: summary.simulationId,
        emotion: selectedEmotion || undefined,
        comment: comment.trim() || undefined,
      });
      setFeedbackSubmitted(true);
      toast('success', '피드백이 전달되었습니다. 감사합니다!');
    } catch {
      toast('error', '피드백 전달에 실패했습니다. 다시 시도해주세요');
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
          <svg className="animate-spin w-8 h-8 text-primary-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-gray-500">결과를 정리하는 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <PageContainer maxWidth="md">
        <div className="bg-white rounded-2xl shadow-md p-6 md:p-10 text-center">
          {/* Completion icon */}
          <div className="mb-4" style={{ animation: 'bounceIn 0.5s ease-out' }}>
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto" aria-hidden="true">
              <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-2" aria-label="시뮬레이션 완료">
            시뮬레이션을 완료했습니다!
          </h1>
          <p className="text-gray-600 mb-1">
            {summary?.candidateName}님, 수고하셨습니다.
          </p>
          <p className="text-gray-500 text-sm mb-6">
            팀과의 협업 시뮬레이션 결과는 HR 담당자에게 전달됩니다.
          </p>

          {/* Summary */}
          {summary && !error && (
            <>
              <div className="border-t border-gray-200 pt-6 mb-6">
                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
                  참여 요약
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <Card variant="outlined" className="p-4 text-center">
                    <p className="text-2xl font-bold text-gray-900" aria-label={`소요 시간 ${formatDuration(summary.duration)}`}>
                      {formatDuration(summary.duration)}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">소요 시간</p>
                  </Card>
                  <Card variant="outlined" className="p-4 text-center">
                    <p className="text-2xl font-bold text-gray-900" aria-label={`메시지 ${summary.messageCount}개`}>
                      {summary.messageCount}개
                    </p>
                    <p className="text-xs text-gray-500 mt-1">보낸 메시지</p>
                  </Card>
                  <Card variant="outlined" className="p-4 text-center col-span-2 md:col-span-1">
                    <p className="text-2xl font-bold text-gray-900" aria-label={`${summary.completedStages}/3 단계 완료`}>
                      {summary.completedStages}/3 단계
                    </p>
                    <p className="text-xs text-gray-500 mt-1">완료 단계</p>
                  </Card>
                </div>
              </div>
            </>
          )}

          {error && (
            <p className="text-sm text-gray-400 mb-6">요약 정보를 불러올 수 없습니다</p>
          )}

          {/* Feedback */}
          {!feedbackSubmitted ? (
            <div className="border-t border-gray-200 pt-6 mb-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">
                시뮬레이션은 어떠셨나요? (선택)
              </h2>

              <div className="flex justify-center gap-3 mb-4" role="radiogroup" aria-label="감정 선택">
                {EMOTIONS.map((emotion) => (
                  <button
                    key={emotion.value}
                    role="radio"
                    aria-checked={selectedEmotion === emotion.value}
                    onClick={() =>
                      setSelectedEmotion(
                        selectedEmotion === emotion.value ? null : emotion.value,
                      )
                    }
                    className={cn(
                      'px-4 py-2 rounded-lg border-2 text-sm font-medium transition-all',
                      selectedEmotion === emotion.value
                        ? 'border-primary-500 bg-primary-50 text-primary-700'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300',
                    )}
                  >
                    {emotion.icon}{emotion.label}
                  </button>
                ))}
              </div>

              <div className="max-w-md mx-auto mb-4">
                <Input
                  variant="textarea"
                  label=""
                  placeholder="추가 의견이 있으시면 자유롭게 작성해주세요 (선택)"
                  value={comment}
                  onChange={setComment}
                  maxLength={500}
                  rows={3}
                />
              </div>

              <Button
                variant="primary"
                size="md"
                onClick={handleSubmitFeedback}
                loading={isSubmitting}
                fullWidth
                className="max-w-xs mx-auto"
              >
                피드백 제출하기
              </Button>
            </div>
          ) : (
            <div className="border-t border-gray-200 pt-6 mb-6 animate-fade-in">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-gray-600 font-medium">피드백을 보내주셔서 감사합니다!</p>
            </div>
          )}

          {/* Closing */}
          <div className="border-t border-gray-200 pt-6">
            <p className="text-sm text-gray-400">
              이 탭을 닫으셔도 됩니다.
              <br />
              문의사항이 있으시면 HR 담당자에게 연락해주세요.
            </p>
          </div>
        </div>
      </PageContainer>
    </div>
  );
}
