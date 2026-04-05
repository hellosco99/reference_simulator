'use client';

import { useParams } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { PageContainer } from '@/components/layout/PageContainer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { OverallScore } from '@/features/report/components/OverallScore';
import { ScoreCard } from '@/features/report/components/ScoreCard';
import { HighlightSection } from '@/features/report/components/HighlightSection';
import { ReportPDF } from '@/features/report/components/ReportPDF';
import { useReport } from '@/features/report/hooks/useReport';
import { formatDuration } from '@/lib/utils/format';

export default function ReportPage() {
  const params = useParams();
  const reportToken = params.reportToken as string;
  const { state, refetch } = useReport(reportToken);

  // Loading
  if (state.status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <PageContainer maxWidth="lg">
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-6">
              <Skeleton variant="title" className="w-48 mb-4" />
              <div className="grid grid-cols-2 gap-4">
                <Skeleton variant="text" className="w-full" count={3} />
                <Skeleton variant="text" className="w-full" count={3} />
              </div>
            </div>
            <div className="bg-white rounded-xl p-6 flex justify-center">
              <Skeleton variant="avatar" className="w-40 h-40" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Skeleton variant="card" className="h-48" />
              <Skeleton variant="card" className="h-48" />
              <Skeleton variant="card" className="h-48" />
              <Skeleton variant="card" className="h-48" />
            </div>
          </div>
        </PageContainer>
      </div>
    );
  }

  // Generating
  if (state.status === 'generating') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 px-4 text-center">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-blue-500 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-gray-900">리포트가 아직 준비 중입니다</h1>
          <p className="text-gray-500">
            시뮬레이션이 완료되면 자동으로 리포트가 생성됩니다.
          </p>
          <p className="text-sm text-gray-400">10초마다 자동 확인합니다</p>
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
            이 리포트 링크는 존재하지 않거나 만료되었습니다.
            <br />
            HR 담당자에게 문의해주세요.
          </p>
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
          <Button variant="secondary" size="md" onClick={() => refetch()}>
            다시 시도
          </Button>
        </div>
      </div>
    );
  }

  // Ready - full report
  const report = state.data;
  const reportDate = new Date(report.completedAt).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  return (
    <div className="min-h-screen bg-gray-50 print:bg-white">
      <div className="no-print">
        <Header rightContent={<ReportPDF reportId={report.id} />} />
      </div>

      <PageContainer maxWidth="lg" className="print:p-0 print:max-w-none">
        <div className="space-y-6">
          {/* Report Header */}
          <Card variant="default" className="p-6 animate-fade-in">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">팀 핏 리포트</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 text-sm">
              <div className="flex gap-2">
                <span className="text-gray-500 w-20 flex-shrink-0">후보자:</span>
                <span className="text-gray-900 font-medium">{report.candidateName}</span>
              </div>
              <div className="flex gap-2">
                <span className="text-gray-500 w-20 flex-shrink-0">시뮬레이션:</span>
                <span className="text-gray-900">{reportDate}</span>
              </div>
              <div className="flex gap-2">
                <span className="text-gray-500 w-20 flex-shrink-0">포지션:</span>
                <span className="text-gray-900">{report.position}</span>
              </div>
              <div className="flex gap-2">
                <span className="text-gray-500 w-20 flex-shrink-0">소요 시간:</span>
                <span className="text-gray-900">{formatDuration(report.duration)}</span>
              </div>
              <div className="flex gap-2">
                <span className="text-gray-500 w-20 flex-shrink-0">시나리오:</span>
                <span className="text-gray-900">{report.scenarioTitle}</span>
              </div>
              <div className="flex gap-2">
                <span className="text-gray-500 w-20 flex-shrink-0">메시지 수:</span>
                <span className="text-gray-900">{report.messageCount}개</span>
              </div>
            </div>
          </Card>

          {/* Overall Score */}
          <div className="animate-fade-in" style={{ animationDelay: '150ms' }}>
            <OverallScore
              score={report.overallScore}
              summary={report.summary}
              strengths={report.strengths}
              cautions={report.cautions}
            />
          </div>

          {/* Category Scores */}
          <div
            className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fade-in"
            style={{ animationDelay: '300ms' }}
          >
            {report.categories.map((cat, i) => (
              <ScoreCard
                key={i}
                title={cat.name}
                score={cat.score}
                scales={cat.scales}
                analysis={cat.analysis}
              />
            ))}
          </div>

          {/* Highlights */}
          <div className="animate-fade-in" style={{ animationDelay: '450ms' }}>
            <HighlightSection highlights={report.highlights} />
          </div>

          {/* Disclaimer */}
          <Card variant="outlined" className="p-6 animate-fade-in" style={{ animationDelay: '600ms' }}>
            <h2 className="text-base font-semibold text-gray-900 mb-2">참고 사항</h2>
            <p className="text-sm text-gray-500 leading-relaxed">
              이 리포트는 약 10분간의 AI 시뮬레이션을 기반으로 생성되었습니다.
              실제 업무 환경과 차이가 있을 수 있으며, 채용 의사결정의 참고 자료로 활용해주세요.
            </p>
            <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
              <span>생성일: {report.generatedAt ? new Date(report.generatedAt).toLocaleDateString('ko-KR') : reportDate}</span>
              <span>리포트 ID: {report.id.slice(0, 8).toUpperCase()}</span>
            </div>
          </Card>
        </div>
      </PageContainer>
    </div>
  );
}
