# Model Routing Policy (Quality-First)

## 목적

모델별 역할을 명확히 정의해 품질 우선 기준으로 일관된 AI 라우팅을 수행한다.

## 적용 범위

- 이 레포(`cb-hr-gpt`)의 코드/문서 변경, 리뷰, 분석 작업
- LLM 호출이 필요한 모든 개발/운영 작업

## 역할 정의

- Prometheus: 라우터 + 기본 실행자
- Atlas: 심층 추론 전용
- Orchestrator: 중요 변경에 대한 교차검증(Claude + Gemini)
- Owner: AI 플랫폼/DevOps 리드(기본값). 필요 시 팀 명칭으로 교체

## 기본 정책 (Quality-First)

- 기본 모델: `GPT-5.2 Codex`
- GPT-5.2 Codex 사용 허용 범위: "정말 단순한 작업"에 한정
- 중요 변경은 `Orchestrator`로 교차검증

## 작업 분류 기준

### 1) 단순 작업 (GPT-5.2 Codex 허용)

- 문서/카피 수정
- 단일 파일 리네이밍
- 주석/오탈자 수정
- 로직 무변경 포맷/린트

### 2) 일반 작업 (Gemini 기본)

- UI 로직 변경
- 상태/데이터 흐름 수정
- 기능 개선/추가

### 3) 고위험 작업 (Gemini + Orchestrator)

- 보안/권한/데이터 접근 관련 변경
- 2개 이상 모듈 영향
- 회귀 위험이 높거나 실패 비용이 큰 변경

## 승격 규칙

다음 조건 중 하나라도 충족하면 **Gemini + Orchestrator**로 승격한다.

1. 2개 이상 모듈 변경
2. 보안/권한/데이터 관련
3. 회귀 위험 높음

## Orchestrator 사용 기준

- 릴리스 전 최종 변경점 검토
- 고위험 작업의 리뷰 요약 및 리스크 점검
- 명령 예시:
    - `node tools/orchestrator/orchestrate.mjs --prompt "Summarize changes"`

## 보안/키 관리

- 클라이언트 번들에 비밀키 노출 금지
- API 키는 서버/Edge 환경변수로만 관리
- `VITE_` 프리픽스 키는 공개값으로 취급

## 품질 게이트

- 변경 내용에 맞는 테스트 수행
- 고위험 변경은 `Orchestrator` 결과 포함
- 결과는 CHANGE SUMMARY/RISKS/TESTS/QUESTIONS 형식으로 보관

## 운영 지표 (권장)

- 모델 사용 분포 (GPT-5.2 Codex vs Gemini)
- Orchestrator 사용 비율
- 릴리스 후 회귀/버그 건수

## 변경 프로세스

1. 작업 분류(단순/일반/고위험)
2. 모델 선택 및 수행
3. 필요 시 Orchestrator 실행
4. 리뷰/테스트 결과 기록

## 검토 주기

분기 1회(또는 주요 릴리스 전) 정책 재검토

## 부록: 예시 매핑

- 문서 정리 → GPT-5.2 Codex
- UI 컴포넌트 개선 → Gemini
- 인증/권한 관련 변경 → Gemini + Orchestrator
