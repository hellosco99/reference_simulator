'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { GreetingSection } from '@/features/onboarding/components/GreetingSection';
import { GuideSteps } from '@/features/onboarding/components/GuideSteps';
import { ScenarioPreview } from '@/features/onboarding/components/ScenarioPreview';
import { TeamIntro } from '@/features/onboarding/components/TeamIntro';
import { useSimulationInfo } from '@/features/onboarding/hooks/useSimulationInfo';
import { startSimulation } from '@/features/chat/api';

export default function CandidateOnboardingPage() {
  const params = useParams();
  const router = useRouter();
  const candidateToken = params.candidateToken as string;
  const state = useSimulationInfo(candidateToken);

  const [showConfirm, setShowConfirm] = useState(false);
  const [isStarting, setIsStarting] = useState(false);

  async function handleStart() {
    if (state.status !== 'ready') return;
    setIsStarting(true);
    try {
      await startSimulation(state.data.id);
      router.push(`/sim/${candidateToken}/chat`);
    } catch {
      setIsStarting(false);
    }
  }

  // Loading
  if (state.status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
          <svg className="animate-spin w-8 h-8 text-primary-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <p className="text-gray-500">시뮬레이션 정보를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  // Active - redirect to chat
  if (state.status === 'active') {
    router.push(`/sim/${candidateToken}/chat`);
    return null;
  }

  // Completed
  if (state.status === 'completed') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 px-4 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-2">
            <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-gray-900">이미 완료된 시뮬레이션입니다</h1>
          <p className="text-gray-500">
            {state.candidateName}님은 이미 이 시뮬레이션을 완료했습니다
          </p>
          <p className="text-sm text-gray-400 mt-2">
            문의사항이 있으시면 HR 담당자에게 연락해주세요
          </p>
        </div>
      </div>
    );
  }

  // Not found
  if (state.status === 'not_found') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 px-4 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-2">
            <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-gray-900">유효하지 않은 링크입니다</h1>
          <p className="text-gray-500">
            이 시뮬레이션 링크는 존재하지 않거나 만료되었습니다
          </p>
          <p className="text-sm text-gray-400 mt-2">HR 담당자에게 새 링크를 요청해주세요</p>
        </div>
      </div>
    );
  }

  // Error
  if (state.status === 'error') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 px-4 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-2">
            <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-gray-900">{state.message}</h1>
          <Button variant="secondary" size="md" onClick={() => window.location.reload()}>
            다시 시도
          </Button>
        </div>
      </div>
    );
  }

  // Ready - show onboarding
  const { data } = state;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <PageContainer maxWidth="md">
        <div className="bg-white rounded-2xl shadow-md p-6 md:p-10 animate-fade-in">
          <GreetingSection
            candidateName={data.candidateName}
            position={data.position}
          />

          <div className="border-t border-gray-200 pt-6 mt-6">
            <GuideSteps />
          </div>

          <div className="border-t border-gray-200 pt-6 mt-2">
            <ScenarioPreview
              title={data.scenario.title}
              description={data.scenario.description}
            />
          </div>

          <div className="border-t border-gray-200 pt-6 mt-2">
            <TeamIntro personas={data.personas} />
          </div>

          <div className="border-t border-gray-200 pt-6 mt-2 text-center">
            <p className="text-gray-600 mb-4">준비가 되셨나요?</p>
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={() => setShowConfirm(true)}
              className="max-w-xs mx-auto"
            >
              시뮬레이션 시작하기
            </Button>
            <p className="text-xs text-gray-400 mt-3" role="note">
              시작 후에는 중단할 수 없습니다
            </p>
          </div>
        </div>
      </PageContainer>

      <Modal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        title="시뮬레이션 시작"
        size="sm"
        footer={
          <>
            <Button variant="secondary" size="md" onClick={() => setShowConfirm(false)}>
              취소
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={handleStart}
              loading={isStarting}
            >
              시작
            </Button>
          </>
        }
      >
        <p className="text-sm text-gray-600">
          시뮬레이션을 시작하시겠습니까? 시작 후에는 중단할 수 없습니다.
        </p>
      </Modal>
    </div>
  );
}
