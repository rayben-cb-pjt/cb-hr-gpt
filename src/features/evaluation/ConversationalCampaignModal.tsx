import {
    Briefcase,
    CalendarBlank,
    ChartLineUp,
    ChatCircleDots,
    CheckCircle,
    FileText,
    FlowArrow,
    Sparkle,
    Star,
    UserCircle,
    Users,
    UsersThree,
} from '@phosphor-icons/react';
import React, { memo, useCallback, useMemo } from 'react';
import { DatePicker } from '../../components/common/DatePicker';
import { Modal, ModalFooter, ModalHeader } from '../../components/common/Modal';
import { EvaluationTemplate, Team } from '../../constants';
import { useCampaignForm } from '../../hooks/evaluation/useCampaignForm';
import { EvaluationAssignment, EvaluationCampaign } from '../../hooks/evaluation/useFirestoreEvaluation';
import {
    EvaluationTypeButton,
    PeriodChip,
    QuestionSection,
    SummaryPanel,
    TeamSelector,
    TemplateMiniCard,
} from './CampaignModalParts';
import { buildLaunchData } from './createCampaignLaunch';

interface LaunchData {
    campaign: Omit<EvaluationCampaign, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'totalTargets'>;
    assignments: Omit<EvaluationAssignment, 'id' | 'campaignId' | 'status' | 'progress'>[];
}

interface ConversationalCampaignModalProps {
    isOpen: boolean;
    onClose: () => void;
    onLaunch: (data: LaunchData) => void;
    templates: EvaluationTemplate[];
    teams: Team[];
}

// ====== Sub-components ======

interface EvaluationTypeSectionProps {
    evaluationTypeOptions: string[];
    selectedType: string;
    onSelect: (type: '성과' | '역량' | '리더십' | '직무' | '프로젝트' | '다면' | '') => void;
}

const getEvaluationTypeIcon = (type: string) => {
    switch (type) {
        case '성과':
            return <ChartLineUp className="w-6 h-6" />;
        case '역량':
            return <Star className="w-6 h-6" />;
        case '리더십':
            return <UserCircle className="w-6 h-6" />;
        case '직무':
            return <Briefcase className="w-6 h-6" />;
        case '프로젝트':
            return <FlowArrow className="w-6 h-6" />;
        case '다면':
            return <Users className="w-6 h-6" />;
        default:
            return <CheckCircle className="w-6 h-6" />;
    }
};

/** 평가 유형 선택 섹션 */
const EvaluationTypeSection = memo(({ evaluationTypeOptions, selectedType, onSelect }: EvaluationTypeSectionProps) => (
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {evaluationTypeOptions.map((type) => (
            <EvaluationTypeButton
                key={type}
                type={type}
                icon={getEvaluationTypeIcon(type)}
                isSelected={selectedType === type}
                onClick={() => onSelect(type as '성과' | '역량' | '리더십' | '직무' | '프로젝트' | '다면' | '')}
            />
        ))}
    </div>
));
EvaluationTypeSection.displayName = 'EvaluationTypeSection';

interface PeriodSectionProps {
    periodOptions: string[];
    selectedPeriod: string;
    startDate: string;
    endDate: string;
    today: string;
    portalId: string;
    onPeriodSelect: (period: string) => void;
    onStartDateChange: (date: string) => void;
    onEndDateChange: (date: string) => void;
    recurringDay?: number;
    onRecurringDayChange?: (day: number) => void;
}

/** 기간 선택 섹션 */
const PeriodSection = memo(
    ({
        periodOptions,
        selectedPeriod,
        startDate,
        endDate,
        today,
        portalId,
        onPeriodSelect,
        onStartDateChange,
        onEndDateChange,
        recurringDay,
        onRecurringDayChange,
    }: PeriodSectionProps) => (
        <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
                {periodOptions.map((period) => (
                    <PeriodChip
                        key={period}
                        label={period}
                        isSelected={selectedPeriod === period}
                        onClick={() => onPeriodSelect(period)}
                    />
                ))}
            </div>

            {selectedPeriod === '월간 (반복)' ? (
                <div className="space-y-3">
                    <div className="flex gap-3">
                        <div className="flex-1">
                            <label className="text-xs text-slate-500 mb-1 block">시작월</label>
                            <DatePicker
                                selected={startDate ? new Date(startDate) : null}
                                onChange={(date) => onStartDateChange(date ? date.toISOString().slice(0, 7) : '')}
                                minDate={new Date(today)}
                                closeOnScroll
                                placeholderText="시작월 선택"
                                showMonthYearPicker
                                dateFormat="yyyy-MM"
                                portalId={portalId}
                            />
                        </div>
                        <div className="flex-1">
                            <label className="text-xs text-slate-500 mb-1 block">종료월</label>
                            <DatePicker
                                selected={endDate ? new Date(endDate) : null}
                                onChange={(date) => onEndDateChange(date ? date.toISOString().slice(0, 7) : '')}
                                minDate={startDate ? new Date(startDate) : new Date(today)}
                                closeOnScroll
                                placeholderText="종료월 선택"
                                showMonthYearPicker
                                dateFormat="yyyy-MM"
                                portalId={portalId}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="text-xs text-slate-500 mb-1 block">매월 마감일 (1-31)</label>
                        <input
                            type="number"
                            min={1}
                            max={31}
                            value={recurringDay || ''}
                            onChange={(e) => onRecurringDayChange?.(parseInt(e.target.value, 10))}
                            placeholder="예: 25"
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        />
                        <p className="text-[10px] text-slate-400 mt-1">
                            💡 일반적으로 5~10일 사이로 설정합니다. 해당 일이 없는 달(예: 2월 30일)은 말일로 설정됩니다.
                        </p>
                    </div>
                </div>
            ) : (
                <div className="flex gap-3">
                    <div className="flex-1">
                        <label className="text-xs text-slate-500 mb-1 block">시작일</label>
                        <DatePicker
                            selected={startDate ? new Date(startDate) : null}
                            onChange={(date) => onStartDateChange(date ? date.toISOString().slice(0, 10) : '')}
                            minDate={new Date(today)}
                            closeOnScroll
                            placeholderText="시작일 선택"
                            showYearDropdown
                            showMonthDropdown
                            dropdownMode="select"
                            portalId={portalId}
                        />
                    </div>
                    <div className="flex-1">
                        <label className="text-xs text-slate-500 mb-1 block">종료일</label>
                        <DatePicker
                            selected={endDate ? new Date(endDate) : null}
                            onChange={(date) => onEndDateChange(date ? date.toISOString().slice(0, 10) : '')}
                            minDate={startDate ? new Date(startDate) : new Date(today)}
                            closeOnScroll
                            placeholderText="종료일 선택"
                            showYearDropdown
                            showMonthDropdown
                            dropdownMode="select"
                            portalId={portalId}
                        />
                    </div>
                </div>
            )}
        </div>
    )
);
PeriodSection.displayName = 'PeriodSection';

interface TemplateSectionProps {
    templates: EvaluationTemplate[];
    selectedTemplateId: string | number;
    onSelect: (id: string | number) => void;
}

/** 템플릿 선택 섹션 */
const TemplateSection = memo(({ templates, selectedTemplateId, onSelect }: TemplateSectionProps) => (
    <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
        {templates.slice(0, 6).map((template) => (
            <TemplateMiniCard
                key={template.id}
                template={template}
                isSelected={selectedTemplateId === template.id}
                onClick={() => onSelect(template.id)}
            />
        ))}
    </div>
));
TemplateSection.displayName = 'TemplateSection';

// ====== Main Component ======

const ConversationalCampaignModal: React.FC<ConversationalCampaignModalProps> = memo(
    ({ isOpen, onClose, onLaunch, templates, teams }) => {
        const {
            formData,
            selectedMembers,
            today,
            periodOptions,
            evaluationTypeOptions,
            cycleKey,
            raterGroups,
            updateField,
            resetForm,
            toggleGroup,
            toggleMember,
            getGroupSelectionState,
            getSelectedMemberObjects,
        } = useCampaignForm({ onClose });

        const activeStep = useMemo(() => {
            if (!formData.evaluationType) return 1;
            if (!formData.period || !formData.endDate) return 2;
            if (!formData.templateId) return 3;
            if (selectedMembers.size === 0) return 4;
            return 5;
        }, [formData.evaluationType, formData.period, formData.endDate, formData.templateId, selectedMembers.size]);

        const selectedTemplate = useMemo(
            () => templates.find((t) => t.id === formData.templateId),
            [templates, formData.templateId]
        );

        const handleEvaluationTypeSelect = useCallback(
            (type: '성과' | '역량' | '리더십' | '직무' | '프로젝트' | '다면' | '') =>
                updateField('evaluationType', type),
            [updateField]
        );

        const handlePeriodSelect = useCallback(
            (period: string) => {
                updateField('period', period);
                if (period === '월간 (반복)') {
                    updateField('isRecurring', true);
                    updateField('recurringType', 'monthly');
                    // 초기화
                    updateField('startDate', '');
                    updateField('endDate', '');
                } else {
                    updateField('isRecurring', false);
                    updateField('recurringType', undefined);
                }
            },
            [updateField]
        );
        const handleStartDateChange = useCallback((date: string) => updateField('startDate', date), [updateField]);
        const handleEndDateChange = useCallback((date: string) => updateField('endDate', date), [updateField]);
        const handleRecurringDayChange = useCallback((day: number) => updateField('recurringDay', day), [updateField]);
        const handleTemplateSelect = useCallback((id: string | number) => updateField('templateId', id), [updateField]);
        const handleToggleGroup = useCallback((team: Team) => toggleGroup(team), [toggleGroup]);

        const handleLaunch = useCallback(() => {
            const name = formData.name || `${cycleKey} ${formData.evaluationType} 평가`;
            const launchData = buildLaunchData({
                formData: { ...formData, name },
                templates,
                today,
                teams,
                cycleKey,
                raterGroups,
                getSelectedMemberObjects,
            });
            if (!launchData) return;
            onLaunch(launchData);
            resetForm();
        }, [formData, templates, today, teams, cycleKey, raterGroups, getSelectedMemberObjects, onLaunch, resetForm]);

        const canLaunch = useMemo(
            () =>
                formData.evaluationType &&
                formData.period &&
                formData.endDate &&
                formData.templateId &&
                selectedMembers.size > 0,
            [formData, selectedMembers.size]
        );

        const datepickerPortalId = 'campaign-datepicker-portal';

        if (!isOpen) return null;

        return (
            <Modal
                open={isOpen}
                onOpenChange={(open) => {
                    if (!open) resetForm();
                }}
                maxWidth="sm:max-w-5xl"
                className="p-0 max-h-[85vh] overflow-hidden"
                bodyClassName="p-0"
            >
                <div className="bg-white flex flex-col h-full max-h-[85vh]">
                    <ModalHeader>
                        <div className="flex items-center gap-2">
                            <ChatCircleDots className="w-6 h-6 text-primary" weight="duotone" />
                            <h2 className="text-xl font-bold text-slate-900">새 평가 만들기</h2>
                        </div>
                    </ModalHeader>

                    <div className="flex-grow overflow-y-auto">
                        <div className="flex p-6 gap-6">
                            <div className="flex-grow space-y-6">
                                <QuestionSection
                                    icon={<Sparkle className="w-4 h-4" />}
                                    question="어떤 평가를 진행하시나요?"
                                    isActive={activeStep >= 1}
                                    isCompleted={activeStep > 1}
                                >
                                    <EvaluationTypeSection
                                        evaluationTypeOptions={evaluationTypeOptions}
                                        selectedType={formData.evaluationType}
                                        onSelect={handleEvaluationTypeSelect}
                                    />
                                </QuestionSection>

                                <QuestionSection
                                    icon={<CalendarBlank className="w-4 h-4" />}
                                    question="언제 진행하나요?"
                                    isActive={activeStep >= 2}
                                    isCompleted={activeStep > 2}
                                >
                                    <PeriodSection
                                        periodOptions={periodOptions}
                                        selectedPeriod={formData.period}
                                        startDate={formData.startDate}
                                        endDate={formData.endDate}
                                        today={today}
                                        portalId={datepickerPortalId}
                                        onPeriodSelect={handlePeriodSelect}
                                        onStartDateChange={handleStartDateChange}
                                        onEndDateChange={handleEndDateChange}
                                        recurringDay={formData.recurringDay}
                                        onRecurringDayChange={handleRecurringDayChange}
                                    />
                                </QuestionSection>

                                <QuestionSection
                                    icon={<FileText className="w-4 h-4" />}
                                    question="어떤 템플릿을 사용할까요?"
                                    isActive={activeStep >= 3}
                                    isCompleted={activeStep > 3}
                                >
                                    <TemplateSection
                                        templates={templates}
                                        selectedTemplateId={formData.templateId}
                                        onSelect={handleTemplateSelect}
                                    />
                                </QuestionSection>

                                <QuestionSection
                                    icon={<UsersThree className="w-4 h-4" />}
                                    question="누구를 평가하나요?"
                                    isActive={activeStep >= 4}
                                    isCompleted={activeStep > 4}
                                >
                                    <TeamSelector
                                        teams={teams}
                                        selectedMemberCount={selectedMembers.size}
                                        onToggleGroup={handleToggleGroup}
                                        onToggleMember={toggleMember}
                                        getGroupSelectionState={getGroupSelectionState}
                                        selectedMembers={selectedMembers}
                                    />
                                </QuestionSection>
                            </div>

                            <div className="w-56 shrink-0">
                                <div className="sticky top-0">
                                    <SummaryPanel
                                        evaluationType={formData.evaluationType}
                                        period={formData.period}
                                        startDate={formData.startDate}
                                        endDate={formData.endDate}
                                        templateName={selectedTemplate?.name || null}
                                        targetCount={selectedMembers.size}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <ModalFooter className="flex justify-end items-center gap-3">
                        <button onClick={resetForm} className="px-4 py-2 text-slate-600 hover:text-slate-800">
                            취소
                        </button>
                        <button
                            onClick={handleLaunch}
                            disabled={!canLaunch}
                            className="bg-primary hover:bg-primary/90 text-white font-medium py-2 px-6 rounded-lg shadow-md transition-all disabled:bg-slate-300 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            <CheckCircle className="w-5 h-5" weight="bold" />
                            평가 만들기
                        </button>
                    </ModalFooter>
                    <div id={datepickerPortalId} className="relative z-[60]" />
                </div>
            </Modal>
        );
    }
);

ConversationalCampaignModal.displayName = 'ConversationalCampaignModal';
export default ConversationalCampaignModal;
