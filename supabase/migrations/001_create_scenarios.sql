-- ============================================================================
-- 001: Create scenarios table + seed data
-- ============================================================================

CREATE TABLE IF NOT EXISTS scenarios (
  id VARCHAR(50) PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  difficulty SMALLINT NOT NULL CHECK (difficulty BETWEEN 1 AND 5),
  estimated_minutes SMALLINT NOT NULL DEFAULT 10,
  system_prompt TEXT NOT NULL,
  conflict_points JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true
);

-- Seed data: 4 scenarios for MVP
INSERT INTO scenarios (id, title, description, difficulty, estimated_minutes, system_prompt, conflict_points) VALUES
(
  'scenario-new-feature',
  '새 기능 기획 회의',
  '2주 내 사용자 대시보드를 출시해야 합니다. 기능 우선순위를 정하고 역할을 분배하세요.',
  2,
  10,
  '상황: 우리 팀은 2주 내에 사용자 대시보드 기능을 출시해야 합니다. 오늘 킥오프 미팅에서 기능 범위를 확정하고, 우선순위를 정하며, 각자 역할을 분배해야 합니다.',
  '[{"topic":"히트맵 기능의 우선순위","leaderPosition":"히트맵은 고객이 직접 요청한 기능이라 1순위로 넣어야 해요.","seniorPosition":"히트맵 구현에는 복잡한 데이터 파이프라인이 필요합니다. 2주 내에 하려면 품질 이슈가 생길 수 있어요.","juniorPosition":"먼저 기본 지표 카드를 탄탄하게 만들고 히트맵은 그 다음이 어떨까요?"},{"topic":"알림 설정 기능의 범위","leaderPosition":"알림은 이메일 알림까지 포함해야 합니다.","seniorPosition":"이메일 알림은 별도 인프라가 필요합니다. 인앱 알림만 먼저 구현하는 게 현실적입니다.","juniorPosition":"사용자 입장에서는 인앱 알림만으로도 충분할 것 같아요."}]'::jsonb
),
(
  'scenario-incident',
  '장애 대응 회의',
  '서비스 장애가 발생했습니다. 원인을 분석하고 재발 방지 대책을 수립하세요.',
  3,
  10,
  '상황: 오늘 오전 10시에 프로덕션 서비스에서 30분간 장애가 발생했습니다. 현재는 복구되었지만, 원인 분석과 재발 방지 대책을 논의해야 합니다.',
  '[{"topic":"근본 원인 vs 즉시 조치","leaderPosition":"고객 신뢰 회복이 급합니다. 지금 당장 모니터링 알림을 강화하고, 커넥션 풀 설정을 늘리는 게 우선이에요.","seniorPosition":"근본 원인을 찾지 않으면 또 터집니다. 3일 전 배포한 대량 조회 기능의 쿼리 분석이 먼저입니다.","juniorPosition":"둘 다 중요한 것 같은데, 병렬로 진행할 수 있지 않을까요?"},{"topic":"배포 롤백 여부","leaderPosition":"원인이면 일단 롤백하고 안정화한 다음에 수정해서 재배포합시다.","seniorPosition":"롤백하면 이미 해당 기능을 쓰고 있는 고객 데이터에 문제가 생길 수 있어요.","juniorPosition":"고객 입장에서는 기능이 갑자기 사라지는 것도 혼란스러울 것 같아요."}]'::jsonb
),
(
  'scenario-sprint',
  '스프린트 계획',
  '다음 스프린트의 목표를 설정하고, 태스크를 정의하며, 일정을 수립하세요.',
  2,
  10,
  '상황: 2주 스프린트가 시작됩니다. 이번 스프린트의 목표를 설정하고, 백로그에서 태스크를 선정하며, 팀원별 역할을 분배해야 합니다.',
  '[{"topic":"신규 기능 vs 버그 수정 비중","leaderPosition":"검색 기능 고도화는 PM이 다음 주 고객 미팅에서 데모할 예정이에요. 이건 반드시 들어가야 합니다.","seniorPosition":"로그인 간헐적 실패가 계속 방치되면 사용자 이탈이 발생합니다. 버그 수정이 우선이에요.","juniorPosition":"둘 다 하면 안 될까요? 제가 버그 수정을 좀 더 맡아볼 수 있어요."},{"topic":"기술 부채 처리 시점","leaderPosition":"기술 부채는 여유가 있을 때 하는 거예요. 이번 스프린트는 기능 + 버그에 집중합시다.","seniorPosition":"API 캐싱을 안 하면 다음 달 트래픽 증가 때 또 장애가 날 수 있어요.","juniorPosition":"테스트 커버리지 올리는 건 새 기능 개발하면서 같이 할 수 있을 것 같아요."}]'::jsonb
),
(
  'scenario-tech-debt',
  '기술 부채 정리',
  '팀의 기술 부채를 파악하고 개선 우선순위를 결정하세요.',
  4,
  10,
  '상황: 최근 서비스가 빠르게 성장하면서 기술 부채가 누적되었습니다. 팀 차원에서 기술 부채를 정리하고 개선 로드맵을 수립해야 합니다.',
  '[{"topic":"마이크로서비스 전환 시기","leaderPosition":"마이크로서비스 전환은 팀 규모가 더 커진 후에 해도 됩니다. 지금은 모놀리스 내에서 모듈 분리만 합시다.","seniorPosition":"지금 분리하지 않으면 나중에 더 비용이 커요. 최소한 인증과 알림 서비스는 분리해야 합니다.","juniorPosition":"도메인별로 패키지를 나누는 것만으로도 큰 효과가 있을 것 같아요."},{"topic":"테스트 vs CI/CD 우선순위","leaderPosition":"CI/CD 파이프라인이 우선이에요. 배포 자동화만 되어도 운영 부담이 크게 줄어요.","seniorPosition":"테스트 없이 CI/CD를 만들면 의미가 없어요. 테스트 커버리지 먼저 올려야 합니다.","juniorPosition":"둘 다 동시에 진행할 수 있을 것 같아요."}]'::jsonb
)
ON CONFLICT (id) DO NOTHING;
