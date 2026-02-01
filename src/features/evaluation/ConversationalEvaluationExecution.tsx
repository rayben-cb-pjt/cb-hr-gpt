import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Evaluation, EvaluationItem as EvaluationItemType, EvaluationTemplate } from '../../constants';
import { ActionFooter, ItemScoreState, MainEvaluationContent } from './ConversationalEvaluationComponents';

export interface EvaluationExecutionResult {
    evaluationId: string | number;
    answers: ItemScoreState[];
    totalScore: number;
    completedAt: string;
}

interface ConversationalEvaluationExecutionProps {
    evaluation: Evaluation;
    template: EvaluationTemplate;
    onSave: (executionResult: EvaluationExecutionResult) => void;
    onCancel: () => void;
}

// ====== Helper function for total score calculation ======

function calculateTotalScore(
    items: EvaluationItemType[],
    answers: Record<number, ItemScoreState>,
    scoringRule: string
): number {
    if (!items.length) return 0;
    const hasWeights = items.some((item) => item.weight > 0);
    const useWeighted = scoringRule === '가중합' && hasWeights;
    const useSum = scoringRule === '총점합산';

    let calculatedTotal = 0;
    let totalWeight = 0;
    let answeredCount = 0;

    items.forEach((item) => {
        const answer = answers[item.id];
        if (answer?.score > 0) {
            if (useWeighted) {
                calculatedTotal += answer.score * item.weight;
                totalWeight += item.weight;
            } else {
                calculatedTotal += answer.score;
                if (!useSum) answeredCount += 1;
            }
        }
    });

    const total = useWeighted
        ? totalWeight > 0
            ? calculatedTotal / totalWeight
            : 0
        : useSum
          ? calculatedTotal
          : answeredCount > 0
            ? calculatedTotal / answeredCount
            : 0;

    return Math.round(total * 10) / 10;
}

// ====== Main Component ======

const ConversationalEvaluationExecution: React.FC<ConversationalEvaluationExecutionProps> = ({
    evaluation,
    template,
    onSave,
    onCancel,
}) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<number, ItemScoreState>>({});
    const [totalScore, setTotalScore] = useState(0);
    const [showReview, setShowReview] = useState(false);
    const [slideKey, setSlideKey] = useState(0);

    const items = useMemo(() => template.items || [], [template.items]);
    const totalItems = items.length;
    const currentItem = items[currentIndex];
    const currentAnswer = answers[currentItem?.id] || {
        itemId: currentItem?.id,
        score: 0,
        comment: '',
        grade: undefined,
    };

    useEffect(() => {
        if (Object.keys(answers).length === 0 && items.length > 0) {
            const initialAnswers: Record<number, ItemScoreState> = {};
            items.forEach((item) => {
                initialAnswers[item.id] = { itemId: item.id, score: 0, grade: undefined, comment: '' };
            });
            setAnswers(initialAnswers);
        }
    }, [items, answers]);

    useEffect(() => {
        setTotalScore(calculateTotalScore(items, answers, evaluation.scoringRule || '가중합'));
    }, [answers, items, evaluation.scoringRule]);

    const handleScoreChange = useCallback((itemId: number, score: number, grade?: string) => {
        setAnswers((prev) => ({ ...prev, [itemId]: { ...prev[itemId], itemId, score, grade } }));
    }, []);

    const handleCommentChange = useCallback((itemId: number, comment: string) => {
        setAnswers((prev) => ({ ...prev, [itemId]: { ...prev[itemId], comment } }));
    }, []);

    const handleNext = useCallback(() => {
        if (currentIndex < totalItems - 1) {
            setCurrentIndex((prev) => prev + 1);
            setSlideKey((prev) => prev + 1);
        } else setShowReview(true);
    }, [currentIndex, totalItems]);

    const handlePrev = useCallback(() => {
        if (showReview) setShowReview(false);
        else if (currentIndex > 0) setCurrentIndex((prev) => prev - 1);
    }, [currentIndex, showReview]);

    const handleSubmit = useCallback(() => {
        onSave({
            evaluationId: evaluation.id,
            answers: Object.values(answers),
            totalScore,
            completedAt: new Date().toISOString(),
        });
    }, [evaluation.id, answers, totalScore, onSave]);

    const isCurrentComplete = currentAnswer.score > 0;
    const allComplete = useMemo(() => Object.values(answers).every((a) => a.score > 0), [answers]);
    const progressPercent = ((currentIndex + (showReview ? 1 : 0)) / totalItems) * 100;

    if (!currentItem && !showReview) return null;

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
            <HeaderSection
                evaluationName={evaluation.name}
                subjectName={evaluation.subject}
                totalScore={totalScore}
                progressPercent={progressPercent}
                showReview={showReview}
                currentIndex={currentIndex}
                totalItems={totalItems}
            />
            <div className="max-w-3xl mx-auto px-6 py-8">
                <MainEvaluationContent
                    showReview={showReview}
                    slideKey={slideKey}
                    template={template}
                    answers={answers}
                    totalScore={totalScore}
                    currentIndex={currentIndex}
                    currentItem={currentItem}
                    currentAnswer={currentAnswer}
                    isCurrentComplete={isCurrentComplete}
                    onEdit={(index) => {
                        setCurrentIndex(index);
                        setShowReview(false);
                    }}
                    handleScoreChange={handleScoreChange}
                    handleCommentChange={handleCommentChange}
                />
            </div>
            <ActionFooter
                currentIndex={currentIndex}
                showReview={showReview}
                totalItems={totalItems}
                allComplete={allComplete}
                isCurrentComplete={isCurrentComplete}
                onCancel={onCancel}
                handlePrev={handlePrev}
                handleSubmit={handleSubmit}
                handleNext={handleNext}
            />
        </div>
    );
};

export default ConversationalEvaluationExecution;
