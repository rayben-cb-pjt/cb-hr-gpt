import { SlideIn } from '@/components/common/animations';
import { ProgressBar } from '@/components/feedback/Progress';
import { Button } from '@/components/ui/button';
import { EvaluationItem as EvaluationItemType, EvaluationTemplate } from '@/constants';
import { ArrowLeft, ArrowRight, Check, CheckCircle, ClipboardText } from '@phosphor-icons/react';
import { memo } from 'react';

export interface ItemScoreState {
    itemId: number;
    score: number;
    grade?: string | undefined;
    comment: string;
}

/** 점수 선택 옵션 (등급형) */
export const ScoringOptions = memo(
    ({
        item,
        answer,
        onScoreChange,
    }: {
        item: EvaluationItemType;
        answer: ItemScoreState;
        onScoreChange: (itemId: number, score: number, grade?: string) => void;
    }) => (
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            {item.scoring.map((option) => {
                const isSelected = answer.grade === option.grade;
                return (
                    <button
                        key={option.grade}
                        type="button"
                        onClick={() => onScoreChange(item.id, option.score ?? 0, option.grade)}
                        className={`relative p-4 rounded-xl text-center transition-all duration-200 ${
                            isSelected
                                ? 'bg-primary text-white shadow-lg scale-105'
                                : 'bg-white border-2 border-slate-200 hover:border-primary/40 hover:bg-primary/5'
                        }`}
                    >
                        <span className="text-lg font-bold block">{option.grade}</span>
                        <span className={`text-sm ${isSelected ? 'text-white/80' : 'text-slate-500'}`}>
                            {option.score}점
                        </span>
                        {option.description && (
                            <p
                                className={`text-xs mt-2 line-clamp-2 ${isSelected ? 'text-white/70' : 'text-slate-400'}`}
                            >
                                {option.description}
                            </p>
                        )}
                    </button>
                );
            })}
        </div>
    )
);
ScoringOptions.displayName = 'ScoringOptions';

/** 점수 슬라이더 (100점형) */
export const ScoringSlider = memo(
    ({
        answer,
        itemId,
        onScoreChange,
    }: {
        answer: ItemScoreState;
        itemId: number;
        onScoreChange: (itemId: number, score: number) => void;
    }) => (
        <div className="bg-white p-8 rounded-2xl border-2 border-slate-200">
            <div className="flex items-center gap-8">
                <div className="flex-1">
                    <input
                        type="range"
                        min="0"
                        max="100"
                        step="1"
                        value={answer.score}
                        onChange={(e) => onScoreChange(itemId, parseInt(e.target.value))}
                        className="w-full h-3 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary"
                        aria-label={`점수 선택: ${answer.score}점`}
                    />
                    <div className="flex justify-between mt-3 text-sm text-slate-400 font-medium">
                        <span>0점</span>
                        <span>50점</span>
                        <span>100점</span>
                    </div>
                </div>
                <div className="w-28 text-center bg-primary/10 py-4 rounded-xl">
                    <span className="text-4xl font-bold text-primary">{answer.score}</span>
                    <span className="text-sm text-primary/70 font-medium block mt-1">점</span>
                </div>
            </div>
        </div>
    )
);
ScoringSlider.displayName = 'ScoringSlider';

/** 최종 검토 화면 */
export const ReviewScreen = memo(
    ({
        template,
        answers,
        totalScore,
        onEdit,
    }: {
        template: EvaluationTemplate;
        answers: Record<number, ItemScoreState>;
        totalScore: number;
        onEdit: (index: number) => void;
    }) => (
        <div className="space-y-6">
            <div className="text-center mb-4">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" weight="fill" />
                <h2 className="text-2xl font-bold text-slate-900">평가 내용을 확인해주세요</h2>
                <p className="text-slate-500 mt-2">제출 전 입력한 내용을 검토할 수 있습니다</p>
            </div>
            <div className="bg-gradient-to-br from-primary/5 to-primary/10 p-6 rounded-2xl text-center mb-4">
                <span className="text-sm text-primary font-medium">최종 점수</span>
                <div className="text-5xl font-bold text-primary mt-2">{totalScore}</div>
            </div>
            <div className="space-y-3 max-h-80 overflow-y-auto">
                {template.items?.map((item, index) => {
                    const answer = answers[item.id];
                    return (
                        <button
                            key={item.id}
                            onClick={() => onEdit(index)}
                            className="w-full text-left p-4 bg-white rounded-xl border border-slate-200 hover:border-primary/40 transition-all flex items-center gap-4"
                        >
                            <span className="w-8 h-8 bg-primary/10 text-primary rounded-lg flex items-center justify-center text-sm font-bold">
                                {index + 1}
                            </span>
                            <div className="flex-1 min-w-0">
                                <p className="font-medium text-slate-900 truncate">{item.title}</p>
                                <p className="text-sm text-slate-500">
                                    {answer?.grade ? `${answer.grade} (${answer.score}점)` : `${answer?.score || 0}점`}
                                </p>
                            </div>
                            <Check className="w-5 h-5 text-green-500" weight="bold" />
                        </button>
                    );
                })}
            </div>
        </div>
    )
);
ReviewScreen.displayName = 'ReviewScreen';

export interface HeaderSectionProps {
    evaluationName: string;
    subjectName: string;
    totalScore: number;
    progressPercent: number;
    showReview: boolean;
    currentIndex: number;
    totalItems: number;
}

/** 헤더 섹션 컴포넌트 */
export const HeaderSection = memo(
    ({
        evaluationName,
        subjectName,
        totalScore,
        progressPercent,
        showReview,
        currentIndex,
        totalItems,
    }: HeaderSectionProps) => (
        <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-lg border-b border-slate-200">
            <div className="max-w-3xl mx-auto px-6 py-4">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                        <ClipboardText className="w-6 h-6 text-primary" weight="duotone" />
                        <div>
                            <h1 className="font-bold text-slate-900">{evaluationName}</h1>
                            <p className="text-sm text-slate-500">{subjectName}님 평가</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <span className="text-2xl font-bold text-primary">{totalScore}</span>
                        <span className="text-sm text-slate-400 ml-1">점</span>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <ProgressBar progress={progressPercent} size="sm" color="primary" showPercentage={false} />
                    <span className="text-sm font-medium text-slate-500 whitespace-nowrap">
                        {showReview ? '검토' : `${currentIndex + 1}/${totalItems}`}
                    </span>
                </div>
            </div>
        </div>
    )
);
HeaderSection.displayName = 'HeaderSection';

export interface QuestionCardProps {
    currentIndex: number;
    category: string;
    itemType: string;
    weight: number;
    title: string;
    description?: string | undefined;
    isComplete: boolean;
    currentItem: EvaluationItemType;
    currentAnswer: ItemScoreState;
    onScoreChange: (itemId: number, score: number, grade?: string) => void;
    onCommentChange: (itemId: number, comment: string) => void;
}

/** 질문 카드 컴포넌트 */
export const QuestionCard = memo(
    ({
        currentIndex,
        category,
        itemType,
        weight,
        title,
        description,
        isComplete,
        currentItem,
        currentAnswer,
        onScoreChange,
        onCommentChange,
    }: QuestionCardProps) => (
        <div className="bg-white rounded-3xl shadow-lg border border-slate-200 p-8">
            <div className="flex items-center gap-3 mb-6">
                <span className="w-10 h-10 bg-primary text-white rounded-xl flex items-center justify-center font-bold">
                    Q{currentIndex + 1}
                </span>
                <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-sm font-medium">
                        {category}
                    </span>
                    <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-sm font-medium">
                        {itemType}
                    </span>
                    {weight > 0 && (
                        <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-sm font-bold">
                            가중치 {weight}%
                        </span>
                    )}
                </div>
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-4">{title}</h2>
            {description && <p className="text-slate-600 bg-slate-50 p-4 rounded-xl mb-6">{description}</p>}
            <div className="mb-6">
                <p className="text-sm font-semibold text-slate-700 mb-4 flex items-center gap-2">
                    평가 점수를 선택해주세요
                    {isComplete && <Check className="w-4 h-4 text-green-500" weight="bold" />}
                </p>
                {currentItem.scoring?.length > 0 ? (
                    <ScoringOptions item={currentItem} answer={currentAnswer} onScoreChange={onScoreChange} />
                ) : (
                    <ScoringSlider answer={currentAnswer} itemId={currentItem.id} onScoreChange={onScoreChange} />
                )}
            </div>
            <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                    코멘트 <span className="text-slate-400 font-normal">(선택)</span>
                </label>
                <textarea
                    value={currentAnswer.comment}
                    onChange={(e) => onCommentChange(currentItem.id, e.target.value)}
                    placeholder="평가에 대한 구체적인 근거를 작성해주세요"
                    rows={3}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary resize-none"
                />
            </div>
        </div>
    )
);
QuestionCard.displayName = 'QuestionCard';

export interface MainEvaluationContentProps {
    showReview: boolean;
    slideKey: number;
    template: EvaluationTemplate;
    answers: Record<number, ItemScoreState>;
    totalScore: number;
    currentIndex: number;
    currentItem: EvaluationItemType;
    currentAnswer: ItemScoreState;
    isCurrentComplete: boolean;
    onEdit: (index: number) => void;
    handleScoreChange: (itemId: number, score: number, grade?: string) => void;
    handleCommentChange: (itemId: number, comment: string) => void;
}

export const MainEvaluationContent = memo(
    ({
        showReview,
        slideKey,
        template,
        answers,
        totalScore,
        currentIndex,
        currentItem,
        currentAnswer,
        isCurrentComplete,
        onEdit,
        handleScoreChange,
        handleCommentChange,
    }: MainEvaluationContentProps) => {
        // Removed React.FC typing here on purpose to rely on inference or explicit prop types above if preferred.
        if (showReview) {
            return <ReviewScreen template={template} answers={answers} totalScore={totalScore} onEdit={onEdit} />;
        }
        return (
            <div className="space-y-4">
                <SlideIn key={slideKey} direction="up" duration={300}>
                    <QuestionCard
                        currentIndex={currentIndex}
                        category={template.category}
                        itemType={currentItem.type}
                        weight={currentItem.weight}
                        title={currentItem.title}
                        description={currentItem.details?.description}
                        isComplete={isCurrentComplete}
                        currentItem={currentItem}
                        currentAnswer={currentAnswer}
                        onScoreChange={handleScoreChange}
                        onCommentChange={handleCommentChange}
                    />
                </SlideIn>
            </div>
        );
    }
);
MainEvaluationContent.displayName = 'MainEvaluationContent';

export interface ActionFooterProps {
    currentIndex: number;
    showReview: boolean;
    totalItems: number;
    allComplete: boolean;
    isCurrentComplete: boolean;
    onCancel: () => void;
    handlePrev: () => void;
    handleSubmit: () => void;
    handleNext: () => void;
}

export const ActionFooter = memo(
    ({
        currentIndex,
        showReview,
        totalItems,
        allComplete,
        isCurrentComplete,
        onCancel,
        handlePrev,
        handleSubmit,
        handleNext,
    }: ActionFooterProps) => (
        <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-slate-200 py-4 px-6">
            <div className="max-w-3xl mx-auto flex justify-between items-center">
                <Button variant="ghost" onClick={currentIndex === 0 && !showReview ? onCancel : handlePrev}>
                    <ArrowLeft className="w-4 h-4 mr-2" weight="bold" />
                    {currentIndex === 0 && !showReview ? '나가기' : '이전'}
                </Button>
                {showReview ? (
                    <Button variant="default" onClick={handleSubmit} disabled={!allComplete} className="shadow-lg">
                        <Check className="w-4 h-4 mr-2" weight="bold" />
                        평가 제출하기
                    </Button>
                ) : (
                    <Button variant="default" onClick={handleNext} disabled={!isCurrentComplete}>
                        {currentIndex === totalItems - 1 ? '검토하기' : '다음'}
                        <ArrowRight className="w-4 h-4 ml-2" weight="bold" />
                    </Button>
                )}
            </div>
        </div>
    )
);
ActionFooter.displayName = 'ActionFooter';
