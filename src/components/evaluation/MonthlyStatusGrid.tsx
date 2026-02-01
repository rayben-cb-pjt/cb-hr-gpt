import { memo } from 'react';
import { Evaluation } from '../../constants';
// Check if evaluationHelpers is accessible from here. It is in src/features/evaluation/utils/evaluationHelpers.ts
// The path for this file is src/components/evaluation/MonthlyStatusGrid.tsx
// So path to evaluationHelpers is ../../features/evaluation/utils/evaluationHelpers
import { resolveEvaluationDate } from '../../features/evaluation/utils/evaluationHelpers';

interface MonthlyStatusGridProps {
    evaluations: Evaluation[];
    year: number;
}

export const MonthlyStatusGrid = memo(({ evaluations, year }: MonthlyStatusGridProps) => {
    const months = Array.from({ length: 12 }, (_, i) => i + 1);
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();

    return (
        <div className="mt-8 pt-6 border-t border-slate-100">
            <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span>월별 평가 현황 ({year}년)</span>
                <span className="text-[10px] uppercase tracking-wider text-slate-400 font-normal bg-slate-50 px-2 py-0.5 rounded-full border border-slate-100">
                    Monthly Status
                </span>
            </h3>
            <div className="grid grid-cols-6 lg:grid-cols-12 gap-3">
                {months.map((month) => {
                    const evalForMonth = evaluations.find((e) => {
                        const d = resolveEvaluationDate(e);
                        return d && d.getFullYear() === year && d.getMonth() + 1 === month && e.period.includes('월별');
                    });

                    // Determine status logic
                    let status: 'completed' | 'ongoing' | 'missed' | 'future' = 'future';
                    let scoreDisplay = '-';
                    let statusLabel = '';
                    let tooltip = `${month}월 평가`;

                    if (evalForMonth) {
                        if (evalForMonth.status === '완료') {
                            status = 'completed';
                            scoreDisplay = evalForMonth.score?.toString() ?? '0';
                            statusLabel = '완료';
                            tooltip = `${month}월 평가 완료 - ${evalForMonth.score}점`;
                        } else {
                            status = 'ongoing';
                            statusLabel = '진행중';
                            tooltip = `${month}월 평가 진행중`;
                        }
                    } else {
                        // No evaluation found
                        if (year < currentYear || (year === currentYear && month < currentMonth)) {
                            status = 'missed';
                            statusLabel = '미진행';
                            tooltip = `${month}월 평가 미진행 (대상 아님/미제출)`;
                        } else if (year === currentYear && month === currentMonth) {
                            status = 'future';
                            statusLabel = '예정';
                            tooltip = `${month}월 평가 예정`;
                        } else {
                            status = 'future';
                            statusLabel = '-';
                            tooltip = `${month}월 평가 예정`;
                        }
                    }

                    // Style mapping
                    const styles = {
                        completed: 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100 shadow-sm',
                        ongoing:
                            'bg-primary/5 border-primary/20 text-primary hover:bg-primary/10 shadow-sm animate-pulse-subtle',
                        missed: 'bg-slate-50 border-slate-100 text-slate-300', // Grayed out/Inactive
                        future: 'bg-white border-slate-100 text-slate-200 dashed-border', // Placeholder
                    };

                    const isMissedOrFuture = status === 'missed' || status === 'future';

                    return (
                        <div
                            key={month}
                            className={`group relative flex flex-col items-center justify-center p-2 h-16 rounded-xl border transition-all duration-200 ${styles[status]}`}
                            title={tooltip}
                        >
                            <span
                                className={`text-[10px] font-medium mb-0.5 ${isMissedOrFuture ? 'text-slate-400' : 'opacity-70'}`}
                            >
                                {month}월
                            </span>
                            {status === 'completed' ? (
                                <span className="text-lg font-bold tracking-tight">{scoreDisplay}</span>
                            ) : status === 'ongoing' ? (
                                <div className="flex flex-col items-center">
                                    <div className="w-1.5 h-1.5 rounded-full bg-primary mb-1" />
                                    <span className="text-[10px] font-semibold">{statusLabel}</span>
                                </div>
                            ) : status === 'missed' ? (
                                <span className="text-[10px] text-slate-300">-</span>
                            ) : (
                                <span className="text-[10px] text-slate-200">-</span>
                            )}
                        </div>
                    );
                })}
            </div>
            <div className="mt-3 flex items-center justify-end gap-4 text-[10px] text-slate-400 px-1">
                <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-emerald-500"></div>완료
                </div>
                <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-primary"></div>진행중
                </div>
                <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full bg-slate-200"></div>미진행/예정
                </div>
            </div>
        </div>
    );
});

MonthlyStatusGrid.displayName = 'MonthlyStatusGrid';
