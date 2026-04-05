'use client';

import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';
import { useState } from 'react';

interface ReportPDFProps {
  reportId: string;
}

function ReportPDF({ reportId }: ReportPDFProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const { toast } = useToast();

  async function handleDownload() {
    setIsGenerating(true);
    try {
      // Use browser print as a lightweight PDF solution for MVP
      window.print();
      toast('success', 'PDF가 다운로드되었습니다');
    } catch {
      toast('error', 'PDF 다운로드에 실패했습니다. 다시 시도해주세요');
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <Button
      variant="secondary"
      size="md"
      onClick={handleDownload}
      loading={isGenerating}
      aria-label="리포트를 PDF로 다운로드"
    >
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
      PDF 다운로드
    </Button>
  );
}

export { ReportPDF };
