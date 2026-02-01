---
description: React 프로젝트에 Agentation(시각적 피드백 도구) 설치 및 설정
---

# Agentation 설치 워크플로우

웹페이지 요소에 주석을 달아 AI 에이전트에게 시각적 피드백을 제공하는 도구입니다.

## 사전 요구사항

- React 18+ 프로젝트
- Node.js 설치됨

## 설치 단계

### 1. 패키지 설치

```bash
npm install agentation
```

### 2. 루트 컴포넌트에 추가

**Next.js (App Router)** - `app/layout.tsx`:

```tsx
import { Agentation } from 'agentation';

export default function RootLayout({ children }) {
    return (
        <html>
            <body>
                {children}
                {process.env.NODE_ENV === 'development' && <Agentation />}
            </body>
        </html>
    );
}
```

**Vite/CRA** - `src/App.tsx` 또는 `src/main.tsx`:

```tsx
import { Agentation } from 'agentation';

function App() {
    return (
        <>
            <YourApp />
            {process.env.NODE_ENV === 'development' && <Agentation />}
        </>
    );
}
```

## 사용 방법

1. 개발 서버 실행 (`npm run dev`)
2. 우측 하단 아이콘 클릭하여 활성화
3. 문제 있는 요소 클릭 → 피드백 작성
4. 복사 버튼으로 마크다운 복사
5. AI 에이전트에 붙여넣기

## 주요 기능

- 요소 셀렉터 자동 캡처 (`.sidebar > button.primary`)
- 텍스트 선택 주석
- 애니메이션 일시정지
- 마크다운 출력 (모든 AI 도구 호환)
