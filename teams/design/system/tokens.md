# 디자인 토큰 (Design Tokens)

> TailwindCSS 호환 네이밍 규칙 사용

## 색상 (Colors)

### Primary
| 토큰 | 값 | 용도 |
|------|-----|------|
| `primary-50` | `#EEF2FF` | 배경 하이라이트 |
| `primary-100` | `#E0E7FF` | 호버 배경 |
| `primary-500` | `#6366F1` | 기본 CTA, 링크 |
| `primary-600` | `#4F46E5` | 호버 CTA |
| `primary-700` | `#4338CA` | 액티브 CTA |
| `primary-900` | `#312E81` | 진한 텍스트 강조 |

### Neutral (Gray)
| 토큰 | 값 | 용도 |
|------|-----|------|
| `gray-50` | `#F9FAFB` | 페이지 배경 |
| `gray-100` | `#F3F4F6` | 카드 배경, 구분선 배경 |
| `gray-200` | `#E5E7EB` | 보더, 구분선 |
| `gray-300` | `#D1D5DB` | 비활성 보더 |
| `gray-400` | `#9CA3AF` | 플레이스홀더 |
| `gray-500` | `#6B7280` | 보조 텍스트 |
| `gray-700` | `#374151` | 본문 텍스트 |
| `gray-900` | `#111827` | 제목 텍스트 |

### Semantic
| 토큰 | 값 | 용도 |
|------|-----|------|
| `success-50` | `#F0FDF4` | 성공 배경 |
| `success-500` | `#22C55E` | 성공 아이콘, 텍스트 |
| `success-700` | `#15803D` | 성공 강조 |
| `warning-50` | `#FFFBEB` | 경고 배경 |
| `warning-500` | `#F59E0B` | 경고 아이콘, 텍스트 |
| `error-50` | `#FEF2F2` | 에러 배경 |
| `error-500` | `#EF4444` | 에러 아이콘, 텍스트 |
| `error-700` | `#B91C1C` | 에러 강조 |
| `info-50` | `#EFF6FF` | 정보 배경 |
| `info-500` | `#3B82F6` | 정보 아이콘, 텍스트 |

### Surface
| 토큰 | 값 | 용도 |
|------|-----|------|
| `surface-page` | `#F9FAFB` | 페이지 배경 |
| `surface-card` | `#FFFFFF` | 카드, 모달 배경 |
| `surface-overlay` | `rgba(0,0,0,0.5)` | 오버레이 |
| `surface-chat` | `#F3F4F6` | 채팅 영역 배경 |

### 채팅 페르소나 색상
| 토큰 | 값 | 용도 |
|------|-----|------|
| `persona-leader` | `#6366F1` | 팀장 아바타/이름 |
| `persona-senior` | `#8B5CF6` | 대리 아바타/이름 |
| `persona-junior` | `#06B6D4` | 팀원 아바타/이름 |
| `persona-candidate` | `#10B981` | 후보자 아바타/이름 |

## 타이포그래피 (Typography)

### Font Family
- **기본**: `"Pretendard", -apple-system, BlinkMacSystemFont, system-ui, sans-serif`
- **모노스페이스**: `"JetBrains Mono", "Fira Code", monospace`

### Font Sizes
| 토큰 | 크기 | Line Height | 용도 |
|------|------|-------------|------|
| `text-xs` | 12px | 16px | 캡션, 타임스탬프 |
| `text-sm` | 14px | 20px | 보조 텍스트, 라벨 |
| `text-base` | 16px | 24px | 본문 |
| `text-lg` | 18px | 28px | 서브 제목 |
| `text-xl` | 20px | 28px | 섹션 제목 |
| `text-2xl` | 24px | 32px | 페이지 제목 |
| `text-3xl` | 30px | 36px | 히어로 제목 |
| `text-4xl` | 36px | 40px | 대형 히어로 |

### Font Weights
| 토큰 | 값 | 용도 |
|------|-----|------|
| `font-normal` | 400 | 본문 |
| `font-medium` | 500 | 강조 본문, 라벨 |
| `font-semibold` | 600 | 소제목, 버튼 |
| `font-bold` | 700 | 제목 |

## 간격 (Spacing)

| 토큰 | 값 | 용도 |
|------|-----|------|
| `space-1` | 4px | 인라인 요소 간격 |
| `space-2` | 8px | 아이콘-텍스트 간격, 채팅 메시지 내부 |
| `space-3` | 12px | 폼 요소 내부 패딩 |
| `space-4` | 16px | 카드 내부 패딩, 리스트 아이템 간격 |
| `space-5` | 20px | 섹션 내부 간격 |
| `space-6` | 24px | 카드 패딩 (Desktop) |
| `space-8` | 32px | 섹션 간 간격 |
| `space-10` | 40px | 대형 섹션 간 간격 |
| `space-12` | 48px | 페이지 상하 패딩 |
| `space-16` | 64px | 히어로 섹션 패딩 |

## 테두리 (Border)

| 토큰 | 값 | 용도 |
|------|-----|------|
| `border-default` | `1px solid #E5E7EB` | 기본 보더 |
| `border-focus` | `2px solid #6366F1` | 포커스 링 |
| `rounded-sm` | 4px | 뱃지, 태그 |
| `rounded-md` | 8px | 입력 필드, 버튼 |
| `rounded-lg` | 12px | 카드 |
| `rounded-xl` | 16px | 모달, 대형 카드 |
| `rounded-full` | 9999px | 아바타, 원형 버튼 |

## 그림자 (Shadow)

| 토큰 | 값 | 용도 |
|------|-----|------|
| `shadow-sm` | `0 1px 2px rgba(0,0,0,0.05)` | 버튼, 입력 필드 |
| `shadow-md` | `0 4px 6px -1px rgba(0,0,0,0.1)` | 카드 |
| `shadow-lg` | `0 10px 15px -3px rgba(0,0,0,0.1)` | 드롭다운, 팝오버 |
| `shadow-xl` | `0 20px 25px -5px rgba(0,0,0,0.1)` | 모달 |

## 브레이크포인트 (Breakpoints)

| 토큰 | 값 | 설명 |
|------|-----|------|
| `sm` | 640px | 소형 모바일 |
| `md` | 768px | 태블릿 |
| `lg` | 1024px | 소형 데스크탑 |
| `xl` | 1280px | 데스크탑 |
| `2xl` | 1536px | 대형 데스크탑 |

## 애니메이션 (Animation)

| 토큰 | 값 | 용도 |
|------|-----|------|
| `duration-fast` | 150ms | 호버, 포커스 |
| `duration-normal` | 300ms | 전환, 드롭다운 |
| `duration-slow` | 500ms | 페이지 전환 |
| `ease-default` | `cubic-bezier(0.4, 0, 0.2, 1)` | 기본 이징 |
| `ease-in` | `cubic-bezier(0.4, 0, 1, 1)` | 진입 |
| `ease-out` | `cubic-bezier(0, 0, 0.2, 1)` | 퇴장 |

## Z-Index

| 토큰 | 값 | 용도 |
|------|-----|------|
| `z-base` | 0 | 기본 |
| `z-dropdown` | 10 | 드롭다운 메뉴 |
| `z-sticky` | 20 | 고정 헤더 |
| `z-overlay` | 30 | 오버레이 |
| `z-modal` | 40 | 모달 |
| `z-toast` | 50 | 토스트 알림 |

---

_작성일: 2026-04-04_
_작성자: designer_
_상태: [x] 완료_
