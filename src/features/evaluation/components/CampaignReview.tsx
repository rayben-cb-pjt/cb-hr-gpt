import { DownloadSimple, UploadSimple } from '@phosphor-icons/react';
import React, { memo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '../../../components/ui/button'; // Assuming Button is available here or use standard html button
import { EvaluationTemplate, Member } from '../../../constants';
import { UseCampaignFormReturn } from '../../../hooks/evaluation/useCampaignForm';
import { generateKpiTargetTemplate, parseKpiTargetsFromExcel } from '../../../utils/excelUtils';
import { TemplatePreviewModal } from '../../template/components/TemplatePreviewModal';

interface CampaignReviewProps {
    formData: UseCampaignFormReturn['formData'];
    updateField: UseCampaignFormReturn['updateField'];
    today: string;
    selectedMembersCount: number;
    selectedTargetMembers: Member[];
    templates: EvaluationTemplate[];
    raterProfileOptions: { value: string; label: string }[];
    cycleKey: string;
    raterGroups: { role: string; weight: number; required?: boolean }[];
    peerAvailability: {
        min: number;
        max: number;
        avg: number;
        leaderMissingCount: number;
    };
    assignments?: Omit<
        import('../../../hooks/evaluation/useFirestoreEvaluation').EvaluationAssignment,
        'id' | 'campaignId' | 'status' | 'progress'
    >[] | undefined;
    allMembers?: import('../../../constants').Member[];
}

type ReviewRowData = {
    label: string;
    value: React.ReactNode;
    helper?: string | undefined;
    tone?: 'default' | 'warning' | undefined;
};

const ReviewRow = ({
    label,
    value,
    helper,
    tone = 'default',
}: {
    label: string;
    value: React.ReactNode;
    helper?: string | undefined;
    tone?: 'default' | 'warning' | undefined;
}) => (
    <div className={tone === 'warning' ? 'text-sm text-amber-600' : undefined}>
        <span className="font-semibold text-slate-600">{label}:</span> {value}
        {helper && tone === 'default' && <span className="text-slate-500"> {helper}</span>}
    </div>
);

const roleLabels: Record<string, string> = {
    SELF: '본인',
    LEADER: '상사',
    PEER: '동료',
    MEMBER: '팀원',
};

const peerScopeLabelMap: Record<string, string> = {
    team: '같은 팀',
    part: '같은 파트',
    all: '전체 조직',
};

const adjustmentModeLabelMap: Record<string, string> = {
    points: '점수 보정 (±점)',
    percent: '비율 보정 (±%)',
};

const hqRuleLabelMap: Record<string, string> = {
    after_leader_submit: '팀장 평가 완료 후 보정',
    after_leader_adjustment: '팀장 보정 입력 후 보정',
    anytime: '제한 없음',
};

const buildPeerRow = ({
    requiresPeer,
    peerScope,
    peerCount,
    peerAvailability,
}: {
    requiresPeer: boolean;
    peerScope: string;
    peerCount: number;
    peerAvailability: CampaignReviewProps['peerAvailability'];
}) => {
    if (!requiresPeer) return { value: '', helper: undefined };
    return {
        value: `${peerScopeLabelMap[peerScope] || peerScope} · ${peerCount}명`,
        helper: `(가용 최소 ${peerAvailability.min}명, 평균 ${peerAvailability.avg}명)`,
    };
};

const buildLeaderMissingRow = ({
    includesLeader,
    leaderMissingCount,
}: {
    includesLeader: boolean;
    leaderMissingCount: number;
}) => {
    if (!includesLeader || leaderMissingCount <= 0) return { value: '', tone: 'default' as const };
    return { value: `대상자 ${leaderMissingCount}명`, tone: 'warning' as const };
};

const resolveScheduleStart = (timing: CampaignReviewProps['formData']['timing'], today: string, startDate: string) =>
    timing === 'now' ? today : startDate;

const buildReviewRows = ({
    formData,
    today,
    selectedMembersCount,
    selectedTemplateName,
    raterProfileLabel,
    raterSummary,
    peerAvailability,
    cycleKey,
    requiresPeer,
    includesLeader,
    targetOverridesCount,
}: {
    formData: CampaignReviewProps['formData'];
    today: string;
    selectedMembersCount: number;
    selectedTemplateName: string;
    raterProfileLabel: string;
    raterSummary: string;
    peerAvailability: CampaignReviewProps['peerAvailability'];
    cycleKey: string;
    requiresPeer: boolean;
    includesLeader: boolean;
    targetOverridesCount: number;
}): ReviewRowData[] => {
    const adjustmentModeLabel = adjustmentModeLabelMap[formData.adjustmentMode] || formData.adjustmentMode;
    const adjustmentRangeSuffix = formData.adjustmentMode === 'percent' ? '%' : '점';
    const hqRuleLabel = hqRuleLabelMap[formData.hqAdjustmentRule] || '미지정';
    const peerRow = buildPeerRow({
        requiresPeer,
        peerScope: formData.peerScope,
        peerCount: formData.peerCount,
        peerAvailability,
    });
    const leaderRow = buildLeaderMissingRow({
        includesLeader,
        leaderMissingCount: peerAvailability.leaderMissingCount,
    });
    const hqRuleValue = formData.allowHqFinalOverride ? hqRuleLabel : '';
    const scheduleStart = resolveScheduleStart(formData.timing, today, formData.startDate);

    return [
        { label: '평가명', value: formData.name },
        { label: '평가 구분', value: formData.period },
        { label: '주기 키', value: cycleKey },
        { label: '평가 유형', value: formData.evaluationType },
        { label: '리포팅 분류', value: formData.reportingCategory || '미지정' },
        {
            label: '평가자 구성',
            value: raterProfileLabel,
            helper: raterSummary ? `(${raterSummary})` : undefined,
        },
        { label: '점수 척도', value: formData.ratingScale },
        { label: '동료 평가 설정', value: peerRow.value, helper: peerRow.helper },
        { label: '상사 미지정', value: leaderRow.value, tone: leaderRow.tone },
        { label: '집계 방식', value: formData.scoringRule },
        { label: '보정 방식', value: adjustmentModeLabel },
        { label: '보정 범위', value: `±${formData.adjustmentRange}${adjustmentRangeSuffix}` },
        {
            label: '재열람/재제출',
            value: `${formData.allowReview ? '재열람 ON' : '재열람 OFF'} · ${
                formData.allowResubmission ? '재제출 ON' : '재제출 OFF'
            }`,
        },
        {
            label: '본부장 최종 보정',
            value: formData.allowHqFinalOverride ? '허용' : '미허용',
        },
        { label: '본부장 보정 조건', value: hqRuleValue },
        {
            label: '시작 방식',
            value: formData.timing === 'now' ? '즉시 시작' : '예약 시작',
        },
        {
            label: '평가 일정',
            value: `${scheduleStart} ~ ${formData.endDate}`,
        },
        { label: '템플릿', value: selectedTemplateName },
        { label: '대상자', value: `총 ${selectedMembersCount}명` },
        {
            label: '목표값 설정',
            value:
                targetOverridesCount > 0 ? (
                    <span className="text-primary-600 font-medium">{targetOverridesCount}명 데이터 업로드됨</span>
                ) : (
                    <span className="text-slate-400">설정 안 함 (기본값 사용)</span>
                ),
        },
    ];
};

export const CampaignReview: React.FC<CampaignReviewProps> = memo(
    ({
        formData,
        updateField,
        today,
        selectedMembersCount,
        selectedTargetMembers,
        templates,
        raterProfileOptions,
        cycleKey,
        raterGroups,
        peerAvailability,
        assignments,
    }) => {
        const [isPreviewOpen, setIsPreviewOpen] = useState(false);
        const fileInputRef = useRef<HTMLInputElement>(null);

        const selectedTemplate = templates.find((template) => template.id === formData.templateId);
        const raterProfileLabel =
            raterProfileOptions.find((option) => option.value === formData.raterProfile)?.label || '미지정';
        const raterSummary = raterGroups
            .map((group) => `${roleLabels[group.role] || group.role}:${group.weight}%`)
            .join(' / ');
        const requiresPeer = raterGroups.some((group) => group.role === 'PEER');
        const includesLeader = raterGroups.some((group) => group.role === 'LEADER');

        const targetOverridesCount = Object.keys(formData.targetOverrides || {}).length;

        const reviewRows = buildReviewRows({
            formData,
            today,
            selectedMembersCount,
            selectedTemplateName: selectedTemplate?.name || '',
            raterProfileLabel,
            raterSummary,
            peerAvailability,
            cycleKey,
            requiresPeer,
            includesLeader,
            targetOverridesCount,
        });

        // P0-3: Pre-creation validation summary
        // Build readiness checklist to highlight potential issues before creation
        const readinessChecks = [
            {
                label: '평가 템플릿',
                status: selectedTemplate ? 'ready' : 'error',
                message: selectedTemplate
                    ? `${selectedTemplate.name} (${selectedTemplate.items?.length || 0}개 항목)`
                    : '템플릿이 선택되지 않았습니다.',
            },
            {
                label: '평가 대상자',
                status: selectedMembersCount > 0 ? 'ready' : 'error',
                message:
                    selectedMembersCount > 0 ? `총 ${selectedMembersCount}명 선정됨` : '대상자가 지정되지 않았습니다.',
            },
            {
                label: '동료 평가 가용성',
                status: !requiresPeer
                    ? 'ready'
                    : peerAvailability.min >= formData.peerCount && formData.peerCount > 0
                      ? 'ready'
                      : 'warning',
                message: !requiresPeer
                    ? '동료 평가 없음'
                    : peerAvailability.min >= formData.peerCount && formData.peerCount > 0
                      ? `모든 대상자가 ${formData.peerCount}명 이상의 동료 확보`
                      : `일부 대상자는 동료가 부족하여 ${formData.peerCount}명이 배정되지 않을 수 있습니다. (${peerAvailability.min}명~${peerAvailability.max}명)`,
            },
            {
                label: '상사 지정 확인',
                status: !includesLeader ? 'ready' : peerAvailability.leaderMissingCount === 0 ? 'ready' : 'warning',
                message: !includesLeader
                    ? '상사 평가 없음'
                    : peerAvailability.leaderMissingCount === 0
                      ? '모든 대상자에게 상(팀장) 배정 완료'
                      : `상위 조직장이 없는 대상자가 ${peerAvailability.leaderMissingCount}명 있습니다.`,
            },
            {
                label: '일정 설정',
                status: formData.timing === 'now' || (formData.startDate && formData.endDate) ? 'ready' : 'error',
                message:
                    formData.timing === 'now'
                        ? '생성 즉시 시작됨'
                        : formData.startDate
                          ? `${formData.startDate}에 시작 예정`
                          : '시작일 누락',
            },
        ];

        const handleDownloadTemplate = () => {
            if (!selectedTemplate) {
                toast.error('템플릿을 찾을 수 없습니다.');
                return;
            }
            if (selectedTargetMembers.length === 0) {
                toast.error('선택된 대상자가 없습니다.');
                return;
            }

            try {
                toast.info('템플릿 생성 중...');
                generateKpiTargetTemplate(selectedTargetMembers, selectedTemplate.items || []);
                toast.success('템플릿 다운로드 완료');
            } catch (error) {
                console.error('Template generation failed:', error);
                toast.error('템플릿 생성 중 오류가 발생했습니다.');
            }
        };

        const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0];
            if (!file) return;

            if (!selectedTemplate) {
                toast.error('템플릿이 선택되지 않았습니다.');
                return;
            }

            try {
                const { overrides, warnings } = await parseKpiTargetsFromExcel(
                    file,
                    selectedTargetMembers,
                    selectedTemplate.items || []
                );

                if (warnings.length > 0) {
                    toast.warning(
                        `일부 데이터에 문제가 있습니다:\n${warnings.slice(0, 3).join('\n')}${warnings.length > 3 ? ` 외 ${warnings.length - 3}건` : ''}`
                    );
                }

                updateField('targetOverrides', overrides);
                toast.success(`성공적으로 업로드되었습니다. (대상: ${Object.keys(overrides).length}명)`);
            } catch (error: any) {
                console.error('Upload failed:', error);
                toast.error(error.message || '업로드 실패');
            } finally {
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            }
        };

        return (
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-slate-800">입력하신 정보를 확인해주세요.</h3>
                    <div className="flex gap-2">
                        {formData.evaluationType === '성과' && (
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={handleDownloadTemplate}
                                    className="gap-2 h-8"
                                >
                                    <DownloadSimple weight="bold" />
                                    <span>양식 다운로드</span>
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="gap-2 h-8"
                                >
                                    <UploadSimple weight="bold" />
                                    <span>목표값 업로드</span>
                                </Button>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="hidden"
                                    accept=".xlsx,.xls"
                                    onChange={handleFileUpload}
                                    aria-label="목표값 엑셀 업로드"
                                />
                            </div>
                        )}
                        <button
                            type="button"
                            onClick={() => setIsPreviewOpen(true)}
                            className="text-sm text-primary hover:text-primary/80 font-medium flex items-center gap-1"
                        >
                            <span>📄 평가 양식 미리보기</span>
                        </button>
                    </div>
                </div>
                <div className="bg-white border rounded-lg p-5 mb-6 shadow-sm">
                    <h4 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                        <span className="w-2 h-6 bg-primary rounded-sm"></span>
                        평가 생성 준비 확인
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {readinessChecks.map((check, idx) => (
                            <div
                                key={idx}
                                className={`flex items-start gap-3 p-3 rounded-md border ${
                                    check.status === 'error'
                                        ? 'bg-red-50 border-red-100'
                                        : check.status === 'warning'
                                          ? 'bg-amber-50 border-amber-100'
                                          : 'bg-slate-50 border-slate-100'
                                }`}
                            >
                                <div
                                    className={`mt-0.5 shrink-0 w-5 h-5 rounded-full flex items-center justify-center ${
                                        check.status === 'ready'
                                            ? 'bg-green-100 text-green-600'
                                            : check.status === 'warning'
                                              ? 'bg-amber-100 text-amber-600'
                                              : 'bg-red-100 text-red-600'
                                    }`}
                                >
                                    {check.status === 'ready' ? '✓' : '!'}
                                </div>
                                <div>
                                    <div className="font-semibold text-sm text-slate-700">{check.label}</div>
                                    <div
                                        className={`text-sm ${
                                            check.status === 'error'
                                                ? 'text-red-600 font-medium'
                                                : check.status === 'warning'
                                                  ? 'text-amber-700'
                                                  : 'text-slate-500'
                                        }`}
                                    >
                                        {check.message}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white border rounded-lg p-5 mb-6 shadow-sm">
                    <h4 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                        <span className="w-2 h-6 bg-blue-500 rounded-sm"></span>
                        평가자 배정 미리보기
                    </h4>
                    {assignments && assignments.length > 0 ? (
                        <div className="overflow-x-auto max-h-[300px] overflow-y-auto">
                            <table className="min-w-full text-sm text-left">
                                <thead className="text-xs text-slate-500 uppercase bg-slate-50 sticky top-0">
                                    <tr>
                                        <th className="px-4 py-2">피평가자</th>
                                        <th className="px-4 py-2 text-center">본인</th>
                                        <th className="px-4 py-2 text-center">상사(팀장)</th>
                                        <th className="px-4 py-2">동료</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {selectedTargetMembers.map((member) => {
                                        const memberAssignments = assignments.filter(
                                            (a) => a.evaluateeId === member.id
                                        );
                                        const self = memberAssignments.find((a) => a.relation === 'SELF');
                                        const leader = memberAssignments.find((a) => a.relation === 'LEADER');
                                        const peers = memberAssignments.filter((a) => a.relation === 'PEER');

                                        return (
                                            <tr key={member.id} className="hover:bg-slate-50">
                                                <td className="px-4 py-2 font-medium text-slate-900">{member.name}</td>
                                                <td className="px-4 py-2 text-center text-slate-600">
                                                    {self ? (
                                                        <span className="text-green-600 font-bold">✓</span>
                                                    ) : (
                                                        <span className="text-slate-300">-</span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-2 text-center text-slate-600">
                                                    {leader ? (
                                                        <span className="text-blue-600 font-bold">✓</span>
                                                    ) : (
                                                        <span className="text-slate-300">-</span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-2 text-slate-600">
                                                    {peers.length > 0 ? (
                                                        <span>{peers.length}명</span>
                                                    ) : (
                                                        <span className="text-slate-300">-</span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-sm text-slate-500 py-4 text-center">배정된 평가자가 없습니다.</div>
                    )}
                </div>

                <div className="bg-slate-50 rounded-lg p-6 space-y-4">
                    {reviewRows
                        .filter((row) => row.value)
                        .map((row) => (
                            <ReviewRow
                                key={row.label}
                                label={row.label}
                                value={row.value}
                                helper={row.helper}
                                tone={row.tone}
                            />
                        ))}
                </div>

                {selectedTemplate && (
                    <TemplatePreviewModal
                        show={isPreviewOpen}
                        onClose={() => setIsPreviewOpen(false)}
                        template={{
                            name: selectedTemplate.name,
                            type: selectedTemplate.type,
                            category: selectedTemplate.category,
                            items: selectedTemplate.items || [],
                        }}
                        tags={selectedTemplate.tags || []}
                        version={selectedTemplate.version || 1}
                        usesWeights={selectedTemplate.items?.some((i) => i.weight > 0) ?? false}
                        totalWeight={selectedTemplate.items?.reduce((sum, i) => sum + (i.weight || 0), 0) ?? 0}
                    />
                )}
            </div>
        );
    }
);

CampaignReview.displayName = 'CampaignReview';
