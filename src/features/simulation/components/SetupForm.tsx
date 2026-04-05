'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { StageIndicator } from '@/components/ui/StageIndicator';
import { Modal } from '@/components/ui/Modal';
import { useToast } from '@/components/ui/Toast';
import { ScenarioSelector } from './ScenarioSelector';
import { CompletionModal } from './CompletionModal';
import { useCreateSimulation } from '../hooks/useCreateSimulation';
import { fetchScenarios } from '../api';
import type { Scenario } from '@/types/scenario';
import type { CreateSimulationResponse } from '@/types/simulation';

interface SetupFormProps {
  dashboardId: string;
}

function SetupForm({ dashboardId }: SetupFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const { create, isLoading: isCreating } = useCreateSimulation();

  const [step, setStep] = useState<1 | 2>(1);
  const [candidateName, setCandidateName] = useState('');
  const [position, setPosition] = useState('');
  const [memo, setMemo] = useState('');
  const [scenarioId, setScenarioId] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [scenariosLoading, setScenariosLoading] = useState(true);
  const [scenariosError, setScenariosError] = useState<string | null>(null);

  const [result, setResult] = useState<CreateSimulationResponse | null>(null);
  const [showBackConfirm, setShowBackConfirm] = useState(false);

  useEffect(() => {
    loadScenarios();
  }, []);

  async function loadScenarios() {
    setScenariosLoading(true);
    setScenariosError(null);
    try {
      const data = await fetchScenarios();
      setScenarios(data.scenarios);
    } catch (err) {
      setScenariosError(err instanceof Error ? err.message : '시나리오 로드 실패');
    } finally {
      setScenariosLoading(false);
    }
  }

  function validateStep1(): boolean {
    const newErrors: Record<string, string> = {};
    if (!candidateName.trim()) newErrors.candidateName = '후보자 이름을 입력해주세요';
    if (!position.trim()) newErrors.position = '지원 포지션을 입력해주세요';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function handleNext() {
    if (validateStep1()) {
      setStep(2);
    }
  }

  function handleBack() {
    if (step === 2) {
      setStep(1);
    } else {
      if (candidateName || position || memo) {
        setShowBackConfirm(true);
      } else {
        router.push(`/hr/${dashboardId}`);
      }
    }
  }

  async function handleCreate() {
    if (!scenarioId) {
      toast('warning', '시나리오를 선택해주세요');
      return;
    }

    try {
      const res = await create({
        candidateName: candidateName.trim(),
        position: position.trim(),
        memo: memo.trim() || undefined,
        scenarioId,
        dashboardId,
      });
      setResult(res);
    } catch {
      toast('error', '시뮬레이션 생성에 실패했습니다. 다시 시도해주세요');
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Back button + title */}
      <div className="mb-6">
        <button
          onClick={handleBack}
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-3"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          뒤로
        </button>
        <h1 className="text-2xl font-bold text-gray-900">새 시뮬레이션 만들기</h1>
      </div>

      {/* Step indicator */}
      <div className="flex justify-center mb-8">
        <StageIndicator
          currentStage={step as 1 | 2 | 3}
          totalStages={2}
          labels={['후보자 정보', '시나리오 선택']}
        />
      </div>

      {/* Step 1: Candidate Info */}
      {step === 1 && (
        <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-5">
          <Input
            label="후보자 이름"
            placeholder="예: 홍길동"
            required
            value={candidateName}
            onChange={(v) => {
              setCandidateName(v);
              if (errors.candidateName) setErrors((e) => ({ ...e, candidateName: '' }));
            }}
            error={errors.candidateName}
          />
          <Input
            label="지원 포지션"
            placeholder="예: 프론트엔드 개발자"
            required
            value={position}
            onChange={(v) => {
              setPosition(v);
              if (errors.position) setErrors((e) => ({ ...e, position: '' }));
            }}
            error={errors.position}
          />
          <Input
            variant="textarea"
            label="추가 메모 (선택)"
            placeholder="후보자에 대한 참고 사항을 입력하세요"
            value={memo}
            onChange={setMemo}
            maxLength={500}
            rows={3}
          />
          <div className="flex justify-end pt-2">
            <Button variant="primary" size="lg" onClick={handleNext}>
              다음: 시나리오
              <svg className="w-4 h-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Button>
          </div>
        </div>
      )}

      {/* Step 2: Scenario Selection */}
      {step === 2 && (
        <div className="space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-1">시나리오를 선택하세요</h2>
            <p className="text-sm text-gray-500">
              후보자가 AI 팀원들과 함께 수행할 프로젝트 상황입니다
            </p>
          </div>

          <ScenarioSelector
            scenarios={scenarios}
            selectedId={scenarioId}
            onSelect={setScenarioId}
            isLoading={scenariosLoading}
            error={scenariosError}
            onRetry={loadScenarios}
          />

          <div className="flex justify-between pt-2">
            <Button variant="ghost" size="lg" onClick={() => setStep(1)}>
              <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              이전
            </Button>
            <Button
              variant="primary"
              size="lg"
              onClick={handleCreate}
              loading={isCreating}
              disabled={!scenarioId}
            >
              시뮬레이션 생성하기
            </Button>
          </div>
        </div>
      )}

      {/* Completion Modal */}
      {result && (
        <CompletionModal
          result={result}
          candidateName={candidateName}
          position={position}
          scenarioTitle={scenarios.find((s) => s.id === scenarioId)?.title || ''}
          dashboardId={dashboardId}
        />
      )}

      {/* Back Confirmation Modal */}
      <Modal
        isOpen={showBackConfirm}
        onClose={() => setShowBackConfirm(false)}
        title="뒤로 가시겠습니까?"
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="md" onClick={() => setShowBackConfirm(false)}>
              취소
            </Button>
            <Button variant="primary" size="md" onClick={() => router.push(`/hr/${dashboardId}`)}>
              뒤로 가기
            </Button>
          </>
        }
      >
        <p className="text-sm text-gray-600">입력한 내용은 저장되지 않습니다.</p>
      </Modal>
    </div>
  );
}

export { SetupForm };
