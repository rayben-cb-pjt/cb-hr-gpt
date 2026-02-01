# 월별 KPI 평가 PRD + Implementation Plan (Phase 2: 360/레벨)

- Date: 2026-01-31
- Audience: Gemini (implementation)
- Status: Draft
- Scope Note: Firestore Free Plan 기준

## 1. Summary
- 목적: 월별 KPI 평가(정성+정량)를 “운영 가능한 상태”로 완결하고, 이후 다면평가/레벨을 단계 확장한다.
- 핵심 제공(Phase 1): 월별 KPI 템플릿 운영 + 캠페인 생성/대상 선정 + 리더+본인 평가 흐름 + 점수 집계/요약.
- Phase 2: 다면평가(360) 고도화 및 레벨제도 도입.
- 제약: Firestore 무료 플랜 내에서 동작하도록 설계한다.

## 2. Goals
- Phase 1 목표 (월별 KPI 평가 완결)
  - 월별 KPI(정성+정량) 템플릿을 운영 가능한 상태로 완결한다.
  - 캠페인 생성 → 대상 선정 → 리더+본인 평가 → 점수 집계/요약 흐름을 완주한다.
  - 정량 항목은 “점수 입력”과 “목표/실적 자동계산”을 모두 지원한다.
  - 반복 평가(매월 1일 시작, 14일간 진행) 설정을 지원한다.

- Phase 2 목표 (고도화)
  - 다면평가(360) 결과 분해/표시 및 배정 로직을 강화한다.
  - 레벨제도를 도입해 템플릿/캠페인/분석을 레벨 기준으로 확장한다.

## 3. Non-Goals
- Phase 1에서는 아래를 하지 않는다.
  - 외부 KPI 시스템 연동(CRM/ERP/BI 등) 및 자동 수집
  - 360 다면평가 결과 분해/심화 인사이트
  - 레벨제도/승급/보상 연동
  - 서버 스케줄러 기반 자동 캠페인 생성(Cloud Scheduler/Functions 기반)

## 4. Scope (Phase 1 vs Phase 2+)
### Phase 1 (월별 KPI 완결)
- 월별 KPI 템플릿 운영(정성/정량 비율, 항목, 점수 체계)
- 리더 + 본인(Self) 평가 흐름
- 정량 자동계산(목표/실적 입력) + 수기 점수 입력 병행
- 공통 임계치 기반 5등급 매핑
- 반복 캠페인 설정(매월 1일 시작, 14일 진행)
- 모니터링(진행률/미제출)

### Phase 2 (고도화)
- 다면평가(360) 고도화 및 결과 분해 표시
- 정량 항목별 커스텀 임계치
- 레벨제도 도입 및 레벨 기반 템플릿/캠페인/분석
- 외부 KPI 연동(선택)

## 5. Users & Roles
- 운영자(Admin/HQ): 템플릿/캠페인 생성, 기본값 설정, 모니터링/리포트
- 팀장(Leader): 팀원 평가(리더 평가), 팀 진행률 확인
- 구성원(Member): 본인 평가(Self), 결과 조회
- 평가자 역할(Rater Roles): LEADER, SELF (Phase 1), PEER (Phase 2)

## 6. Level Model (Tracks & Levels)
- Phase 2 적용 (후순위)
- 트랙: 개인기여(IC) / 관리자(Manager)
- 레벨: L1~L5 (Track별 동일 단계)
- 속성: id, track, level, name, description, active
- 활용: 템플릿/캠페인 대상 제한, 분석 세그먼트 분리

## 7. Functional Requirements
### Phase 1 (월별 KPI 완결)
- 월별 KPI 템플릿(정성/정량) 생성 및 운영
- 캠페인 생성/대상 선정/평가자 지정/검토 흐름 지원
- 평가자 구성: 리더 + 본인(Self) 기본 제공
- 정성/정량 비율: 기본 70/30 제공, 템플릿별 변경 가능
- 정량 항목 입력 방식: 점수 입력 + 목표/실적 자동계산 병행
- 목표/실적 입력 방식(Phase 1): 평가자가 직접 입력(외부 연동 없음)
- 자동계산 점수 규칙: 공통 임계치 기반 5등급(Phase 1 기본)
- 월별 반복 캠페인 설정: 매월 1일 시작, 14일 평가기간

### Phase 2 (고도화)
- 다면평가(360) 고도화: 결과 분해/표시 강화
- 정량 항목별 커스텀 임계치(템플릿에서 설정)
- 레벨제도 도입 및 레벨별 템플릿/캠페인/분석 확장

## 8. Non-Functional Requirements
- Firestore Free Plan 기준(비용/쿼리/배치 제한 고려)
- 반복 캠페인은 “앱 진입 시 생성” 또는 “관리자 수동 생성”으로 처리 (서버 스케줄러 미사용)
- 데이터 무결성: 제출 후 결과는 변경 불가(재제출 옵션만 허용)
- 성능: 수백 명 규모에서 캠페인/결과 화면 2초 내 응답 목표
- 역할 기반 접근 통제(관리자/HQ/팀장/일반)

## 9. Data Model (Firestore)
### templates (기존)
- `scoreConfig`: 정성/정량 비율(기존 활용)
- `items[].details` 확장:
  - `kpiMode`: `'manual' | 'targetActual'` (정량 항목만)
  - `kpiTargetLabel`/`kpiActualLabel` (표시용, optional)
  - Phase 2: `kpiThresholds`(항목별 임계치)

### evaluation_campaigns (기존)
- 반복 설정 필드 활용:
  - `isRecurring`, `recurringType`, `recurringStartDay`, `recurringDurationDays`
  - `cycleKey` (YYYY-MM)로 월별 구분
  - 권장 추가: `recurringKey` = `${templateId}:${YYYY-MM}` (중복 방지용)

### evaluation_assignments (기존)
- 권장 필드: `month`, `year`, `cycleKey`

### evaluation_results (기존)
- `answers[]` 확장:
  - `kpi?: { target: number; actual: number; ratio: number; autoScore: number }`

### settings (신규, 선택)
- `settings/evaluation_defaults`
  - `defaultQualitativeWeight: 70`
  - `defaultQuantitativeWeight: 30`
  - `kpiThresholds: { S: 1.2, A: 1.0, B: 0.8, C: 0.6 }`

## 10. UI/UX Flows
- Phase 1 화면 범위:
  - 템플릿 생성/수정(정성/정량 비율, 항목, 점수 체계)
  - 캠페인 생성(월별, 반복 설정)
  - 평가 입력(리더/본인)
  - 결과 요약
  - 모니터링(진행률/미제출)

## 11. Edge Cases & Rules
- 반기/연간 점수 산정 규칙: 반기 평가가 있으면 그것을 우선 사용, 없으면 월별 평균으로 대체.
- 미제출 처리: 평균에서 제외하되 경고 표시.
- KPI 자동계산 규칙(Phase 1 기본):
  - ratio = actual / target
  - 등급: 120%↑ S, 100~119 A, 80~99 B, 60~79 C, <60 D
  - target <= 0 인 경우 자동계산 비활성화 및 수기 점수 유도

## 12. Analytics/Insights (Phase 2+)
- 월별 KPI 추세(개인/팀)
- 360 결과 분해(SELF/LEADER/PEER)
- 레벨별 성과 분포/갭 분석

## 13. Migration Plan
- 스키마 추가는 모두 optional 필드로 진행 (기존 데이터 영향 없음)
- 기존 템플릿의 정량 항목은 기본 `kpiMode=manual` 적용
- 기존 캠페인은 `isRecurring=false`로 유지
- 월별 KPI 템플릿만 점진적으로 `kpiMode=targetActual` 전환 (관리자 선택)

## 14. Rollout Plan
- 1단계: 월별 KPI 템플릿 1종 완성 + 파일럿 팀 적용
- 2단계: 전사 적용 + 운영 가이드 배포
- 3단계: 다면평가(360) 고도화 적용
- 4단계: 레벨제도 도입

## 15. Risks & Mitigations
- KPI 목표/실적 수기 입력 오류 → 입력 검증(0 이상, 목표 0 금지) + 경고 표시
- 반복 캠페인 중복 생성 → `recurringKey` 기반 idempotent 생성
- Firestore 쓰기 한도 → 배치 분할(기존 로직 활용) + 생성 빈도 최소화
- 점수 규칙 이해 부족 → 템플릿 화면에 규칙 요약 표시

## 16. Open Questions
- Phase 2에서 항목별 임계치 UI를 어디에 배치할지 (템플릿 편집 vs 상세 설정 모달)
- 다면평가(360) 가중치 기본값(LEADER/PEER/SELF)

## 17. Implementation Plan
1) 타입/모델 확장
   - `src/constants/types.ts`: answers에 `kpi` 필드 optional 추가
   - `src/hooks/evaluation/firestoreEvaluationTypes.ts`: month/year/cycleKey/recurringKey 확장
   - `src/constants/types.ts`/템플릿 item details에 `kpiMode` 추가

2) 템플릿 편집 UI
   - `src/features/template/ConversationalTemplateForm.tsx`:
     - 정량 항목에 “자동계산/수기” 선택 추가
     - 자동계산일 때 목표/실적 라벨 표시 옵션
   - 기본 비율 70/30 유지, 템플릿별 변경 가능

3) 평가 입력 UI
   - `src/features/evaluation/EvaluationExecution.tsx`:
     - 정량 자동계산 항목에 목표/실적 입력
     - ratio 계산 → grade/score 자동 반영
     - target=0 등 예외 시 경고 및 수기 전환 유도

4) 점수 계산 로직
   - 신규 유틸 `kpiScoring.ts` (혹은 `evaluationHelpers.ts`):
     - ratio = actual / target
     - 등급 규칙: 120%↑ S, 100~119 A, 80~99 B, 60~79 C, <60 D
     - 등급별 점수는 item.scoring 매핑 사용

5) 결과 저장/표시
   - `src/hooks/evaluation/useEvaluationSubmitter.ts`
   - `src/hooks/evaluation/firestoreEvaluationResults.ts`
   - `src/features/evaluation/EvaluationResult.tsx`
   - `answers`에 `kpi` 정보 저장 및 결과 상세에서 표시

6) 반복 캠페인 생성(월별)
   - `src/features/evaluation/createCampaignLaunch.ts`
   - 캠페인 리스트 진입 시 “이번 달 캠페인 생성” 버튼 또는 자동 생성
   - `recurringKey`로 중복 방지 (idempotent)

7) 모니터링
   - `src/features/evaluation/components/monitoring/*`
   - 미제출/누락 경고 표시 강화

8) 문서/가이드
   - 운영 가이드 문서 및 템플릿 사용 예시 추가

## 18. Validation & Testing Plan
- 단위 테스트: KPI 자동계산(임계치/등급/점수 매핑)
- 통합 테스트: 캠페인 생성 → 리더/본인 평가 제출 → 결과 요약 확인
- 수동 QA: 반복 캠페인 중복 생성 방지 확인

## 19. Acceptance Criteria (Phase 1)
- 월별 KPI 템플릿으로 캠페인 생성 가능
- 리더 + 본인 평가 제출 가능
- 정량 항목 자동계산(목표/실적) 동작
- 결과 요약 및 모니터링(진행률/미제출) 확인 가능
- 반복 캠페인 설정 및 월별 생성 확인

## 20. Appendix: Likely Code Touchpoints
- `src/constants/types.ts`
- `src/constants/presets.ts`
- `src/features/template/ConversationalTemplateForm.tsx`
- `src/features/template/TemplateCreatorParts.tsx`
- `src/features/evaluation/CreateCampaignModal.tsx`
- `src/features/evaluation/createCampaignLaunch.ts`
- `src/hooks/evaluation/useCampaignForm.ts`
- `src/features/evaluation/EvaluationExecution.tsx`
- `src/hooks/evaluation/useEvaluationSubmitter.ts`
- `src/hooks/evaluation/firestoreEvaluationResults.ts`
- `src/features/evaluation/utils/evaluationHelpers.ts`
- `src/components/evaluation/AnnualScoreSummary.tsx`
