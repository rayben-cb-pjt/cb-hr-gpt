import { Button } from '@/components/ui/button';
import { CaretRight, Check } from '@phosphor-icons/react';
import React, { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { ProgressBar } from '../../components/feedback/Progress';
import { Evaluation, EvaluationItem as EvaluationItemType, EvaluationTemplate } from '../../constants';
import { calculateKpiScore } from './utils/kpiScoring';

export interface EvaluationExecutionResult {
    evaluationId: string | number;
    answers: ItemScoreState[];
    totalScore: number;
    completedAt: string;
}

interface EvaluationExecutionProps {
    evaluation: Evaluation;
    template: EvaluationTemplate;
    onSave: (executionResult: EvaluationExecutionResult) => void;
    onCancel: () => void;
    targetOverrides?: Record<number, number>;
}

interface ItemScoreState {
    itemId: number;
    score: number;
    grade?: string | undefined;
    comment: string;
    kpi?: { target: number; actual: number; ratio: number; autoScore: number };
}

interface EvaluationHeaderProps {
    evaluation: Evaluation;
    totalScore: number;
    answers: Record<number, ItemScoreState>;
    template: EvaluationTemplate;
    estimatedMinutes: number;
    remainingMinutes: number;
    autosaveMessage: string;
}

const EvaluationHeader = memo(
    ({
        evaluation,
        totalScore,
        answers,
        template,
        estimatedMinutes,
        remainingMinutes,
        autosaveMessage,
    }: EvaluationHeaderProps) => {
    const completedCount = Object.values(answers).filter((a) => a.score > 0).length;
    const totalItems = template.items?.length || 0;
    const progressPercent = totalItems > 0 ? Math.min(100, (completedCount / totalItems) * 100) : 0;
    const scaleLabel = evaluation.ratingScale || '100점';
    return (
        <div className="bg-white/50 backdrop-blur-xl border border-white/60 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all duration-300 group">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <div className="flex items-center gap-2 mb-3">
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary uppercase tracking-wide">
                            {evaluation.type}
                        </span>
                        <span className="text-slate-500 text-sm font-medium">{evaluation.period}</span>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{evaluation.name}</h1>
                    <p className="text-slate-600 mt-1 flex items-center gap-2 text-sm">
                        <span className="font-semibold text-slate-900 border-b-2 border-primary/20 pb-0.5">
                            {evaluation.subject}
                        </span>
                        <span>님에 대한 평가를 진행 중입니다.</span>
                    </p>
                </div>
                <div className="text-right bg-slate-50 px-5 py-3 rounded-xl border border-slate-100">
                    <div className="text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wider">현재 총점</div>
                    <div className="text-3xl font-bold text-primary tabular-nums tracking-tight">
                        {totalScore}
                        <span className="text-lg text-slate-400 font-medium ml-1">점</span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1">척도 {scaleLabel}</div>
                </div>
            </div>
            <div className="space-y-2">
                <div className="flex justify-between text-xs font-medium text-slate-500">
                    <span>진행률</span>
                    <span>
                        {Math.round(progressPercent)}% ({completedCount}/{totalItems})
                    </span>
                </div>
                <ProgressBar progress={progressPercent} size="md" color="primary" showPercentage={false} />
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 mt-2">
                    <span>
                        예상 소요 {estimatedMinutes}분 · 남은 시간 약 {remainingMinutes}분
                    </span>
                    <span>{autosaveMessage}</span>
                </div>
            </div>
        </div>
    );
}
);
EvaluationHeader.displayName = 'EvaluationHeader';

interface ScoringOptionsProps {
    item: EvaluationItemType;
    answer: ItemScoreState;
    onScoreChange: (itemId: number, score: number, grade?: string) => void;
}

const ScoringOptions = memo(({ item, answer, onScoreChange }: ScoringOptionsProps) => (
    <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 p-1 bg-slate-50 rounded-xl border border-slate-200">
        {item.scoring.map((option) => {
            const isSelected = answer.grade === option.grade;
            return (
                <button
                    key={option.grade}
                    type="button"
                    onClick={() => onScoreChange(item.id, option.score ?? 0, option.grade)}
                    className={`
                        relative p-3 rounded-lg text-left transition-all duration-200 group
                        ${
                            isSelected
                                ? 'bg-white shadow-sm ring-1 ring-slate-200 scale-[1.02] z-10'
                                : 'hover:bg-white/60 hover:shadow-sm text-slate-500 hover:text-slate-900'
                        }
                    `}
                >
                    <div className="flex justify-between items-center mb-1">
                        <span
                            className={`font-bold transition-colors ${isSelected ? 'text-primary' : 'text-slate-700 group-hover:text-slate-900'}`}
                        >
                            {option.grade}
                        </span>
                        <span className={`text-xs font-medium ${isSelected ? 'text-primary/70' : 'text-slate-400'}`}>
                            {option.score}점
                        </span>
                    </div>
                    {option.description && (
                        <p
                            className={`text-[11px] leading-snug line-clamp-2 transition-colors ${
                                isSelected ? 'text-slate-600' : 'text-slate-400 group-hover:text-slate-500'
                            }`}
                        >
                            {option.description}
                        </p>
                    )}
                </button>
            );
        })}
    </div>
));
ScoringOptions.displayName = 'ScoringOptions';

interface ScoringSliderProps {
    answer: ItemScoreState;
    itemId: number;
    onScoreChange: (itemId: number, score: number) => void;
}

const ScoringSlider = memo(({ answer, itemId, onScoreChange }: ScoringSliderProps) => (
    <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 flex items-center gap-6">
        <div className="flex-1">
            <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={answer.score}
                onChange={(e) => onScoreChange(itemId, parseInt(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary hover:accent-primary/80 transition-all focus:outline-none focus:ring-2 focus:ring-primary/20"
                aria-label={`점수 선택: ${answer.score}점`}
            />
            <div className="flex justify-between mt-2 text-xs text-slate-400 font-medium px-1">
                <span>0점</span>
                <span>50점</span>
                <span>100점</span>
            </div>
        </div>
        <div className="w-24 text-center bg-white py-3 rounded-lg border border-slate-200 shadow-sm">
            <span className="text-3xl font-bold text-primary tracking-tight">{answer.score}</span>
            <span className="text-xs text-slate-500 font-medium ml-1 block mt-0.5">점수</span>
        </div>
    </div>
));
ScoringSlider.displayName = 'ScoringSlider';

interface KpiInputsProps {
    item: EvaluationItemType;
    answer: ItemScoreState;
    onKpiChange: (itemId: number, target: number, actual: number) => void;
}

const KpiInputs = memo(({ item, answer, onKpiChange }: KpiInputsProps) => {
    const targetLabel = item.details?.kpiTargetLabel || '목표';
    const actualLabel = item.details?.kpiActualLabel || '실적';
    const [localTarget, setLocalTarget] = useState<string>(answer.kpi?.target?.toString() || '');
    const [localActual, setLocalActual] = useState<string>(answer.kpi?.actual?.toString() || '');

    const handleBlur = () => {
        const t = parseFloat(localTarget) || 0;
        const a = parseFloat(localActual) || 0;
        if (t !== answer.kpi?.target || a !== answer.kpi?.actual) {
            onKpiChange(item.id, t, a);
        }
    };

    return (
        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 space-y-4">
            <div className="flex gap-4">
                <div className="flex-1">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{targetLabel}</label>
                    <input
                        type="number"
                        value={localTarget}
                        onChange={(e) => setLocalTarget(e.target.value)}
                        onBlur={handleBlur}
                        className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-medium"
                        placeholder="0"
                    />
                </div>
                <div className="flex-1">
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{actualLabel}</label>
                    <input
                        type="number"
                        value={localActual}
                        onChange={(e) => setLocalActual(e.target.value)}
                        onBlur={handleBlur}
                        className="w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary font-medium"
                        placeholder="0"
                    />
                </div>
            </div>

            {answer.kpi && answer.kpi.target > 0 && (
                <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                    <div className="text-sm font-medium text-slate-600">
                        달성률: <span className="text-slate-900 font-bold">{answer.kpi.ratio.toFixed(1)}%</span>
                    </div>
                    <div className="text-sm font-medium text-slate-600">
                        자동등급: <span className="text-primary font-bold">{answer.grade}</span> ({answer.score}점)
                    </div>
                </div>
            )}
            {answer.kpi && answer.kpi.target <= 0 && localTarget !== '' && localTarget !== '0' && (
                <div className="text-xs text-amber-600 font-medium">⚠️ 목표가 0보다 커야 자동 계산됩니다.</div>
            )}
        </div>
    );
});
KpiInputs.displayName = 'KpiInputs';

interface EvaluationItemProps {
    item: EvaluationItemType;
    index: number;
    answer: ItemScoreState;
    template: EvaluationTemplate;
    onScoreChange: (itemId: number, score: number, grade?: string) => void;
    onCommentChange: (itemId: number, comment: string) => void;
    onKpiChange: (itemId: number, target: number, actual: number) => void;
}

const EvaluationItem = memo(
    ({ item, index, answer, template, onScoreChange, onCommentChange, onKpiChange }: EvaluationItemProps) => {
        const commentInputId = `comment-${item.id}`;
        const isCompleted = answer.score > 0;

        return (
            <div
                className={`
                bg-white p-6 rounded-2xl shadow-sm border transition-all duration-300
                ${isCompleted ? 'border-primary/20 shadow-primary/5' : 'border-slate-200 hover:border-slate-300 hover:shadow-md'}
            `}
            >
                <div className="flex justify-between items-start mb-6">
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-3">
                            <span
                                className={`
                                flex items-center justify-center w-7 h-7 rounded-lg text-xs font-bold transition-colors
                                ${isCompleted ? 'bg-primary text-white shadow-sm' : 'bg-slate-100 text-slate-600'}
                            `}
                            >
                                Q{index + 1}
                            </span>
                            <span className="text-xs px-2.5 py-1 bg-slate-100 text-slate-600 rounded-md font-medium border border-slate-200">
                                {template.category}
                                <CaretRight className="inline w-3 h-3 mx-1 text-slate-400" weight="bold" />
                                {item.type}
                            </span>
                            {item.weight > 0 && (
                                <span className="text-xs px-2.5 py-1 bg-amber-50 text-amber-700 rounded-md font-bold border border-amber-100">
                                    가중치 {item.weight}%
                                </span>
                            )}
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mb-2">{item.title}</h3>
                        {item.details?.description && (
                            <p className="text-sm text-slate-600 leading-relaxed bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                                {item.details.description}
                            </p>
                        )}
                    </div>
                </div>

                <div className="space-y-6">
                    <div>
                        <p className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                            평가 점수
                            {isCompleted && <Check className="w-4 h-4 text-primary" weight="bold" />}
                        </p>
                        {item.details?.kpiMode === 'targetActual' ? (
                            <>
                                <KpiInputs item={item} answer={answer} onKpiChange={onKpiChange} />
                                {((answer.kpi?.target !== undefined && answer.kpi.target <= 0) ||
                                    answer.kpi?.target === undefined) && (
                                    <div className="mt-4 animate-in fade-in slide-in-from-top-2 border-t border-slate-100 pt-4">
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-100">
                                                수기 입력 모드
                                            </span>
                                            <span className="text-xs text-slate-400">
                                                목표가 설정되지 않아 수기로 점수를 입력합니다.
                                            </span>
                                        </div>
                                        {item.scoring?.length > 0 ? (
                                            <ScoringOptions item={item} answer={answer} onScoreChange={onScoreChange} />
                                        ) : (
                                            <ScoringSlider
                                                answer={answer}
                                                itemId={item.id}
                                                onScoreChange={onScoreChange}
                                            />
                                        )}
                                    </div>
                                )}
                            </>
                        ) : item.scoring?.length > 0 ? (
                            <ScoringOptions item={item} answer={answer} onScoreChange={onScoreChange} />
                        ) : (
                            <ScoringSlider answer={answer} itemId={item.id} onScoreChange={onScoreChange} />
                        )}
                    </div>

                    <div>
                        <label htmlFor={commentInputId} className="block text-sm font-semibold text-slate-900 mb-2">
                            코멘트/피드백
                            <span className="text-xs text-slate-400 font-normal ml-2">
                                (선택사항 - 평가에 대한 구체적인 근거를 남겨주세요)
                            </span>
                        </label>
                        <textarea
                            id={commentInputId}
                            value={answer.comment}
                            onChange={(e) => onCommentChange(item.id, e.target.value)}
                            placeholder="내용을 입력해주세요."
                            rows={3}
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl shadow-sm focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary text-sm transition-all resize-none placeholder:text-slate-400"
                        />
                    </div>
                </div>
            </div>
        );
    }
);
EvaluationItem.displayName = 'EvaluationItem';

const EvaluationExecution: React.FC<EvaluationExecutionProps> = ({
    evaluation,
    template,
    onSave,
    onCancel,
    targetOverrides,
}) => {
    const [answers, setAnswers] = useState<Record<number, ItemScoreState>>({});
    const [totalScore, setTotalScore] = useState(0);
    const [isReviewMode, setIsReviewMode] = useState(false);
    const [autosaveMessage, setAutosaveMessage] = useState('임시저장 대기 중');

    useEffect(() => {
        if (!template.items) return;
        const draftKey = `evaluation-draft:${evaluation.id}`;
        const initialAnswers: Record<number, ItemScoreState> = {};

        template.items.forEach((item) => {
            const kpiScore =
                item.details?.kpiMode === 'targetActual' && targetOverrides?.[item.id] !== undefined
                    ? {
                          target: targetOverrides[item.id],
                          actual: 0,
                          ratio: 0,
                          autoScore: 0,
                      }
                    : undefined;

            initialAnswers[item.id] = {
                itemId: item.id,
                score: 0,
                grade: undefined,
                comment: '',
                ...(kpiScore ? { kpi: kpiScore } : {}),
            };
        });

        try {
            const saved = localStorage.getItem(draftKey);
            if (saved) {
                const parsed = JSON.parse(saved) as {
                    answers?: Record<number, ItemScoreState>;
                    updatedAt?: string;
                };
                if (parsed.answers && typeof parsed.answers === 'object') {
                    Object.entries(parsed.answers).forEach(([itemId, savedAnswer]) => {
                        const numericItemId = Number(itemId);
                        if (initialAnswers[numericItemId]) {
                            initialAnswers[numericItemId] = {
                                ...initialAnswers[numericItemId],
                                ...savedAnswer,
                                itemId: numericItemId,
                            };
                        }
                    });
                    setAutosaveMessage('임시저장본을 불러왔습니다.');
                }
            }
        } catch (error) {
            console.warn('Failed to load evaluation draft', error);
        }

        setAnswers(initialAnswers);
        setIsReviewMode(false);
    }, [evaluation.id, template.items, targetOverrides]);

    useEffect(() => {
        if (!template.items?.length) return;
        const scoringRule = evaluation.scoringRule || '가중합';
        const hasWeights = template.items.some((item) => item.weight > 0);
        const useWeighted = scoringRule === '가중합' && hasWeights;
        const useSum = scoringRule === '총점합산';

        let calculatedTotal = 0;
        let totalWeight = 0;
        let answeredCount = 0;

        template.items.forEach((item) => {
            const answer = answers[item.id];
            if (answer?.score > 0) {
                if (useWeighted) {
                    calculatedTotal += answer.score * item.weight;
                    totalWeight += item.weight;
                } else {
                    calculatedTotal += answer.score;
                    if (!useSum) {
                        answeredCount += 1;
                    }
                }
            }
        });

        const totalScore = useWeighted
            ? totalWeight > 0
                ? calculatedTotal / totalWeight
                : 0
            : useSum
              ? calculatedTotal
              : answeredCount > 0
                ? calculatedTotal / answeredCount
                : 0;

        setTotalScore(Math.round(totalScore * 10) / 10);
    }, [answers, template.items, evaluation.scoringRule]);

    useEffect(() => {
        const draftKey = `evaluation-draft:${evaluation.id}`;
        const timer = window.setTimeout(() => {
            try {
                localStorage.setItem(
                    draftKey,
                    JSON.stringify({
                        answers,
                        updatedAt: new Date().toISOString(),
                    })
                );
                setAutosaveMessage(`임시저장됨 (${new Date().toLocaleTimeString('ko-KR')})`);
            } catch (error) {
                console.warn('Failed to persist evaluation draft', error);
                setAutosaveMessage('임시저장 실패');
            }
        }, 250);

        return () => window.clearTimeout(timer);
    }, [answers, evaluation.id]);

    const handleScoreChange = useCallback(
        (itemId: number, score: number, grade?: string) =>
            setAnswers((prev) => ({ ...prev, [itemId]: { ...prev[itemId], itemId, score, grade } })),
        []
    );
    const handleCommentChange = useCallback(
        (itemId: number, comment: string) =>
            setAnswers((prev) => ({ ...prev, [itemId]: { ...prev[itemId], comment } })),
        []
    );

    const handleKpiChange = useCallback(
        (itemId: number, target: number, actual: number) => {
            const item = template.items?.find((i) => i.id === itemId);
            if (!item) return;

            const scoringMap = Array.isArray(item.scoring) ? item.scoring : undefined;
            const kpiResult = calculateKpiScore(target, actual, scoringMap, item.scoringType);

            setAnswers((prev) => ({
                ...prev,
                [itemId]: {
                    ...prev[itemId],
                    score: kpiResult.score,
                    grade: kpiResult.grade,
                    kpi: {
                        target,
                        actual,
                        ratio: kpiResult.ratio,
                        autoScore: kpiResult.autoScore,
                    },
                },
            }));
        },
        [template.items]
    );

    const handleSaveEvaluation = useCallback(
        () => {
            localStorage.removeItem(`evaluation-draft:${evaluation.id}`);
            onSave({
                evaluationId: evaluation.id,
                answers: Object.values(answers),
                totalScore,
                completedAt: new Date().toISOString(),
            });
        },
        [evaluation.id, answers, totalScore, onSave]
    );

    const totalItems = template.items?.length || 0;
    const completedCount = useMemo(
        () => Object.values(answers).filter((answer) => answer.score > 0).length,
        [answers]
    );
    const unansweredItems = useMemo(
        () => template.items?.filter((item) => (answers[item.id]?.score ?? 0) === 0) || [],
        [answers, template.items]
    );
    const lowScoreItems = useMemo(
        () => template.items?.filter((item) => (answers[item.id]?.score ?? 0) > 0 && (answers[item.id]?.score ?? 0) <= 60) || [],
        [answers, template.items]
    );
    const emptyCommentItems = useMemo(
        () =>
            template.items?.filter((item) => {
                const score = answers[item.id]?.score ?? 0;
                if (score === 0) return false;
                return !(answers[item.id]?.comment || '').trim();
            }) || [],
        [answers, template.items]
    );
    const estimatedMinutes = useMemo(() => Math.max(3, Math.ceil(totalItems * 1.5)), [totalItems]);
    const remainingMinutes = useMemo(() => {
        if (totalItems === 0) return estimatedMinutes;
        const progress = completedCount / totalItems;
        return Math.max(0, Math.ceil((1 - progress) * estimatedMinutes));
    }, [completedCount, estimatedMinutes, totalItems]);
    const canFinalize = unansweredItems.length === 0;

    return (
        <div className="max-w-4xl mx-auto space-y-4 pb-20">
            <EvaluationHeader
                evaluation={evaluation}
                totalScore={totalScore}
                answers={answers}
                template={template}
                estimatedMinutes={estimatedMinutes}
                remainingMinutes={remainingMinutes}
                autosaveMessage={autosaveMessage}
            />

            <div className="flex items-center gap-4 my-8">
                <div className="h-px bg-slate-200 flex-1"></div>
                <span className="text-sm font-medium text-slate-400 px-2 uppercase tracking-widest">
                    Evaluation Form
                </span>
                <div className="h-px bg-slate-200 flex-1"></div>
            </div>

            <div className="space-y-6">
                {template.items?.map((item, index) => (
                    <EvaluationItem
                        key={item.id}
                        item={item}
                        index={index}
                        answer={answers[item.id] || { itemId: item.id, score: 0, comment: '', grade: undefined }}
                        template={template}
                        onScoreChange={handleScoreChange}
                        onCommentChange={handleCommentChange}
                        onKpiChange={handleKpiChange}
                    />
                ))}
            </div>

            {isReviewMode && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                    <h3 className="text-base font-bold text-slate-900 mb-3">제출 전 최종 검토</h3>
                    <ul className="space-y-2 text-sm text-slate-700">
                        <li className={unansweredItems.length > 0 ? 'text-rose-600 font-medium' : ''}>
                            미응답 항목: {unansweredItems.length}개
                        </li>
                        <li>저점수 항목(60점 이하): {lowScoreItems.length}개</li>
                        <li>코멘트 미입력 항목: {emptyCommentItems.length}개</li>
                    </ul>
                    {unansweredItems.length > 0 && (
                        <p className="mt-3 text-xs text-rose-600">미응답 항목을 모두 입력해야 제출할 수 있습니다.</p>
                    )}
                    <button
                        type="button"
                        onClick={() => setIsReviewMode(false)}
                        className="mt-4 text-xs font-medium text-slate-500 hover:text-slate-700 underline underline-offset-2"
                    >
                        수정하러 돌아가기
                    </button>
                </div>
            )}

            <div className="sticky bottom-6 z-20 flex justify-end gap-3 p-4 bg-white/90 backdrop-blur-lg border border-white/20 shadow-xl rounded-2xl ring-1 ring-slate-200 mt-10 max-w-4xl mx-auto">
                <Button variant="secondary" onClick={onCancel}>
                    취소 (목록으로)
                </Button>
                <Button
                    variant="default"
                    onClick={isReviewMode ? handleSaveEvaluation : () => setIsReviewMode(true)}
                    disabled={isReviewMode && !canFinalize}
                    className="shadow-lg"
                >
                    <Check className="w-4 h-4 mr-2" weight="bold" />
                    {isReviewMode ? '최종 제출' : '최종 검토'}
                </Button>
            </div>
        </div>
    );
};

export default EvaluationExecution;
