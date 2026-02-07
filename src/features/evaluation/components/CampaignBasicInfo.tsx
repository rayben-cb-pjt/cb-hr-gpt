import React, { memo, useMemo } from 'react';
import { UseCampaignFormReturn } from '../../../hooks/evaluation/useCampaignForm';
import {
    AdjustmentOptions,
    CampaignNameField,
    DateRangePicker,
    EvaluationTypeSelect,
    PeriodSelector,
    RaterAndScaleSection,
    RecurringSelector,
    ReportingCategorySelect,
    ScoringRuleSelect,
    TimingSelector,
} from './CampaignBasicInfoSections';

interface CampaignBasicInfoProps {
    formData: UseCampaignFormReturn['formData'];
    today: string;
    periodOptions: string[];
    evaluationTypeOptions: string[];
    raterProfileOptions: { value: string; label: string }[];
    ratingScaleOptions: string[];
    scoringRuleOptions: string[];
    cycleKey: string;
    updateField: UseCampaignFormReturn['updateField'];
    handleTimingChange: UseCampaignFormReturn['handleTimingChange'];
}

export const CampaignBasicInfo: React.FC<CampaignBasicInfoProps> = memo(
    ({
        formData,
        today,
        periodOptions,
        evaluationTypeOptions,
        raterProfileOptions,
        ratingScaleOptions,
        scoringRuleOptions,
        cycleKey,
        updateField,
        handleTimingChange,
    }) => {
        const [isAdvancedOpen, setIsAdvancedOpen] = React.useState(false);
        const presetActions = useMemo(
            () => [
                {
                    id: 'monthly-performance',
                    label: '월간 성과',
                    apply: () => {
                        updateField('period', '월별');
                        updateField('evaluationType', '성과');
                        updateField('raterProfile', 'LEADER_ONLY');
                        updateField('ratingScale', '5점');
                        updateField('scoringRule', '가중합');
                        updateField('reportingCategory', '성과');
                        updateField('timing', 'scheduled');
                    },
                },
                {
                    id: 'quick-feedback',
                    label: '빠른 피드백',
                    apply: () => {
                        updateField('period', '수시');
                        updateField('evaluationType', '역량');
                        updateField('raterProfile', 'SELF_ONLY');
                        updateField('ratingScale', '5점');
                        updateField('scoringRule', '단순평균');
                        updateField('timing', 'now');
                        handleTimingChange('now');
                    },
                },
                {
                    id: 'multi-360',
                    label: '360 다면',
                    apply: () => {
                        updateField('period', '분기별');
                        updateField('evaluationType', '역량');
                        updateField('raterProfile', 'MULTI_360');
                        updateField('ratingScale', '5점');
                        updateField('scoringRule', '단순평균');
                        updateField('peerCount', 3);
                        updateField('timing', 'scheduled');
                        handleTimingChange('scheduled');
                    },
                },
            ],
            [handleTimingChange, updateField]
        );

        const startDateValue = useMemo(
            () => (formData.timing === 'now' ? today : formData.startDate),
            [formData.startDate, formData.timing, today]
        );

        const adjustmentRangeLabel = formData.adjustmentMode === 'percent' ? '보정 범위 (±%)' : '보정 범위 (±점)';
        const adjustmentRangeMax = formData.adjustmentMode === 'percent' ? 100 : undefined;

        // Template selected? then type is fixed
        const isTypeLocked = !!formData.templateId;

        return (
            <div>
                <h3 className="text-lg font-semibold text-slate-800 mb-4">평가 진행 방식 설정</h3>
                <div className="space-y-6">
                    <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                        <p className="text-sm font-medium text-slate-700 mb-2">빠른 프리셋</p>
                        <div className="flex flex-wrap gap-2">
                            {presetActions.map((preset) => (
                                <button
                                    key={preset.id}
                                    type="button"
                                    onClick={preset.apply}
                                    className="px-3 py-1.5 rounded-md border border-slate-200 bg-white text-sm text-slate-700 hover:border-primary hover:text-primary transition-colors"
                                >
                                    {preset.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <CampaignNameField value={formData.name} onChange={(value) => updateField('name', value)} />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <PeriodSelector
                            options={periodOptions}
                            value={formData.period}
                            cycleKey={cycleKey}
                            onSelect={(value) => updateField('period', value)}
                        />
                        <EvaluationTypeSelect
                            value={formData.evaluationType}
                            options={evaluationTypeOptions}
                            onChange={(value) => updateField('evaluationType', value as any)}
                            disabled={isTypeLocked}
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <TimingSelector timing={formData.timing} onChange={handleTimingChange} />
                    </div>

                    <DateRangePicker
                        startDateValue={startDateValue}
                        endDateValue={formData.endDate}
                        disableStart={formData.timing === 'now'}
                        onChangeStart={(value) => updateField('startDate', value)}
                        onChangeEnd={(value) => updateField('endDate', value)}
                    />

                    <div className="pt-4 border-t border-slate-100">
                        <button
                            type="button"
                            onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
                            className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
                        >
                            <span className={`transform transition-transform ${isAdvancedOpen ? 'rotate-90' : ''}`}>
                                ▶
                            </span>
                            고급 설정 (평가자 구성, 점수 체계, 보정 규칙)
                        </button>
                    </div>

                    {isAdvancedOpen && (
                        <div className="space-y-6 p-4 bg-slate-50/50 rounded-lg animate-in fade-in slide-in-from-top-2 duration-200">
                            <ReportingCategorySelect
                                value={formData.reportingCategory}
                                onChange={(value) => updateField('reportingCategory', value)}
                            />

                            <RecurringSelector
                                isRecurring={formData.isRecurring}
                                recurringType={formData.recurringType}
                                recurringStartDay={formData.recurringStartDay}
                                recurringDurationDays={formData.recurringDurationDays}
                                onIsRecurringChange={(val) => updateField('isRecurring', val)}
                                onTypeChange={(val) => updateField('recurringType', val)}
                                onStartDayChange={(val) => updateField('recurringStartDay', val)}
                                onDurationChange={(val) => updateField('recurringDurationDays', val)}
                            />

                            <RaterAndScaleSection
                                raterProfile={formData.raterProfile}
                                ratingScale={formData.ratingScale}
                                raterOptions={raterProfileOptions}
                                ratingOptions={ratingScaleOptions}
                                onProfileChange={(value) => updateField('raterProfile', value)}
                                onScaleChange={(value) => updateField('ratingScale', value)}
                            />

                            <ScoringRuleSelect
                                value={formData.scoringRule}
                                options={scoringRuleOptions}
                                onChange={(value) => updateField('scoringRule', value)}
                            />

                            <AdjustmentOptions
                                adjustmentMode={formData.adjustmentMode}
                                adjustmentRange={formData.adjustmentRange}
                                adjustmentRangeLabel={adjustmentRangeLabel}
                                adjustmentRangeMax={adjustmentRangeMax}
                                allowReview={formData.allowReview}
                                allowResubmission={formData.allowResubmission}
                                allowHqFinalOverride={formData.allowHqFinalOverride}
                                hqAdjustmentRule={formData.hqAdjustmentRule}
                                onModeChange={(value) => updateField('adjustmentMode', value)}
                                onRangeChange={(value) => updateField('adjustmentRange', value)}
                                onAllowReviewChange={(value) => updateField('allowReview', value)}
                                onAllowResubmissionChange={(value) => updateField('allowResubmission', value)}
                                onAllowHqChange={(value) => updateField('allowHqFinalOverride', value)}
                                onHqRuleChange={(value) => updateField('hqAdjustmentRule', value)}
                            />
                        </div>
                    )}
                </div>
            </div>
        );
    }
);

CampaignBasicInfo.displayName = 'CampaignBasicInfo';
