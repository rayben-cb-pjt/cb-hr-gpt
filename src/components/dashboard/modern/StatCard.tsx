import React from 'react';

interface StatCardProps {
    title: string;
    value: string | number;
    trend?: string | undefined;
    trendValue?: string | number | undefined;
    trendLabel?: string | undefined;
    positive?: boolean | undefined;
    neutral?: boolean | undefined;
    className?: string | undefined; // Allow custom classes for layout flexibility
    icon?: React.ReactNode;
}

export const StatCard: React.FC<StatCardProps> = ({
    title,
    value,
    trend,
    trendValue,
    trendLabel,
    positive,
    neutral,
    className = '',
    icon,
}) => {
    // Determine trend display logic
    const showTrend = trend || trendValue;
    const isPositive =
        positive !== undefined ? positive : trend === 'up' || (typeof trendValue === 'number' && trendValue > 0);
    const isNeutral = neutral;

    return (
        <div
            className={`bg-white p-6 rounded-xl border border-slate-200 shadow-[0_2px_4px_rgba(0,0,0,0.02)] hover:shadow-[0_4px_12px_rgba(37,99,235,0.08)] hover:-translate-y-1 transition-all duration-300 cursor-pointer group ${className}`}
        >
            <div className="flex justify-between items-start mb-2">
                <div className="text-sm text-slate-500 font-medium">{title}</div>
                {icon && <div className="text-slate-400 group-hover:text-primary transition-colors">{icon}</div>}
            </div>

            <div className="flex items-end justify-between">
                <div className="text-3xl font-bold text-slate-900 tracking-tight">{value}</div>

                {showTrend && (
                    <div className="flex flex-col items-end">
                        {isNeutral ? (
                            <div className="text-xs font-medium px-2 py-1 rounded bg-slate-100 text-slate-600">
                                {trend || trendLabel}
                            </div>
                        ) : (
                            <div
                                className={`text-xs font-medium px-2 py-1 rounded flex items-center gap-1 ${
                                    isPositive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                                }`}
                            >
                                {isPositive ? '↑' : '↓'} {trendValue || trend}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};
