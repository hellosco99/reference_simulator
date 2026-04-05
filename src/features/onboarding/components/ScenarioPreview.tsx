import { Card } from '@/components/ui/Card';

interface ScenarioPreviewProps {
  title: string;
  description: string;
}

function ScenarioPreview({ title, description }: ScenarioPreviewProps) {
  return (
    <div className="mb-8">
      <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
        시나리오
      </h2>
      <Card variant="outlined" className="p-4">
        <p className="font-semibold text-gray-900 mb-1">{title}</p>
        <p className="text-sm text-gray-600 italic">&ldquo;{description}&rdquo;</p>
      </Card>
    </div>
  );
}

export { ScenarioPreview };
