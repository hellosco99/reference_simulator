# 개발팀 (Development Team)

## 담당 에이전트
- **architect**: 시스템 아키텍처 설계, API/DB 설계, 모듈 분리, 작업 배정
- **frontend**: UI 컴포넌트/페이지 구현
- **backend**: API, DB 로직, 서버 구현
- **reviewer**: 코드 리뷰, QA, 보안 점검

## 산출물 구조

```
teams/development/
├── architecture/          # 아키텍처 문서
│   └── {feature-name}.md
├── specs/                 # 기술 스펙 (API, DB 스키마)
│   └── {feature-name}.md
└── reviews/               # 코드 리뷰 리포트
    └── {feature-name}.md
```

## 기술 스펙 템플릿

```markdown
# {기능명} 기술 스펙

## 개요
- **프로젝트**: {프로젝트명}
- **작성자**: architect
- **작성일**: YYYY-MM-DD
- **상태**: 초안 | 리뷰중 | 확정

## 시스템 아키텍처
{모듈 구조, 의존성 다이어그램}

## 디렉토리 구조
{src/ 하위 파일/폴더 구조}

## API 설계
### {엔드포인트}
- Method: GET/POST/PUT/DELETE
- Path: /api/...
- Request: {...}
- Response: {...}

## DB 스키마
### {테이블명}
| 컬럼 | 타입 | 설명 |
|------|------|------|
| ... | ... | ... |

## 개발 작업 배정
### Frontend
- 담당 범위: {디렉토리/파일}
- 의존 인터페이스: {다른 모듈에서 제공받는 것}
- 제공 인터페이스: {다른 모듈에 노출하는 것}
- 완료 기준: ...

### Backend
- 담당 범위: {디렉토리/파일}
- 의존 인터페이스: ...
- 제공 인터페이스: ...
- 완료 기준: ...
```

## 코드 리뷰 템플릿

```markdown
# {기능명} 코드 리뷰

## 개요
- **리뷰어**: reviewer
- **리뷰일**: YYYY-MM-DD
- **대상**: {리뷰 대상 범위}

## 리뷰 결과 요약
- CRITICAL: {개수}
- WARNING: {개수}
- SUGGESTION: {개수}

## 상세 피드백

### [CRITICAL] {제목}
- **파일**: {파일경로:라인번호}
- **문제**: ...
- **수정안**: ...

### [WARNING] {제목}
- **파일**: {파일경로:라인번호}
- **문제**: ...
- **수정안**: ...

## 최종 판정
- [ ] 승인 (Approve)
- [ ] 수정 요청 (Request Changes)
```
