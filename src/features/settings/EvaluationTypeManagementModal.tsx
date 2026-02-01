import { memo } from 'react';
import { Modal } from '../../components/common';
import { EvaluationTypeManagement } from './EvaluationTypeManagement';

interface EvaluationTypeManagementModalProps {
    isOpen: boolean;
    onClose: () => void;
}

/**
 * 평가 유형 관리 모달
 * 시스템 설정 페이지 등에서 사용
 */
export const EvaluationTypeManagementModal = memo(({ isOpen, onClose }: EvaluationTypeManagementModalProps) => {
    if (!isOpen) return null;

    return (
        <Modal open={isOpen} onOpenChange={(open) => !open && onClose()} title="평가 유형 관리" maxWidth="sm:max-w-md">
            <EvaluationTypeManagement />
        </Modal>
    );
});

EvaluationTypeManagementModal.displayName = 'EvaluationTypeManagementModal';
