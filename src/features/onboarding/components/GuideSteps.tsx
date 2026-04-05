const STEPS = [
  {
    number: 1,
    title: '가상의 프로젝트 킥오프 미팅에 참여합니다.',
    description: 'AI 팀원 3명과 함께 프로젝트 계획을 세워보세요.',
  },
  {
    number: 2,
    title: '약 10분이 소요됩니다.',
    description: '3단계로 진행되며, 각 단계마다 시간 가이드가 제공됩니다.',
  },
  {
    number: 3,
    title: '정답은 없습니다.',
    description: '평소 업무할 때처럼 자연스럽게 의견을 나눠주세요.',
  },
];

function GuideSteps() {
  return (
    <div className="mb-8">
      <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
        이런 시뮬레이션이에요
      </h2>
      <ol className="space-y-4">
        {STEPS.map((step) => (
          <li key={step.number} className="flex gap-4">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center font-semibold text-sm">
              {step.number}
            </div>
            <div>
              <p className="font-medium text-gray-900">{step.title}</p>
              <p className="text-sm text-gray-500">{step.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export { GuideSteps };
