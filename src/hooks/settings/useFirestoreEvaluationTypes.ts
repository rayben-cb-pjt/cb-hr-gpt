import { doc, onSnapshot, setDoc, Timestamp } from 'firebase/firestore';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { db } from '../../firebase';

export interface EvaluationType {
    id: string;
    name: string;
    icon: string; // 아이콘 이름 (예: 'TrendUp', 'Star', 'Users')
    isDefault?: boolean;
    order: number;
}

interface EvaluationTypesDocument {
    items: EvaluationType[];
    updatedAt: Timestamp;
}

type EvaluationTypeActionResult = { ok: true } | { ok: false; message: string };

// 기본 평가 유형 목록
const DEFAULT_EVALUATION_TYPES: EvaluationType[] = [
    { id: '1', name: '성과', icon: 'TrendUp', isDefault: true, order: 0 },
    { id: '2', name: '역량', icon: 'Star', isDefault: true, order: 1 },
    { id: '3', name: '리더십', icon: 'Users', isDefault: true, order: 2 },
    { id: '4', name: '직무', icon: 'Briefcase', isDefault: true, order: 3 },
    { id: '5', name: '프로젝트', icon: 'Wrench', isDefault: true, order: 4 },
    { id: '6', name: '다면', icon: 'UsersThree', isDefault: true, order: 5 },
    { id: '7', name: '수습', icon: 'GraduationCap', isDefault: false, order: 6 },
];

/**
 * Firestore 평가 유형 CRUD 훅
 * /settings/evaluationTypes 문서에서 평가 유형 목록 관리
 * onSnapshot으로 실시간 업데이트 지원
 */
export function useFirestoreEvaluationTypes() {
    const [evaluationTypes, setEvaluationTypes] = useState<EvaluationType[]>(DEFAULT_EVALUATION_TYPES);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // 평가 유형 문서 참조 (useMemo로 안정화)
    const typesDocRef = useMemo(() => doc(db, 'settings', 'evaluationTypes'), []);

    // 실시간 구독 설정
    useEffect(() => {
        const isE2EMock = import.meta.env.VITE_E2E_MOCK_DATA === 'true';
        if (isE2EMock) {
            setEvaluationTypes(DEFAULT_EVALUATION_TYPES);
            setLoading(false);
            return;
        }

        setLoading(true);
        const unsubscribe = onSnapshot(
            typesDocRef,
            async (docSnap) => {
                if (docSnap.exists()) {
                    const data = docSnap.data() as EvaluationTypesDocument;
                    setEvaluationTypes(data.items.sort((a, b) => a.order - b.order));
                } else {
                    // 문서가 없으면 기본 평가 유형으로 초기화
                    await setDoc(typesDocRef, {
                        items: DEFAULT_EVALUATION_TYPES,
                        updatedAt: Timestamp.now(),
                    });
                    setEvaluationTypes(DEFAULT_EVALUATION_TYPES);
                }
                setError(null);
                setLoading(false);
            },
            (err) => {
                console.error('평가 유형 로드 오류:', err);
                setError('평가 유형을 불러오는데 실패했습니다.');
                setLoading(false);
            }
        );

        return () => unsubscribe();
    }, [typesDocRef]);

    // 평가 유형 추가
    const addEvaluationType = useCallback(
        async (name: string, icon: string = 'Star'): Promise<EvaluationTypeActionResult> => {
            if (evaluationTypes.some((type) => type.name === name)) {
                const message = '이미 존재하는 평가 유형입니다.';
                setError(message);
                return { ok: false, message };
            }

            const newType: EvaluationType = {
                id: Date.now().toString(),
                name,
                icon,
                isDefault: false,
                order: evaluationTypes.length,
            };

            const updatedTypes = [...evaluationTypes, newType];

            const isE2EMock = import.meta.env.VITE_E2E_MOCK_DATA === 'true';
            if (isE2EMock) {
                setEvaluationTypes(updatedTypes);
                setError(null);
                return { ok: true };
            }

            try {
                await setDoc(typesDocRef, {
                    items: updatedTypes,
                    updatedAt: Timestamp.now(),
                });
                setError(null);
                return { ok: true };
            } catch (err) {
                console.error('평가 유형 추가 오류:', err);
                const message = '평가 유형 추가에 실패했습니다.';
                setError(message);
                return { ok: false, message };
            }
        },
        [evaluationTypes, typesDocRef]
    );

    // 평가 유형 수정
    const updateEvaluationType = useCallback(
        async (id: string, newName: string, newIcon?: string): Promise<EvaluationTypeActionResult> => {
            const updatedTypes = evaluationTypes.map((type) =>
                type.id === id ? { ...type, name: newName, ...(newIcon && { icon: newIcon }) } : type
            );

            const isE2EMock = import.meta.env.VITE_E2E_MOCK_DATA === 'true';
            if (isE2EMock) {
                setEvaluationTypes(updatedTypes);
                setError(null);
                return { ok: true };
            }

            try {
                await setDoc(typesDocRef, {
                    items: updatedTypes,
                    updatedAt: Timestamp.now(),
                });
                setError(null);
                return { ok: true };
            } catch (err) {
                console.error('평가 유형 수정 오류:', err);
                const message = '평가 유형 수정에 실패했습니다.';
                setError(message);
                return { ok: false, message };
            }
        },
        [evaluationTypes, typesDocRef]
    );

    // 평가 유형 삭제
    const deleteEvaluationType = useCallback(
        async (id: string): Promise<EvaluationTypeActionResult> => {
            const typeToDelete = evaluationTypes.find((type) => type.id === id);
            if (typeToDelete?.isDefault) {
                const message = '기본 평가 유형은 삭제할 수 없습니다.';
                setError(message);
                return { ok: false, message };
            }

            const updatedTypes = evaluationTypes
                .filter((type) => type.id !== id)
                .map((type, index) => ({ ...type, order: index }));

            const isE2EMock = import.meta.env.VITE_E2E_MOCK_DATA === 'true';
            if (isE2EMock) {
                setEvaluationTypes(updatedTypes);
                setError(null);
                return { ok: true };
            }

            try {
                await setDoc(typesDocRef, {
                    items: updatedTypes,
                    updatedAt: Timestamp.now(),
                });
                setError(null);
                return { ok: true };
            } catch (err) {
                console.error('평가 유형 삭제 오류:', err);
                const message = '평가 유형 삭제에 실패했습니다.';
                setError(message);
                return { ok: false, message };
            }
        },
        [evaluationTypes, typesDocRef]
    );

    // 필터용 옵션 (전체 포함)
    const typeOptions = useMemo(() => ['전체', ...evaluationTypes.map((type) => type.name)], [evaluationTypes]);

    // 에디터용 옵션 (전체 제외)
    const editorTypeOptions = useMemo(() => evaluationTypes.map((type) => type.name), [evaluationTypes]);

    return {
        evaluationTypes,
        loading,
        error,
        addEvaluationType,
        updateEvaluationType,
        deleteEvaluationType,
        typeOptions,
        editorTypeOptions,
        DEFAULT_EVALUATION_TYPES,
    };
}
