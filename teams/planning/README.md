# 기획팀 (Planning Team)

## 담당 에이전트
- **planner**: 서비스 기획, 요구사항 정의, 사용자 스토리 작성

## 산출물 구조

```
teams/planning/
├── requirements/          # 요구사항 정의서
│   └── {feature-name}.md
└── user-stories/          # 사용자 스토리
    └── {feature-name}.md
```

## 요구사항 정의서 템플릿

```markdown
# {기능명} 요구사항 정의서

## 개요
- **프로젝트**: {프로젝트명}
- **작성자**: planner
- **작성일**: YYYY-MM-DD
- **상태**: 초안 | 리뷰중 | 확정

## 배경 & 목적
{왜 이 기능이 필요한가}

## 타겟 사용자
{누가 사용하는가}

## 핵심 요구사항
### 필수 (Must-have)
1. ...

### 권장 (Should-have)
1. ...

### 선택 (Nice-to-have)
1. ...

## 성공 지표 (KPI)
- ...

## 제약 조건
- ...

## MVP 범위
{첫 번째 릴리스에 포함할 최소 범위}
```

## 사용자 스토리 템플릿

```markdown
# {기능명} 사용자 스토리

## US-001: {스토리 제목}
- **As a** {사용자 유형}
- **I want** {기능/행동}
- **So that** {가치/이유}

### 인수 조건 (Acceptance Criteria)
- [ ] ...
- [ ] ...

### 우선순위
- Impact: H/M/L
- Effort: H/M/L
```
