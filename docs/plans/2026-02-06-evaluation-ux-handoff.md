# 평가 UX 개선 작업 문서 (AI Handoff)

- Date: 2026-02-06
- Audience: 다른 AI 구현 담당자
- Status: Ready for Implementation
- Scope: 평가 템플릿 생성 -> 새 평가 생성 -> 실제 평가(사용자 제출) 전체 UX 개선

## 1. 배경
최근 E2E 시뮬레이션으로 핵심 기능 동작은 복구되었음.
현재는 기능 결함보다 UX 마찰(이유 없는 비활성, 완료 후 맥락 단절, 사전 검증 부족)이 주요 이슈임.

기준 회귀 테스트:
- `e2e/evaluation-journey.spec.ts`
- `playwright.config.ts` (E2E bypass/mock env)

## 2. 목표
- 사용자가 "만들었다 -> 보인다 -> 바로 다음 행동"을 끊김 없이 수행할 수 있게 한다.
- 캠페인 생성 실패를 사후 에러가 아니라 사전 가이드로 전환한다.
- 사용자 평가 화면에서 진행상태/누락항목/제출 직전 검토를 명확하게 제공한다.

## 3. 비목표
- 평가 알고리즘 변경(점수 계산 로직 대수정)
- 대규모 정보구조 재설계
- 새로운 권한 모델 추가

## 4. 우선순위 작업 목록

### P0 (즉시 체감, 필수)

| ID | UX 문제 | 구현 요구사항 | 후보 파일 | 완료 기준 |
|---|---|---|---|---|
| P0-1 | 생성 직후 사용자가 새 항목을 찾기 어려움 | 템플릿/캠페인 생성 완료 후 목록에서 신규 항목 auto-focus + highlight + 1회성 CTA(예: `바로 평가 시작`) 제공 | `src/pages/EvaluationLibrary.tsx`, `src/pages/EvaluationManagement.tsx`, 목록 컴포넌트들 | 생성 후 3초 내 신규 항목 위치를 즉시 인지 가능 |
| P0-2 | 다음 버튼 비활성 이유가 불명확 | 비활성 버튼 하단에 즉시 이유 문구 노출(예: `평가 대상 최소 1명 필요`) | `src/features/evaluation/CreateCampaignModal.tsx`, `src/features/evaluation/components/*` | 사용자가 클릭 시도 없이도 막힌 이유 확인 가능 |
| P0-3 | 숨은 필수값/사전 검증 부족 | 필수값은 노출하거나 기본값 처리. 생성 전 `누락 항목 요약` 블록 제공 | `src/hooks/evaluation/useCampaignForm.ts`, `src/features/evaluation/components/CampaignReview.tsx` | 생성 단계에서 서버/토스트 에러 없이 누락 항목 사전 인지 가능 |
| P0-4 | 배정 구조를 생성 전에 파악하기 어려움 | 캠페인 검토 단계에 `평가자-피평가자 매트릭스` 또는 요약 표 추가 | `src/features/evaluation/components/CampaignReview.tsx`, `src/hooks/evaluation/useCampaignWizard.ts` | 생성 전 "누가 누구를 평가"를 한 화면에서 확인 가능 |

### P1 (효율/신뢰 향상)

| ID | UX 문제 | 구현 요구사항 | 후보 파일 | 완료 기준 |
|---|---|---|---|---|
| P1-1 | 설정 반복 입력 피로 | 자주 쓰는 캠페인 프리셋(기간/카테고리/평가자 조합) 제공 | `src/constants/presets.ts`, `src/features/evaluation/components/CampaignBasicInfo.tsx` | 3회 이상 반복 입력 항목을 프리셋 1클릭으로 세팅 가능 |
| P1-2 | 사용자 평가 진행감 부족 | 섹션별 진행률(%) + 예상 소요시간 표시 | `src/features/evaluation/EvaluationExecution.tsx`, `src/components/evaluation/*` | 사용자 화면에서 현재 진행상태가 항상 보임 |
| P1-3 | 이탈 복귀 시 작성내용 유실 불안 | 임시저장 + 복귀(이어쓰기) 제공 | `src/hooks/evaluation/useEvaluationLogic.ts`, `src/features/evaluation/EvaluationExecution.tsx` | 탭 새로고침/이탈 후 최근 입력 복원 가능 |
| P1-4 | 제출 전 실수 발견 어려움 | 제출 전 최종 검토 단계(미응답, 저점수, 서술 누락) 제공 | `src/features/evaluation/EvaluationExecution.tsx` | 최종 제출 전 경고/확인 단계 1회 필수 노출 |

### P2 (가독성/운영성 개선)

| ID | UX 문제 | 구현 요구사항 | 후보 파일 | 완료 기준 |
|---|---|---|---|---|
| P2-1 | 상태 파악 어려움 | `대기/진행중/완료` 배지 스타일 통일 + 리스트 필터 강화 | `src/components/evaluation/*`, `src/pages/EvaluationManagement.tsx` | 상태별 항목 구분이 색/텍스트 모두로 명확 |
| P2-2 | 빈 화면의 다음 행동 불명확 | empty state를 행동 유도형 문구 + CTA로 변경 | `src/components/library/LibraryEmptyState.tsx`, `src/components/evaluation/NoResultView.tsx` | 빈 상태에서 다음 행동 버튼이 반드시 노출 |

## 5. 구현 순서 (권장)
1. P0-2 -> P0-3 (막힘 이유/사전검증)
2. P0-1 -> P0-4 (생성 완료 맥락 연결 + 배정 가시화)
3. P1-2 -> P1-4 -> P1-3 (평가 실행 UX)
4. P1-1, P2 전체

## 6. 수용 기준 (Acceptance Criteria)
- 템플릿 생성 완료 후 신규 템플릿이 하이라이트되고 사용자 시야로 스크롤된다.
- 캠페인 생성 단계에서 `다음` 비활성 시 원인이 텍스트로 노출된다.
- 생성 직전 검토 화면에 누락 항목 체크리스트가 존재한다.
- 사용자 평가에서 진행률과 예상 소요시간을 볼 수 있다.
- 제출 전에 누락/주의 항목을 확인하는 최종 검토 단계가 있다.

## 7. 테스트 요구사항

### 필수 자동 테스트
- 기존 회귀 유지: `npx playwright test e2e/evaluation-journey.spec.ts --reporter=line --workers=1`
- 신규 UX 시나리오 추가 권장: `e2e/evaluation-ux.spec.ts`

### 신규 E2E 시나리오 최소 4개
1. `다음` 비활성 이유 문구 노출 검증
2. 캠페인 생성 직후 신규 캠페인 하이라이트 검증
3. 사용자 평가 진행률/예상시간 노출 검증
4. 제출 전 최종 검토 단계 노출 검증

## 8. 구현 가이드라인
- 현재 mock/e2e 흐름(`VITE_E2E_MOCK_DATA`, `VITE_E2E_BYPASS_AUTH`)을 깨지 않는다.
- 토스트만으로 실패를 알리지 말고, 화면 내 인라인 가이드를 우선한다.
- 버튼 라벨/상태 문구는 한국어 용어 일관성 유지 (`평가 생성`, `평가 제출`, `다음`).
- 접근성 기본 준수: 비활성 사유는 스크린리더에서 읽히도록 `aria-describedby` 연결.

## 9. 완료 정의 (Definition of Done)
- P0 항목 4개 모두 구현 완료
- Playwright 기존 회귀 + 신규 UX 테스트 통과
- UX 변경점 스크린샷 또는 짧은 변경 요약 문서 제출

## 10. 산출물
- 코드 PR 1개 (P0 기준)
- 테스트 코드(PR 포함)
- 간단한 변경 요약 (`docs/plans/` 또는 PR description)
