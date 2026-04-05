'use client';

import { useParams } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { PageContainer } from '@/components/layout/PageContainer';
import { SetupForm } from '@/features/simulation/components/SetupForm';

export default function SimulationSetupPage() {
  const params = useParams();
  const dashboardId = params.dashboardId as string;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header showHelp />
      <PageContainer maxWidth="lg">
        <SetupForm dashboardId={dashboardId} />
      </PageContainer>
    </div>
  );
}
