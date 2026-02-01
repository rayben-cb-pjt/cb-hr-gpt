import React from 'react';
import { EvaluationTypeManagement } from '../../features/settings/EvaluationTypeManagement';

export const EvaluationTypeSettings: React.FC = () => {
    return (
        <div className="space-y-4">
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">평가 유형 관리</h3>
                <p className="text-sm text-slate-500 mt-1">
                    시스템에서 사용할 평가 유형을 정의합니다. (예: 성과 평가, 역량 평가)
                </p>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
                <EvaluationTypeManagement />
            </div>
        </div>
    );
};
