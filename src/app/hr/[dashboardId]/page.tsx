'use client';

import { useParams, useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { SimulationList } from '@/features/simulation/components/SimulationList';
import { useSimulations } from '@/features/simulation/hooks/useSimulations';

const STATUS_OPTIONS = [
  { value: 'all', label: '전체 상태' },
  { value: 'pending', label: '대기중' },
  { value: 'active', label: '진행중' },
  { value: 'completed', label: '완료' },
];

const PAGE_SIZE = 10;

export default function HRDashboardPage() {
  const params = useParams();
  const router = useRouter();
  const dashboardId = params.dashboardId as string;

  const {
    simulations,
    total,
    page,
    isLoading,
    error,
    search,
    statusFilter,
    setSearch,
    setStatusFilter,
    setPage,
    refetch,
  } = useSimulations({ dashboardId, limit: PAGE_SIZE });

  const totalPages = Math.ceil(total / PAGE_SIZE);

  const handleCreateNew = () => {
    router.push(`/hr/${dashboardId}/new`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header showHelp />
      <PageContainer>
        {/* Title + CTA */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <h1 className="text-2xl font-bold text-gray-900">시뮬레이션 관리</h1>
          <Button
            variant="primary"
            size="lg"
            onClick={handleCreateNew}
            className="sm:w-auto w-full"
          >
            + 새 시뮬레이션 만들기
          </Button>
        </div>

        {/* Search + Filter */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="flex-1 sm:flex-[7]">
            <Input
              label=""
              variant="text"
              placeholder="시뮬레이션 검색..."
              value={search}
              onChange={setSearch}
            />
          </div>
          <div className="sm:flex-[3]">
            <Input
              label=""
              variant="select"
              options={STATUS_OPTIONS}
              value={statusFilter}
              onChange={setStatusFilter}
            />
          </div>
        </div>

        {/* Simulation List */}
        <SimulationList
          simulations={simulations}
          isLoading={isLoading}
          error={error}
          onRetry={refetch}
          onCreateNew={handleCreateNew}
        />

        {/* Pagination */}
        {totalPages > 1 && !isLoading && !error && (
          <div className="flex items-center justify-center gap-2 mt-6" aria-label="페이지 탐색">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPage(page - 1)}
              disabled={page <= 1}
            >
              &lt; 이전
            </Button>
            <span className="text-sm text-gray-600">
              페이지 {page} / {totalPages}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPage(page + 1)}
              disabled={page >= totalPages}
            >
              다음 &gt;
            </Button>
          </div>
        )}
      </PageContainer>
    </div>
  );
}
