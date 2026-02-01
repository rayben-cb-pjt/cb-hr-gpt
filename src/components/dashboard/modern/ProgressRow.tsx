import React from 'react';

interface ProgressRowProps {
    label: string;
    value: number; // Percentage 0-100
    color?: string; // Tailwind bg color class, default to blue
    valueLabel?: string; // Optional display label for the value if different from percentage
}

export const ProgressRow: React.FC<ProgressRowProps> = ({ label, value, color = 'bg-blue-500', valueLabel }) => {
    return (
        <div>
            <div className="flex justify-between text-xs mb-1">
                <span className="font-medium text-slate-700">{label}</span>
                <span className="text-slate-500">{valueLabel || `${value}%`}</span>
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div
                    className={`h-full rounded-full ${color} transition-all duration-500 ease-out`}
                    style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
                ></div>
            </div>
        </div>
    );
};
