import { ArrowRight, Sparkles } from 'lucide-react';
import React, { memo } from 'react';
import { Insight, Performer } from '../../types/dashboard';

import { Skeleton } from '../common';

interface InsightSectionProps {
    isTeamLeader: boolean;
    insights: Insight[];
    topPerformers: Performer[];
    isLoading?: boolean;
}

export const InsightSection: React.FC<InsightSectionProps> = memo(
    ({ isTeamLeader, insights, topPerformers, isLoading = false }) => (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
                <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <Sparkles size={20} className="text-primary" />
                    이달의 인사이트
                </h2>
                <div className="space-y-3">
                    {isLoading ? (
                        <div className="space-y-2">
                            <Skeleton width={300} height={20} />
                            <Skeleton width={250} height={20} />
                            <Skeleton width={280} height={20} />
                        </div>
                    ) : insights.length > 0 ? (
                        insights.map((insight: any, idx: number) => (
                            <div
                                key={idx}
                                className={`flex items-start gap-3 p-3 rounded-lg border ${
                                    insight.type === 'warning'
                                        ? 'bg-red-50 border-red-100 text-red-700'
                                        : 'bg-primary/5 border-primary/20 text-slate-700'
                                }`}
                            >
                                <span
                                    className={`shrink-0 mt-0.5 size-5 rounded-full flex items-center justify-center text-[10px] ${
                                        insight.type === 'positive'
                                            ? 'bg-green-100 text-green-700'
                                            : 'bg-red-100 text-red-700'
                                    }`}
                                >
                                    {insight.type === 'positive' ? '✓' : '!'}
                                </span>
                                <span className="text-sm font-medium">{insight.message}</span>
                            </div>
                        ))
                    ) : (
                        <p className="text-sm text-slate-500">분석 데이터가 부족합니다.</p>
                    )}
                </div>
                <div className="mt-6">
                    <button className="text-sm text-primary font-bold hover:text-primary/80 transition-colors flex items-center gap-1">
                        상세 리포트 보기
                        <ArrowRight size={16} />
                    </button>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">
                    {isTeamLeader ? 'Top Performers (Team)' : 'Top Performers (Dept)'}
                </h3>
                {isLoading ? (
                    <div className="space-y-4">
                        <Skeleton width={200} height={24} />
                        <Skeleton width={200} height={24} />
                        <Skeleton width={200} height={24} />
                    </div>
                ) : (
                    <div className="space-y-2">
                        {topPerformers.slice(0, 3).map((performer: any, idx: number) => (
                            <div
                                key={performer.name}
                                className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer group"
                            >
                                <div className="flex items-center gap-3">
                                    <span
                                        className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                                            idx === 0
                                                ? 'bg-yellow-100 text-yellow-700'
                                                : idx === 1
                                                  ? 'bg-slate-100 text-slate-700'
                                                  : 'bg-orange-50 text-orange-700'
                                        }`}
                                    >
                                        {idx + 1}
                                    </span>
                                    <span className="text-sm font-medium text-slate-700">{performer.name}</span>
                                </div>
                                <span className="font-bold text-primary text-sm">{performer.score.toFixed(1)}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
);
InsightSection.displayName = 'InsightSection';
