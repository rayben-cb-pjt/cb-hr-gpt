import { SearchableSelect } from '@/components/common';
import { ModalFooter } from '@/components/common/Modal';
import { EvaluationTemplate } from '@/constants';
import { useConversationalTemplateForm } from '@/features/template/hooks/useConversationalTemplateForm';
import { ChartLineUp, CheckCircle, ListBullets, Sparkle, Tag } from '@phosphor-icons/react';
import { memo } from 'react';
import { CategoryManagementModal } from '../../settings/CategoryManagementModal';
import {
    ItemAddForm,
    ItemForm,
    ItemMiniCard,
    QuestionSection,
    RatioSlider,
    SCORING_PRESETS,
    SummaryPanel,
    TypeButton,
} from '../TemplateCreatorParts';

interface ConversationalTemplateFormProps {
    /** 템플릿 데이터 (Controlled) */
    template: Partial<EvaluationTemplate>;
    /** 템플릿 변경 핸들러 */
    onChange: (updates: Partial<EvaluationTemplate>) => void;
    /** 저장 핸들러 */
    onSave: () => void;
    /** 취소 핸들러 */
    onCancel: () => void;
    /** 카테고리 옵션 */
    categoryOptions: string[];
    /** 저장 버튼 텍스트 (옵션) */
    saveButtonText?: string;
    /** 저장 가능 여부 (외부 제어 가능) */
    canSave?: boolean;
    /** 추가 액션 버튼 (Footer에 표시) */
    extraActions?: React.ReactNode;
}

// 평가 유형 옵션
const EVALUATION_TYPES = ['성과', '역량', '리더십', '직무', '프로젝트', '다면'] as const;

/**
 * 대화형 템플릿 폼 컴포넌트
 * Controlled Component 패턴 적용
 */
export const ConversationalTemplateForm = memo(
    ({
        template,
        onChange,
        onSave,
        onCancel,
        categoryOptions,
        saveButtonText = '좋아요, 저장할게요',
        canSave: externalCanSave,
        extraActions,
    }: ConversationalTemplateFormProps) => {
        const {
            showCategoryModal,
            setShowCategoryModal,
            editingIndex,
            setEditingIndex,
            activeStep,
            remainingWeight,
            handleTypeSelect,
            handleAddItem,
            handleRemoveItem,
            handleEditItem,
            handleUpdateItem,
            isSaveEnabled,
        } = useConversationalTemplateForm({ template, onChange, canSave: externalCanSave });

        const { type = '', name = '', category = '', description = '', items = [] } = template;

        return (
            <div className="flex flex-col h-full overflow-hidden">
                <div className="flex-grow overflow-y-auto">
                    <div className="flex p-6 gap-6">
                        {/* 대화형 질문 영역 */}
                        <div className="flex-grow space-y-6">
                            {/* Q1: 평가 유형 */}
                            <QuestionSection
                                icon={<Sparkle className="w-4 h-4" />}
                                question="어떤 종류의 평가 템플릿을 만드시겠어요?"
                                isActive={true} // 항상 활성 (수정 가능하도록)
                                isCompleted={activeStep > 1}
                            >
                                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                                    {EVALUATION_TYPES.map((evalType) => (
                                        <TypeButton
                                            key={evalType}
                                            type={evalType}
                                            isSelected={type === evalType}
                                            onClick={() => handleTypeSelect(evalType)}
                                        />
                                    ))}
                                </div>
                            </QuestionSection>

                            {/* Q2: 템플릿 이름 */}
                            <QuestionSection
                                icon={<Tag className="w-4 h-4" />}
                                question="템플릿 이름을 지어주세요"
                                isActive={activeStep >= 2}
                                isCompleted={activeStep > 2}
                            >
                                <div className="space-y-3">
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => onChange({ name: e.target.value })}
                                        placeholder="예: 2026년 상반기 성과 평가"
                                        aria-label="템플릿 이름"
                                        className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                    />
                                    <div className="flex flex-col sm:flex-row gap-2">
                                        <div className="w-full sm:w-[160px] shrink-0">
                                            <SearchableSelect
                                                value={category}
                                                onChange={(val) => onChange({ category: val })}
                                                options={categoryOptions}
                                                placeholder="카테고리 선택"
                                                onManage={() => setShowCategoryModal(true)}
                                                manageLabel="카테고리 관리"
                                                className="w-full"
                                                triggerClassName="w-full h-[42px]"
                                            />
                                        </div>
                                        <input
                                            type="text"
                                            value={description}
                                            onChange={(e) => onChange({ description: e.target.value })}
                                            placeholder="간단한 설명 (선택)"
                                            aria-label="템플릿 설명"
                                            className="flex-1 min-w-0 px-3 py-2.5 h-[42px] border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                                        />
                                    </div>
                                </div>
                            </QuestionSection>

                            {/* Q3: 평가 점수 비율 */}
                            <QuestionSection
                                icon={<ChartLineUp className="w-4 h-4" />}
                                question="정성/정량 평가 비율을 정해볼까요?"
                                isActive={activeStep >= 3}
                                isCompleted={activeStep > 3}
                            >
                                <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                                    <h4 className="text-sm font-semibold text-slate-700 mb-4 px-1">
                                        평가 점수 비율 설정 (총 100점)
                                    </h4>
                                    <div className="px-2">
                                        <RatioSlider
                                            qualitative={template.scoreConfig?.categories.qualitative.weight ?? 70}
                                            onChange={(newQualitative) => {
                                                const quantitative = 100 - newQualitative;
                                                onChange({
                                                    scoreConfig: {
                                                        totalScore: 100,
                                                        categories: {
                                                            qualitative: {
                                                                weight: newQualitative,
                                                                itemCount: 0,
                                                                perItemScore: 0,
                                                            },
                                                            quantitative: {
                                                                weight: quantitative,
                                                                itemCount: 0,
                                                                perItemScore: 0,
                                                            },
                                                        },
                                                    },
                                                });
                                            }}
                                        />
                                    </div>
                                    <p className="text-xs text-slate-500 mt-4 px-2">
                                        * 슬라이더를 움직여 정성/정량 비율을 자유롭게 조절할 수 있습니다.
                                    </p>
                                </div>
                            </QuestionSection>

                            {/* Q4: 평가 항목 */}
                            <QuestionSection
                                icon={<ListBullets className="w-4 h-4" />}
                                question="평가 항목을 추가해볼까요?"
                                isActive={activeStep >= 4}
                                isCompleted={activeStep > 4}
                            >
                                <div className="space-y-3">
                                    {items && items.length > 0 && (
                                        <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                                            {items.map((item, index) =>
                                                editingIndex === index ? (
                                                    <ItemForm
                                                        key={item.id || index}
                                                        initialData={{
                                                            title: item.title,
                                                            type: item.type as '정량' | '정성',
                                                            weight: item.weight,
                                                            description: item.details?.description || '',
                                                            scoringType:
                                                                item.scoringType as keyof typeof SCORING_PRESETS,
                                                        }}
                                                        onSubmit={handleUpdateItem}
                                                        onCancel={() => setEditingIndex(null)}
                                                        remainingWeight={remainingWeight + (item.weight || 0)} // 자신의 무게 포함
                                                        submitLabel="수정 완료"
                                                    />
                                                ) : (
                                                    <ItemMiniCard
                                                        key={item.id || index}
                                                        item={item}
                                                        index={index}
                                                        onRemove={() => handleRemoveItem(index)}
                                                        onEdit={() => handleEditItem(index)}
                                                    />
                                                )
                                            )}
                                        </div>
                                    )}

                                    {/* 편집 중이 아닐 때만 추가 폼 표시하거나, 항상 표시하되 순서 고려 */}
                                    {remainingWeight > 0 && editingIndex === null && (
                                        <ItemAddForm onAdd={handleAddItem} remainingWeight={remainingWeight} />
                                    )}

                                    {remainingWeight === 0 && editingIndex === null && (
                                        <p className="text-sm text-amber-600 bg-amber-50 p-3 rounded-lg">
                                            가중치 100%가 모두 배분되었습니다.
                                        </p>
                                    )}
                                </div>
                            </QuestionSection>
                        </div>

                        {/* 요약 패널 - sticky */}
                        <div className="w-56 shrink-0 hidden lg:block">
                            <div className="sticky top-6">
                                <SummaryPanel
                                    type={type}
                                    name={name}
                                    category={category || categoryOptions[0] || ''}
                                    itemCount={(items || []).length}
                                    scoreConfig={
                                        template.scoreConfig
                                            ? {
                                                  qualitative: template.scoreConfig.categories.qualitative.weight,
                                                  quantitative: template.scoreConfig.categories.quantitative.weight,
                                              }
                                            : undefined
                                    }
                                    itemsByType={{
                                        qualitativeWeight: (items || [])
                                            .filter((item) => item.type === '정성')
                                            .reduce((sum, item) => sum + (item.weight || 0), 0),
                                        quantitativeWeight: (items || [])
                                            .filter((item) => item.type === '정량')
                                            .reduce((sum, item) => sum + (item.weight || 0), 0),
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <ModalFooter className="flex justify-between items-center gap-3 shrink-0">
                    <div className="text-sm text-slate-500">
                        {(items || []).length > 0 && `총 가중치: ${100 - remainingWeight}%`}
                    </div>
                    <div className="flex gap-3">
                        {extraActions}
                        <button onClick={onCancel} className="px-4 py-2 text-slate-600 hover:text-slate-800">
                            취소
                        </button>
                        <button
                            onClick={onSave}
                            disabled={!isSaveEnabled}
                            className="bg-primary hover:bg-primary/90 text-white font-medium py-2 px-6 rounded-lg shadow-md transition-all disabled:bg-slate-300 disabled:cursor-not-allowed flex items-center gap-2"
                        >
                            <CheckCircle className="w-5 h-5" weight="bold" />
                            {saveButtonText}
                        </button>
                    </div>
                </ModalFooter>

                <CategoryManagementModal isOpen={showCategoryModal} onClose={() => setShowCategoryModal(false)} />
            </div>
        );
    }
);

ConversationalTemplateForm.displayName = 'ConversationalTemplateForm';
