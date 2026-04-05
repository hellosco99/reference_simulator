import { Card } from '@/components/ui/Card';
import type { ReportHighlight } from '@/types/report';

interface HighlightSectionProps {
  highlights: ReportHighlight[];
}

function HighlightSection({ highlights }: HighlightSectionProps) {
  return (
    <Card variant="default" className="p-6 md:p-8">
      <h2 className="text-xl font-bold text-gray-900 mb-6">주요 대화 하이라이트</h2>

      <div className="space-y-8">
        {highlights.map((highlight, index) => (
          <div key={index}>
            {/* Stage divider */}
            <div className="flex items-center gap-3 mb-4">
              <div className="h-px bg-gray-200 flex-1" />
              <span className="text-sm font-medium text-gray-500">
                {highlight.stage}단계: {highlight.stageTitle}
              </span>
              <div className="h-px bg-gray-200 flex-1" />
            </div>

            {/* Context */}
            <p className="text-sm text-gray-500 italic mb-3">[배경] {highlight.context}</p>

            {/* Quote */}
            <blockquote className="border-l-4 border-primary-500 bg-primary-50 rounded-r-lg px-4 py-3 mb-3 hover:bg-primary-100 transition-colors">
              <p className="text-base text-gray-800">{highlight.quote}</p>
            </blockquote>

            {/* Analysis */}
            <div className="flex items-start gap-2 pl-4">
              <span className="text-gray-400 flex-shrink-0">-&gt;</span>
              <p className="text-sm text-gray-700">
                <span className="font-medium">[분석]</span> {highlight.analysis}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export { HighlightSection };
