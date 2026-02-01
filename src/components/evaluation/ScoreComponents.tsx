import { memo } from 'react';

export interface ScoreBarRowProps {
    label: string;
    score: number;
    weight: number;
    progress: number;
    color: { base: string; fill: string };
}

export const ScoreBarRow = memo(({ label, score, weight, progress, color }: ScoreBarRowProps) => {
    const hasScore = score > 0;
    const clampedProgress = Math.min(100, Math.max(0, progress));
    const clampedWeight = Math.min(100, Math.max(0, weight));

    return (
        <div className="grid grid-cols-[120px_1fr_60px] items-center gap-3">
            <div>
                <div className="text-sm font-semibold text-slate-800">{label}</div>
                <div className="mt-1 text-xs text-slate-500">가중치 {Math.round(clampedWeight)}%</div>
            </div>
            <div>
                <div className="relative h-3 overflow-hidden rounded-full bg-slate-100">
                    {}
                    <div className={`absolute inset-y-0 left-0 ${color.base}`} style={{ width: `${clampedWeight}%` }} />
                    <div
                        className={`absolute inset-y-0 left-0 ${color.fill}`}
                        style={{ width: `${(clampedWeight * clampedProgress) / 100}%` }}
                    />
                </div>
                <div className="mt-1 text-[11px] text-slate-500">진행률 {Math.round(clampedProgress)}%</div>
            </div>
            <div className={`text-right text-sm font-semibold ${hasScore ? 'text-slate-900' : 'text-slate-400'}`}>
                {hasScore ? score : '-'}
            </div>
        </div>
    );
});

ScoreBarRow.displayName = 'ScoreBarRow';

export interface TotalScoreCardProps {
    totalScore: number;
    year: number;
    segments: Array<{
        label: string;
        weight: number;
        progress: number;
        baseClass: string;
        fillClass: string;
    }>;
}

export const TotalScoreCard = memo(({ totalScore, year, segments }: TotalScoreCardProps) => {
    const hasTotalScore = totalScore > 0;
    const totalWeight = segments.reduce((sum, segment) => sum + segment.weight, 0);
    const totalProgress =
        totalWeight > 0
            ? Math.round(
                  segments.reduce(
                      (sum, segment) => sum + segment.weight * Math.min(100, Math.max(0, segment.progress)),
                      0
                  ) / totalWeight
              )
            : 0;
    const normalizedSegments = segments.map((segment) => ({
        ...segment,
        weightRatio: totalWeight > 0 ? (segment.weight / totalWeight) * 100 : 0,
        progress: Math.min(100, Math.max(0, segment.progress)),
    }));

    return (
        <div className="rounded-xl border border-border bg-card px-5 py-4 shadow-sm">
            <div className="flex items-center justify-between gap-4">
                <div>
                    <div className="text-sm font-semibold text-slate-800">최종 점수</div>
                    <div className={`mt-1 text-3xl font-bold ${hasTotalScore ? 'text-slate-900' : 'text-slate-400'}`}>
                        {hasTotalScore ? totalScore : '-'}
                    </div>
                    {!hasTotalScore && <div className="text-xs text-slate-400">점수 계산 전</div>}
                </div>
                <div className="rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600">
                    {year}년 종합
                </div>
            </div>
            <div className="mt-3">
                <div className="flex h-3 overflow-hidden rounded-full bg-slate-100">
                    {normalizedSegments.map((segment) => (
                        <div
                            key={segment.label}
                            className="relative h-full"
                            style={{ width: `${segment.weightRatio}%` }}
                        >
                            <div className={`absolute inset-0 ${segment.baseClass}`} />
                            <div
                                className={`absolute inset-y-0 left-0 ${segment.fillClass}`}
                                style={{ width: `${segment.progress}%` }}
                            />
                        </div>
                    ))}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">합산 진행률 {totalProgress}%</div>
            </div>
        </div>
    );
});

TotalScoreCard.displayName = 'TotalScoreCard';
