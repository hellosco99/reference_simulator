import { Avatar } from '@/components/ui/Avatar';
import type { Persona } from '@/types/scenario';

interface TeamIntroProps {
  personas: Persona[];
}

function TeamIntro({ personas }: TeamIntroProps) {
  return (
    <div className="mb-8" aria-label="AI 팀원 소개">
      <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
        함께할 팀원을 소개합니다
      </h2>
      <div className="space-y-3">
        {personas.map((persona, index) => (
          <div
            key={persona.id}
            className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 animate-fade-in"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <Avatar size="md" name={persona.name} personaId={persona.id} />
            <div>
              <p className="font-medium text-gray-900">
                {persona.name} ({persona.role})
              </p>
              <p className="text-sm text-gray-500">{persona.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export { TeamIntro };
