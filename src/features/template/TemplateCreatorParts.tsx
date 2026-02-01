import { SlideIn } from '@/components/common/animations';
import { EvaluationItem } from '@/constants';
import {
    Briefcase,
    ChartLineUp,
    CheckCircle,
    FlowArrow,
    Plus,
    Sparkle,
    Star,
    Trash,
    UserCircle,
    Users,
} from '@phosphor-icons/react';
import React, { memo, useCallback, useState } from 'react';

// 점수 체계 프리셋
export const SCORING_PRESETS = {
    '5grade': {
        label: '5등급 (S~D)',
        scoring: [
            { grade: 'S', description: '탁월', score: 100 },
            { grade: 'A', description: '우수', score: 80 },
            { grade: 'B', description: '보통', score: 60 },
            { grade: 'C', description: '미흡', score: 40 },
            { grade: 'D', description: '부족', score: 20 },
        ],
    },
    '5point': {
        label: '5점 척도',
        scoring: [
            { grade: '5', description: '매우 우수', score: 5 },
            { grade: '4', description: '우수', score: 4 },
            { grade: '3', description: '보통', score: 3 },
            { grade: '2', description: '미흡', score: 2 },
            { grade: '1', description: '매우 미흡', score: 1 },
        ],
    },
    '100point': {
        label: '100점 만점',
        scoring: [],
    },
};

// ----------------------------------------------------------------------
// [NEW] 점수 배분 시각화 & 설정 컴포넌트
// ----------------------------------------------------------------------

interface ScoreDistributionVisualizerProps {
    qualitative: number;
    quantitative: number;
}

export const ScoreDistributionVisualizer = memo(({ qualitative, quantitative }: ScoreDistributionVisualizerProps) => {
    return (
        <div className="space-y-2">
            <div className="flex justify-between text-sm font-semibold">
                <span className="text-blue-600">정성 {qualitative}%</span>
                <span className="text-emerald-600">정량 {quantitative}%</span>
            </div>
            <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden flex shadow-inner">
                <div
                    style={{ width: `${qualitative}%` }}
                    className="bg-blue-500 h-full transition-all duration-500 ease-out relative group"
                    title={`정성평가 ${qualitative}점`}
                >
                    <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div
                    style={{ width: `${quantitative}%` }}
                    className="bg-emerald-500 h-full transition-all duration-500 ease-out relative group"
                    title={`정량평가 ${quantitative}점`}
                >
                    <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
            </div>
        </div>
    );
});
ScoreDistributionVisualizer.displayName = 'ScoreDistributionVisualizer';

interface RatioSliderProps {
    qualitative: number;
    onChange: (qualitative: number) => void;
}

export const RatioSlider = memo(({ qualitative, onChange }: RatioSliderProps) => {
    return (
        <div className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <ChartLineUp className="w-5 h-5 text-slate-400" />
                    <h3 className="text-sm font-bold text-slate-700">평가 비율 설정</h3>
                </div>
                <div className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">합계: 100%</div>
            </div>

            <ScoreDistributionVisualizer qualitative={qualitative} quantitative={100 - qualitative} />

            <div className="relative pt-4 pb-2">
                <input
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={qualitative}
                    onChange={(e) => onChange(parseInt(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <div className="flex justify-between text-xs text-slate-400 mt-2 font-medium">
                    <span>정성 0%</span>
                    <span>50:50</span>
                    <span>정성 100%</span>
                </div>
            </div>

            <p className="text-xs text-slate-500 text-center bg-slate-50 p-3 rounded-lg">
                💡 슬라이더를 움직여 <strong>정성평가</strong>와 <strong>정량평가</strong>의 비율을 조정하세요.
            </p>
        </div>
    );
});
RatioSlider.displayName = 'RatioSlider';

// 질문 섹션 컴포넌트
interface QuestionSectionProps {
    icon: React.ReactNode;
    question: string;
    isActive: boolean;
    isCompleted: boolean;
    children: React.ReactNode;
}

export const QuestionSection = memo(({ icon, question, isActive, isCompleted, children }: QuestionSectionProps) => (
    <div
        className={`transition-all duration-500 ease-in-out ${
            isActive ? 'opacity-100 translate-y-0' : isCompleted ? 'opacity-100' : 'opacity-40 pointer-events-none'
        }`}
    >
        <div className={`flex items-start gap-3 mb-3 group ${isCompleted ? 'cursor-pointer' : ''}`}>
            <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors duration-300 ${
                    isCompleted
                        ? 'bg-green-100 text-green-600'
                        : isActive
                          ? 'bg-primary/10 text-primary'
                          : 'bg-slate-100 text-slate-400'
                }`}
            >
                {isCompleted ? <CheckCircle weight="fill" className="w-5 h-5" /> : icon}
            </div>
            <div className="flex-1">
                <p
                    className={`text-sm font-medium pt-1 transition-colors duration-300 ${
                        isActive ? 'text-slate-800' : 'text-slate-600'
                    }`}
                >
                    {question}
                </p>
            </div>
        </div>
        <SlideIn direction="up" delay={isActive ? 200 : 0} duration={0.4}>
            <div className="ml-11">{children}</div>
        </SlideIn>
    </div>
));
QuestionSection.displayName = 'QuestionSection';

// 유형 선택 버튼
interface TypeButtonProps {
    type: string;
    isSelected: boolean;
    onClick: () => void;
}

// 유형별 아이콘 매핑
const TYPE_ICONS: Record<string, React.ReactNode> = {
    성과: <ChartLineUp className="w-6 h-6" />,
    역량: <Star className="w-6 h-6" />,
    리더십: <UserCircle className="w-6 h-6" />,
    직무: <Briefcase className="w-6 h-6" />,
    프로젝트: <FlowArrow className="w-6 h-6" />,
    다면: <Users className="w-6 h-6" />,
};

export const TypeButton = memo(({ type, isSelected, onClick }: TypeButtonProps) => {
    const icon = TYPE_ICONS[type] || <Sparkle className="w-6 h-6" />;
    return (
        <button
            onClick={onClick}
            className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all duration-200 hover:scale-105 active:scale-95 ${
                isSelected
                    ? 'border-primary bg-primary/5 text-primary shadow-sm'
                    : 'border-slate-200 hover:border-primary/50 text-slate-600 hover:bg-slate-50'
            }`}
        >
            {icon}
            <span className="text-sm font-medium">{type}</span>
        </button>
    );
});
TypeButton.displayName = 'TypeButton';

// 평가 항목 미니 카드
interface ItemMiniCardProps {
    item: EvaluationItem;
    index: number;
    onRemove: () => void;
    onEdit?: () => void;
}

export const ItemMiniCard = memo(({ item, index, onRemove, onEdit }: ItemMiniCardProps) => (
    <div className="group flex items-center gap-3 p-3 bg-white rounded-lg border border-slate-200 hover:border-primary/30 hover:shadow-sm transition-all">
        <span className="w-6 h-6 bg-primary/10 text-primary rounded flex items-center justify-center text-xs font-bold shrink-0">
            {index + 1}
        </span>
        <div className={`flex-1 min-w-0 ${onEdit ? 'cursor-pointer' : ''}`} onClick={onEdit}>
            <p className="text-sm font-medium text-slate-700 truncate group-hover:text-primary transition-colors">
                {item.title}
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-500">
                <span
                    className={`px-1.5 py-0.5 rounded text-xs ${item.type === '정성' ? 'bg-blue-100 text-blue-600' : 'bg-emerald-100 text-emerald-600'}`}
                >
                    {item.type}
                </span>
                <span>가중치 {item.weight}%</span>
            </div>
        </div>
        <div className="flex items-center gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
            {onEdit && (
                <button
                    onClick={onEdit}
                    className="p-1.5 text-slate-400 hover:text-primary hover:bg-primary/5 rounded transition-all"
                    title="수정"
                >
                    <Sparkle className="w-4 h-4" />
                </button>
            )}
            <button
                onClick={(e) => {
                    e.stopPropagation();
                    onRemove();
                }}
                className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-all"
                title="삭제"
            >
                <Trash className="w-4 h-4" />
            </button>
        </div>
    </div>
));
ItemMiniCard.displayName = 'ItemMiniCard';

// 요약 패널
interface SummaryPanelProps {
    type: string;
    name: string;
    category: string;
    itemCount: number;
    scoreConfig?: {
        qualitative: number;
        quantitative: number;
    };
    itemsByType?: {
        qualitativeWeight: number;
        quantitativeWeight: number;
    };
}

export const SummaryPanel = memo(({ type, name, category, itemCount, scoreConfig, itemsByType }: SummaryPanelProps) => {
    const qualitativePercent = scoreConfig?.qualitative || 0;
    const quantitativePercent = scoreConfig?.quantitative || 0;
    const qualitativeUsed = itemsByType?.qualitativeWeight || 0;
    const quantitativeUsed = itemsByType?.quantitativeWeight || 0;

    return (
        <div className="bg-white/80 backdrop-blur-sm border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Sparkle weight="fill" className="text-primary/60" />
                요약
            </h3>
            <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center group cursor-default">
                    <span className="text-slate-500">평가 유형</span>
                    <span className="font-semibold text-slate-700 group-hover:text-primary transition-colors">
                        {type || '-'}
                    </span>
                </div>
                <div className="flex justify-between items-center group cursor-default gap-2">
                    <span className="text-slate-500 shrink-0">템플릿 이름</span>
                    <span
                        className="font-semibold text-slate-700 truncate text-right group-hover:text-primary transition-colors"
                        title={name || '-'}
                    >
                        {name || '-'}
                    </span>
                </div>
                <div className="flex justify-between items-center group cursor-default">
                    <span className="text-slate-500">카테고리</span>
                    <span className="font-semibold text-slate-700 group-hover:text-primary transition-colors">
                        {category || '-'}
                    </span>
                </div>
                <div className="h-px bg-slate-100 my-2" />
                <div className="flex justify-between items-center">
                    <span className="text-slate-500">평가 항목</span>
                    <span className="font-bold text-primary">{itemCount > 0 ? `${itemCount}개` : '-'}</span>
                </div>
            </div>

            {/* 점수 배분 시각화 섹션 */}
            {scoreConfig && (
                <div className="pt-3 border-t border-slate-100 space-y-3">
                    <p className="text-xs font-semibold text-slate-500">점수 배분</p>

                    {/* 정성평가 */}
                    <div className="space-y-1">
                        <div className="flex justify-between items-center text-xs">
                            <span className="text-blue-600 font-medium">정성 {qualitativePercent}점</span>
                            <span
                                className={`font-medium ${qualitativeUsed > qualitativePercent ? 'text-red-500' : 'text-blue-500'}`}
                            >
                                {qualitativeUsed}% 사용
                            </span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                                className={`h-full transition-all duration-300 ${qualitativeUsed > qualitativePercent ? 'bg-red-400' : 'bg-blue-400'}`}
                                style={{
                                    width: `${Math.min(100, (qualitativeUsed / qualitativePercent) * 100 || 0)}%`,
                                }}
                            />
                        </div>
                    </div>

                    {/* 정량평가 */}
                    <div className="space-y-1">
                        <div className="flex justify-between items-center text-xs">
                            <span className="text-emerald-600 font-medium">정량 {quantitativePercent}점</span>
                            <span
                                className={`font-medium ${quantitativeUsed > quantitativePercent ? 'text-red-500' : 'text-emerald-500'}`}
                            >
                                {quantitativeUsed}% 사용
                            </span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                                className={`h-full transition-all duration-300 ${quantitativeUsed > quantitativePercent ? 'bg-red-400' : 'bg-emerald-400'}`}
                                style={{
                                    width: `${Math.min(100, (quantitativeUsed / quantitativePercent) * 100 || 0)}%`,
                                }}
                            />
                        </div>
                    </div>

                    {/* 총 사용량 */}
                    <div className="pt-2 border-t border-dashed border-slate-200">
                        <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-500">총 가중치</span>
                            <span
                                className={`font-bold ${qualitativeUsed + quantitativeUsed > 100 ? 'text-red-500' : qualitativeUsed + quantitativeUsed === 100 ? 'text-green-600' : 'text-slate-700'}`}
                            >
                                {qualitativeUsed + quantitativeUsed}%
                            </span>
                        </div>
                    </div>
                </div>
            )}

            {/* 완료 상태 표시 */}
            {itemCount > 0 && scoreConfig && qualitativeUsed + quantitativeUsed === 100 && (
                <div className="pt-3 border-t border-slate-100">
                    <div className="flex items-center gap-2 text-xs text-green-600 bg-green-50 px-3 py-2 rounded-lg">
                        <CheckCircle weight="fill" className="w-4 h-4" />
                        <span className="font-medium">모든 가중치가 배분되었습니다</span>
                    </div>
                </div>
            )}
        </div>
    );
});
SummaryPanel.displayName = 'SummaryPanel';

export interface GradeThreshold {
    grade: string;
    minPercent: number;
}

export const DEFAULT_GRADE_THRESHOLDS: GradeThreshold[] = [
    { grade: 'S', minPercent: 120 },
    { grade: 'A', minPercent: 100 },
    { grade: 'B', minPercent: 80 },
    { grade: 'C', minPercent: 60 },
    { grade: 'D', minPercent: 0 },
];

export interface ItemFormData {
    title: string;
    type: '정량' | '정성';
    weight: number;
    description: string;
    scoringType: keyof typeof SCORING_PRESETS;
    gradeThresholds?: GradeThreshold[];
    kpiMode?: 'manual' | 'targetActual';
    kpiTargetLabel?: string;
    kpiActualLabel?: string;
}

interface ItemFormProps {
    initialData?: Partial<ItemFormData>;
    onSubmit: (data: ItemFormData) => void;
    onCancel: () => void;
    remainingWeight: number;
    submitLabel?: string;
}

export const ItemForm = memo(
    ({ initialData, onSubmit, onCancel, remainingWeight, submitLabel = '항목 추가' }: ItemFormProps) => {
        const [formData, setFormData] = useState<ItemFormData>({
            title: initialData?.title || '',
            type: initialData?.type || '정성',
            weight: initialData?.weight ?? Math.min(20, remainingWeight),
            description: initialData?.description || '',
            scoringType: initialData?.scoringType || '5grade',
            gradeThresholds: initialData?.gradeThresholds || [...DEFAULT_GRADE_THRESHOLDS],
            kpiMode: initialData?.kpiMode || 'manual',
            kpiTargetLabel: initialData?.kpiTargetLabel || '목표',
            kpiActualLabel: initialData?.kpiActualLabel || '실적',
        });
        const [showThresholds, setShowThresholds] = useState(false);

        // 가중치 최대값 계산 (수정 모드일 경우 자신의 현재 가중치만큼 더 쓸 수 있음 - 이건 상위에서 remainingWeight를 잘 넘겨줘야 함)
        // 여기서 remainingWeight는 "현재 사용 가능한 + (수정시 기존 가중치)" 여야 함.
        // 하지만 prop으로 넘어오는 remainingWeight를 그대로 쓴다고 가정. 수정 로직은 상위에서 처리.

        return (
            <SlideIn direction="up" duration={0.3}>
                <div className="p-5 bg-white rounded-xl border-2 border-primary/20 shadow-lg space-y-5 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-primary/20">
                        <div className="w-1/3 h-full bg-primary" />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">
                            항목 제목
                        </label>
                        <input
                            type="text"
                            value={formData.title}
                            onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                            placeholder="예: 업무 성과 달성도"
                            aria-label="항목 제목"
                            autoFocus
                            className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-slate-300"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">
                                평가 유형
                            </label>
                            <div className="relative">
                                <select
                                    value={formData.type}
                                    onChange={(e) =>
                                        setFormData((prev) => ({ ...prev, type: e.target.value as '정량' | '정성' }))
                                    }
                                    aria-label="평가 유형"
                                    className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm appearance-none bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                                >
                                    <option value="정성">정성 평가</option>
                                    <option value="정량">정량 평가</option>
                                </select>
                                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                    <span className="text-xs">▼</span>
                                </div>
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">
                                중요도
                            </label>
                            <div className="flex gap-1">
                                {[
                                    { value: 40, label: '🔴 핵심', color: 'bg-red-50 border-red-300 text-red-700' },
                                    {
                                        value: 25,
                                        label: '🟡 중요',
                                        color: 'bg-amber-50 border-amber-300 text-amber-700',
                                    },
                                    {
                                        value: 15,
                                        label: '🟢 보조',
                                        color: 'bg-green-50 border-green-300 text-green-700',
                                    },
                                ].map((level) => (
                                    <button
                                        key={level.value}
                                        type="button"
                                        onClick={() =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                weight: Math.min(remainingWeight, level.value),
                                            }))
                                        }
                                        className={`flex-1 py-2 px-2 rounded-lg text-xs font-medium border transition-all ${
                                            formData.weight >= level.value - 5 && formData.weight <= level.value + 5
                                                ? level.color + ' ring-2 ring-offset-1'
                                                : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                                        }`}
                                    >
                                        {level.label}
                                    </button>
                                ))}
                            </div>
                            <p className="text-xs text-slate-400 mt-1 text-right">
                                가중치: {formData.weight}% (잔여: {remainingWeight}%)
                            </p>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">
                            평가 방식
                            <span className="text-slate-400 font-normal ml-1">
                                (권장: {formData.type === '정량' ? '달성률' : 'S~D 등급'})
                            </span>
                        </label>
                        <div className="flex flex-wrap gap-2">
                            {[
                                { key: '5grade' as const, label: 'S~D 등급', desc: '정성평가 권장' },
                                { key: '5point' as const, label: '5점 척도', desc: '설문형' },
                                { key: '100point' as const, label: '달성률 %', desc: '정량평가 권장' },
                            ].map(({ key, label, desc }) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => setFormData((prev) => ({ ...prev, scoringType: key }))}
                                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-all border flex flex-col items-start ${
                                        formData.scoringType === key
                                            ? 'bg-primary/10 border-primary text-primary'
                                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
                                    }`}
                                >
                                    <span>{label}</span>
                                    <span className="text-[10px] text-slate-400">{desc}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* KPI Mode Selection (Quantitative Only) */}
                    {formData.type === '정량' && (
                        <div className="space-y-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">
                                입력 방식
                            </label>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setFormData((prev) => ({ ...prev, kpiMode: 'manual' }))}
                                    className={`flex-1 py-2 px-3 text-xs font-medium rounded-lg border transition-all ${
                                        formData.kpiMode === 'manual'
                                            ? 'bg-white border-primary text-primary shadow-sm ring-1 ring-primary'
                                            : 'bg-slate-100 border-transparent text-slate-500 hover:bg-white hover:border-slate-300'
                                    }`}
                                >
                                    ✍️ 수기 점수 입력
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setFormData((prev) => ({ ...prev, kpiMode: 'targetActual' }))}
                                    className={`flex-1 py-2 px-3 text-xs font-medium rounded-lg border transition-all ${
                                        formData.kpiMode === 'targetActual'
                                            ? 'bg-white border-primary text-primary shadow-sm ring-1 ring-primary'
                                            : 'bg-slate-100 border-transparent text-slate-500 hover:bg-white hover:border-slate-300'
                                    }`}
                                >
                                    🎯 목표/실적 입력 (자동계산)
                                </button>
                            </div>

                            {formData.kpiMode === 'targetActual' && (
                                <div className="grid grid-cols-2 gap-3 pt-2 animate-fadeIn">
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 mb-1">
                                            목표 라벨
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.kpiTargetLabel}
                                            onChange={(e) =>
                                                setFormData((prev) => ({ ...prev, kpiTargetLabel: e.target.value }))
                                            }
                                            className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded focus:border-primary focus:outline-none"
                                            placeholder="예: 목표 매출"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 mb-1">
                                            실적 라벨
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.kpiActualLabel}
                                            onChange={(e) =>
                                                setFormData((prev) => ({ ...prev, kpiActualLabel: e.target.value }))
                                            }
                                            className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded focus:border-primary focus:outline-none"
                                            placeholder="예: 달성 매출"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* 등급 기준 설정 (정량평가 + 달성률 선택 시 표시) */}
                    {formData.type === '정량' && (
                        <div className="bg-slate-50 rounded-lg p-3 space-y-2">
                            <button
                                type="button"
                                onClick={() => setShowThresholds(!showThresholds)}
                                className="flex items-center justify-between w-full text-xs font-medium text-slate-600"
                            >
                                <span>📊 등급 기준 설정</span>
                                <span className="text-slate-400">{showThresholds ? '▲ 접기' : '▼ 펼치기'}</span>
                            </button>
                            {showThresholds && (
                                <div className="space-y-2 pt-2 border-t border-slate-200">
                                    {formData.gradeThresholds?.map((threshold, index) => (
                                        <div key={threshold.grade} className="flex items-center gap-2">
                                            <span className="w-8 text-center font-bold text-sm text-slate-700">
                                                {threshold.grade}
                                            </span>
                                            <input
                                                type="number"
                                                value={threshold.minPercent}
                                                onChange={(e) => {
                                                    const newThresholds = [...(formData.gradeThresholds || [])];
                                                    newThresholds[index] = {
                                                        ...threshold,
                                                        minPercent: parseInt(e.target.value) || 0,
                                                    };
                                                    setFormData((prev) => ({
                                                        ...prev,
                                                        gradeThresholds: newThresholds,
                                                    }));
                                                }}
                                                aria-label={`${threshold.grade}등급 최소 달성률`}
                                                className="w-16 px-2 py-1 text-sm border border-slate-200 rounded text-center"
                                            />
                                            <span className="text-xs text-slate-500">% 이상</span>
                                        </div>
                                    ))}
                                    <p className="text-[10px] text-slate-400 pt-1">
                                        예: S등급 = 120% 이상 달성 시 부여
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wide">
                            설명 (선택)
                        </label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                            placeholder="항목에 대한 상세 설명이나 평가 기준을 입력하세요"
                            aria-label="설명"
                            rows={2}
                            className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none transition-all placeholder:text-slate-300"
                        />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <button
                            onClick={onCancel}
                            className="px-4 py-2 text-sm font-medium text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                        >
                            취소
                        </button>
                        <button
                            onClick={() => onSubmit(formData)}
                            disabled={!formData.title.trim()}
                            className="px-5 py-2 bg-primary text-white text-sm font-bold rounded-lg hover:bg-primary/90 hover:shadow-md disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none disabled:cursor-not-allowed transition-all transform active:scale-95"
                        >
                            {submitLabel}
                        </button>
                    </div>
                </div>
            </SlideIn>
        );
    }
);
ItemForm.displayName = 'ItemForm';

interface ItemAddFormProps {
    onAdd: (item: EvaluationItem) => void;
    remainingWeight: number;
}

export const ItemAddForm = memo(({ onAdd, remainingWeight }: ItemAddFormProps) => {
    const [isExpanded, setIsExpanded] = useState(false);

    const handleAdd = useCallback(
        (formData: ItemFormData) => {
            const preset = SCORING_PRESETS[formData.scoringType];
            const newItem: EvaluationItem = {
                id: Date.now(),
                title: formData.title,
                type: formData.type,
                weight: formData.weight,
                details: {
                    description: formData.description,
                    kpiMode: formData.type === '정량' ? formData.kpiMode : undefined,
                    kpiTargetLabel:
                        formData.type === '정량' && formData.kpiMode === 'targetActual'
                            ? formData.kpiTargetLabel
                            : undefined,
                    kpiActualLabel:
                        formData.type === '정량' && formData.kpiMode === 'targetActual'
                            ? formData.kpiActualLabel
                            : undefined,
                },
                scoringType: formData.scoringType,
                scoring: preset.scoring,
            };

            onAdd(newItem);
            setIsExpanded(false);
        },
        [onAdd]
    );

    if (!isExpanded) {
        return (
            <button
                onClick={() => setIsExpanded(true)}
                className="group w-full flex items-center justify-center gap-2 p-4 border-2 border-dashed border-slate-300 rounded-xl text-slate-500 hover:border-primary hover:text-primary hover:bg-primary/5 transition-all duration-300"
            >
                <div className="bg-slate-100 p-1.5 rounded-full group-hover:bg-primary/10 transition-colors">
                    <Plus className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium">새 항목 추가하기</span>
            </button>
        );
    }

    return <ItemForm onSubmit={handleAdd} onCancel={() => setIsExpanded(false)} remainingWeight={remainingWeight} />;
});
ItemAddForm.displayName = 'ItemAddForm';
