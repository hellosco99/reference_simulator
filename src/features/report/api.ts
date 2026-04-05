import type { Report } from '@/types/report';

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || '';

export async function fetchReport(reportToken: string): Promise<Report | { status: 'generating'; message: string }> {
  const res = await fetch(`${BASE_URL}/api/reports/${reportToken}`);

  if (res.status === 202) {
    return res.json();
  }

  if (!res.ok) {
    throw new Error('리포트를 ���러올 수 없습니다');
  }

  return res.json();
}
