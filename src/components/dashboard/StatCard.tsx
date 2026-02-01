import { ArrowDown, ArrowUp } from '@phosphor-icons/react';
import React, { memo } from 'react';

import { Skeleton } from '../common';

export interface StatCardProps {
    icon: React.ElementType;
    title: string;
    value: string;
    change: string;
    changeType: 'positive' | 'negative';
    iconBgColor: string;
    isLoading?: boolean;
}

export const StatCard: React.FC<StatCardProps> = memo(
    ({ icon: IconComponent, title, value, change, changeType, iconBgColor, isLoading = false }) => {
        if (isLoading) {
            return (
                <div className="glass-panel rounded-3xl p-6 flex items-center space-x-6">
                    <Skeleton variant="circular" width={56} height={56} />
                    <div className="space-y-2 flex-1">
                        <Skeleton width={60} height={16} />
                        <Skeleton width={100} height={32} />
                        <Skeleton width={120} height={16} />
                    </div>
                </div>
            );
        }

        const isPositive = changeType === 'positive';

        return (
            <div className="glass-panel rounded-3xl p-6 flex items-center space-x-6 transition-all duration-300 hover:translate-y-[-4px] hover:shadow-xl group border-none">
                {/* Icon with refined background */}
                <div
                    className={`p-4 rounded-2xl ${iconBgColor.replace('bg-', 'bg-').split('/')[0]} bg-primary/10 shadow-md transition-transform duration-300 group-hover:scale-110`}
                >
                    <IconComponent className="w-7 h-7 text-primary" weight="bold" />
                </div>

                <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest leading-none mb-2">
                        {title}
                    </p>
                    <p className="text-3xl font-black text-slate-900 dark:text-white tabular-nums">{value}</p>
                    <div className="flex items-center mt-2 text-xs font-bold">
                        <div
                            className={`flex items-center px-2 py-1 rounded-lg ${isPositive ? 'bg-accent-lime/10 text-accent-lime' : 'bg-accent-pink/10 text-accent-pink'}`}
                        >
                            {isPositive ? (
                                <ArrowUp className="w-3 h-3 mr-1" weight="bold" />
                            ) : (
                                <ArrowDown className="w-3 h-3 mr-1" weight="bold" />
                            )}
                            <span>{change}</span>
                        </div>
                        <span className="text-slate-400 ml-2 font-medium">vs Last Quarter</span>
                    </div>
                </div>
            </div>
        );
    }
);

StatCard.displayName = 'StatCard';
