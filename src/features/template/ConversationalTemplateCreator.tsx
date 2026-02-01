import { Modal, ModalHeader } from '@/components/common/Modal';
import { EvaluationTemplate } from '@/constants';
import { FileText } from '@phosphor-icons/react';
import { memo, useCallback, useState } from 'react';
import { ConversationalTemplateForm } from './components/ConversationalTemplateForm';

interface ConversationalTemplateCreatorProps {
    /** 모달 열림 상태 */
    isOpen: boolean;
    /** 모달 닫기 콜백 */
    onClose: () => void;
    /** 템플릿 저장 콜백 */
    onSave: (template: Omit<EvaluationTemplate, 'id' | 'lastUpdated' | 'author'>) => void;
    /** 카테고리 옵션 목록 */
    categoryOptions: string[];
}

/**
 * 대화형 템플릿 생성 컴포넌트
 * Progressive Disclosure 방식으로 템플릿을 단계별로 생성
 */
export const ConversationalTemplateCreator = memo(
    ({ isOpen, onClose, onSave, categoryOptions }: ConversationalTemplateCreatorProps) => {
        // 폼 상태
        const [template, setTemplate] = useState<Partial<EvaluationTemplate>>({
            type: '',
            name: '',
            category: '',
            description: '',
            items: [],
        });

        // 템플릿 변경 핸들러
        const handleTemplateChange = useCallback((updates: Partial<EvaluationTemplate>) => {
            setTemplate((prev) => ({ ...prev, ...updates }));
        }, []);

        // 폼 초기화
        const resetForm = useCallback(() => {
            setTemplate({
                type: '',
                name: '',
                category: '',
                description: '',
                items: [],
            });
        }, []);

        // 저장 핸들러
        const handleSave = useCallback(() => {
            const finalTemplate: Omit<EvaluationTemplate, 'id' | 'lastUpdated' | 'author'> = {
                name: template.name || '',
                type: template.type || '',
                category: template.category || categoryOptions[0] || '일반',
                description: template.description || '',
                items: template.items || [],
                questions: (template.items || []).length,
                tags: [],
                version: 1,
            };
            onSave(finalTemplate);
            resetForm();
        }, [template, categoryOptions, onSave, resetForm]);

        if (!isOpen) return null;

        return (
            <Modal
                open={isOpen}
                onOpenChange={(open) => {
                    if (!open) {
                        resetForm();
                        onClose();
                    }
                }}
                maxWidth="sm:max-w-5xl"
                className="p-0 max-h-[85vh] overflow-hidden"
                bodyClassName="p-0"
            >
                <div className="bg-white flex flex-col h-full max-h-[85vh]">
                    <ModalHeader>
                        <div className="flex items-center gap-2">
                            <FileText className="w-6 h-6 text-primary" weight="duotone" />
                            <h2 className="text-xl font-bold text-slate-900">새 템플릿 만들기</h2>
                        </div>
                    </ModalHeader>

                    <ConversationalTemplateForm
                        template={template}
                        onChange={handleTemplateChange}
                        onSave={handleSave}
                        onCancel={() => {
                            resetForm();
                            onClose();
                        }}
                        categoryOptions={categoryOptions}
                        saveButtonText="좋아요, 저장할게요"
                    />
                </div>
            </Modal>
        );
    }
);

ConversationalTemplateCreator.displayName = 'ConversationalTemplateCreator';
