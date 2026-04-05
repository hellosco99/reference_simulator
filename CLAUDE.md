# Company Service Simulator

AI 에이전트 팀으로 구성된 가상 회사의 서비스 개발 시뮬레이터.
사용자는 CEO/의뢰인 역할로, 에이전트 팀에게 서비스 개발을 지시한다.

---

## 회사 구조

```
CEO (사용자)
  │
  ├── PM실: director (프로젝트 매니저)
  │
  ├── 기획팀: planner (서비스 기획자)
  │
  ├── 디자인팀: designer (UI/UX 디자이너)
  │
  └── 개발팀
      ├── architect (시스템 아키텍트 / 팀 리드)
      ├── frontend (프론트엔드 개발자)
      ├── backend (백엔드 개발자)
      └── reviewer (코드 리뷰어 / QA)
```

---

## 에이전트 선택 가이드

사용자의 요청에 따라 적합한 에이전트를 선택한다:

| 상황 | 에이전트 | 예시 |
|------|----------|------|
| 새 프로젝트 시작, 현황 파악, 다음 단계 결정 | `director` | "새로운 서비스를 만들자", "지금 진행 상황이 어때?" |
| 요구사항 정리, 사용자 스토리, MVP 범위 | `planner` | "이 기능의 요구사항을 정리해줘", "MVP 범위를 정해줘" |
| 화면 설계, 컴포넌트 스펙, 디자인 시스템 | `designer` | "화면을 설계해줘", "와이어프레임을 만들어줘" |
| 시스템 설계, API/DB 설계, 모듈 분리 | `architect` | "기술 스펙을 작성해줘", "시스템 구조를 설계해줘" |
| UI 컴포넌트/페이지 구현 | `frontend` | "화면을 구현해줘", "컴포넌트를 만들어줘" |
| API, DB 로직, 서버 구현 | `backend` | "API를 구현해줘", "DB 로직을 작성해줘" |
| 코드 리뷰, QA, 보안 점검 | `reviewer` | "코드를 리뷰해줘", "QA 체크해줘" |

---

## 프로젝트 라이프사이클

모든 프로젝트는 다음 파이프라인을 따른다:

```
brief → plan → design → tech-spec → implementation → review
```

각 단계의 산출물은 `projects/{project-name}/` 디렉토리에 저장된다:

| 단계 | 담당 | 산출물 | 입력 |
|------|------|--------|------|
| brief | director | `brief.md` | 사용자 요청 |
| plan | planner | `plan.md` | `brief.md` |
| design | designer | `design.md` | `plan.md` |
| tech-spec | architect | `tech-spec.md` | `plan.md` + `design.md` |
| implementation | frontend/backend | `implementation.md` + `src/` 코드 | `design.md` + `tech-spec.md` |
| review | reviewer | `review.md` | 전체 문서 + 코드 |

---

## 핵심 규칙

### 에이전트 공통 규칙
1. **작업 전 기존 문서 읽기**: `projects/{name}/` 내 이전 단계 산출물을 반드시 읽고 시작한다.
2. **산출물 작성**: 작업 완료 후 해당 단계의 문서를 `projects/{name}/`에 저장한다.
3. **팀 폴더 업데이트**: 상세 문서는 `teams/{team}/` 하위에도 저장한다.
4. **다음 단계 안내**: 작업 완료 시 다음에 호출할 에이전트와 방법을 안내한다.
5. **이전 결정 존중**: 이전 단계의 결정사항을 임의로 변경하지 않는다. 변경이 필요하면 명시적으로 사유를 밝힌다.

### 상태 관리 규칙
- `company/status.md`는 **director만** 업데이트한다.
- `company/decisions.md`는 **모든 에이전트**가 중요한 의사결정 시 기록한다.
- 각 에이전트는 자신의 산출물에 작성 일시와 상태를 표기한다.

### 문서 작성 규칙
- 파일명: kebab-case (영문)
- 화면별 파일: `{번호}-{화면명}.md` (예: `01-home.md`, `02-login.md`) — 번호는 사용자 흐름 순서
- 문서 내용: 한국어 기본, 코드/기술 용어는 영문 유지
- 상태 표기: `[ ] 미착수` | `[~] 진행중` | `[x] 완료` | `[!] 이슈`

---

## 디렉토리 구조

```
reference_simulator/
├── CLAUDE.md                    # 이 파일 (회사 헌법)
├── company/                     # 전사 공유 문서
│   ├── roadmap.md               # 마스터 로드맵
│   ├── status.md                # 스프린트 상태 대시보드
│   └── decisions.md             # 주요 의사결정 기록
├── teams/
│   ├── planning/                # 기획팀 산출물
│   ├── design/                  # 디자인팀 산출물
│   └── development/             # 개발팀 산출물
├── projects/                    # 프로젝트별 핸드오프 존
│   └── {project-name}/          # brief → plan → design → tech-spec → impl → review
└── src/                         # 소스코드
```
