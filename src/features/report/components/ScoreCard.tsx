import { Card } from '@/components/ui/Card';
import { ScaleBar } from './ScaleBar';
import type { ScaleItem } from '@/types/report';

interface ScoreCardProps {
  title: string;
  score: number;
  scales: ScaleItem[];
  analysis: string;
}

function ScoreCard({ title, score, scales, analysis }: ScoreCardProps) {
  return (
    <Card variant="elevated" className="p-5">
      <h3 className="text-base font-semibold text-gray-900 mb-3">{title}</h3>

      <div className="text-center mb-4">
        <span className="text-3xl font-bold text-primary-500">{score}</span>
        <span className="text-sm text-gray-400"> /100</span>
      </div>

      <div className="space-y-2.5 mb-4">
        {scales.map((scale, i) => (
          <ScaleBar
            key={i}
            leftLabel={scale.leftLabel}
            rightLabel={scale.rightLabel}
            value={scale.value}
          />
        ))}
      </div>

      <div className="border-t border-gray-200 pt-3">
        <p className="text-sm text-gray-600 leading-relaxed">{analysis}</p>
      </div>
    </Card>
  );
}

export { ScoreCard };
