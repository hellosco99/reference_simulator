import { Card } from '@/components/ui/Card';
import { CircularProgress } from './CircularProgress';

interface OverallScoreProps {
  score: number;
  summary: string;
  strengths: string[];
  cautions: string[];
}

function OverallScore({ score, summary, strengths, cautions }: OverallScoreProps) {
  return (
    <Card variant="elevated" className="p-6 md:p-8">
      <h2 className="text-xl font-bold text-gray-900 mb-6 text-center">종합 팀 핏 스코어</h2>

      <div className="flex justify-center mb-6">
        <CircularProgress value={score} />
      </div>

      <p className="text-center text-gray-600 mb-6 max-w-md mx-auto italic">
        &ldquo;{summary}&rdquo;
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h3 className="text-sm font-semibold text-green-700 mb-2">강점</h3>
          <ul className="space-y-1.5">
            {strengths.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                <span className="text-green-500 flex-shrink-0">+</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-amber-700 mb-2">주의 포인트</h3>
          <ul className="space-y-1.5">
            {cautions.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                <span className="text-amber-500 flex-shrink-0">-</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}

export { OverallScore };
