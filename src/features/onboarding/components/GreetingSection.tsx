interface GreetingSectionProps {
  candidateName: string;
  position: string;
}

function GreetingSection({ candidateName, position }: GreetingSectionProps) {
  return (
    <div className="text-center mb-8">
      <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
        안녕하세요, {candidateName}님!
      </h1>
      <p className="text-gray-600 text-base md:text-lg">
        <span className="font-medium">{position}</span> 포지션에 대한
        <br className="md:hidden" /> 팀 핏 시뮬레이션에 초대되었습니다
      </p>
    </div>
  );
}

export { GreetingSection };
