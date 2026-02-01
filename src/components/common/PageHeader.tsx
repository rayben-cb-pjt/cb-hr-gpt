import React, { memo } from 'react';

interface PageHeaderProps {
    title: string;
    description?: React.ReactNode;
    badge?: React.ReactNode;
    action?: React.ReactNode;
    className?: string;
}

export const PageHeader: React.FC<PageHeaderProps & { icon?: React.ElementType }> = memo(
    ({ title, description, badge, action, icon: Icon, className = '' }) => {
        return (
            <div
                className={`relative overflow-hidden flex flex-col sm:flex-row items-center justify-between mb-4 gap-4 bg-white/50 backdrop-blur-xl border border-white/60 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all duration-300 group ${className}`}
            >
                <div className="flex-1 relative z-10">
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl lg:text-3xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                            {title}
                        </h1>
                        {badge}
                    </div>
                    {description && (
                        <div className="text-slate-500 dark:text-slate-400 font-medium mt-2 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                            {description}
                        </div>
                    )}
                </div>
                {action && <div className="flex-shrink-0 relative z-10">{action}</div>}

                {/* Hero Icon Watermark */}
                {Icon && (
                    <div className="absolute right-10 top-1/2 -translate-y-1/2 opacity-5 pointer-events-none -rotate-12 hidden lg:block">
                        <Icon className="w-64 h-64 text-primary" weight="duotone" />
                    </div>
                )}
            </div>
        );
    }
);

PageHeader.displayName = 'PageHeader';
