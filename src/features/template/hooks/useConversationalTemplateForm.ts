import { EvaluationItem, EvaluationTemplate } from '@/constants';
import { useCallback, useMemo, useState } from 'react';
import { ItemFormData, SCORING_PRESETS } from '../TemplateCreatorParts';

interface UseConversationalTemplateFormProps {
    template: Partial<EvaluationTemplate>;
    onChange: (updates: Partial<EvaluationTemplate>) => void;
    canSave?: boolean;
}

export const useConversationalTemplateForm = ({
    template,
    onChange,
    canSave: externalCanSave,
}: UseConversationalTemplateFormProps) => {
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [editingIndex, setEditingIndex] = useState<number | null>(null);

    const { type = '', name = '', items = [], scoreConfig } = template;

    // 현재 단계 계산
    const activeStep = useMemo(() => {
        if (!type) return 1;
        if (!name.trim()) return 2;
        if (!scoreConfig) return 3;
        if (!items || items.length === 0) return 4;
        return 5;
    }, [type, name, items, scoreConfig]);

    // 남은 가중치 계산
    const remainingWeight = useMemo(() => {
        const usedWeight = (items || []).reduce((sum, item, index) => {
            if (index === editingIndex) return sum;
            return sum + (item.weight || 0);
        }, 0);
        return Math.max(0, 100 - usedWeight);
    }, [items, editingIndex]);

    // 유형 선택 핸들러
    const handleTypeSelect = useCallback(
        (selectedType: string) => {
            onChange({ type: selectedType });
        },
        [onChange]
    );

    // 항목 추가 핸들러
    const handleAddItem = useCallback(
        (item: EvaluationItem) => {
            const newItems = [...(items || []), item];
            onChange({
                items: newItems,
                questions: newItems.length,
            });
        },
        [items, onChange]
    );

    // 항목 삭제 핸들러
    const handleRemoveItem = useCallback(
        (index: number) => {
            const newItems = (items || []).filter((_, i) => i !== index);
            onChange({
                items: newItems,
                questions: newItems.length,
            });
        },
        [items, onChange]
    );

    // 항목 수정 시작 핸들러
    const handleEditItem = useCallback((index: number) => {
        setEditingIndex(index);
    }, []);

    // 항목 업데이트 핸들러
    const handleUpdateItem = useCallback(
        (formData: ItemFormData) => {
            if (editingIndex === null) return;

            const preset = SCORING_PRESETS[formData.scoringType];
            const updatedItems = [...(items || [])];
            const currentItem = updatedItems[editingIndex];

            updatedItems[editingIndex] = {
                ...currentItem,
                title: formData.title,
                type: formData.type,
                weight: formData.weight,
                details: {
                    ...currentItem.details,
                    description: formData.description,
                },
                scoringType: formData.scoringType,
                scoring: preset.scoring,
            };

            onChange({
                items: updatedItems,
                questions: updatedItems.length,
            });
            setEditingIndex(null);
        },
        [items, editingIndex, onChange]
    );

    // 저장 가능 여부
    const isFormValid = useMemo(() => type && name.trim() && items && items.length > 0, [type, name, items]);
    const isSaveEnabled = externalCanSave !== undefined ? externalCanSave : isFormValid;

    return {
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
    };
};
