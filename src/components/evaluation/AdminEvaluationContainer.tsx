import { memo } from 'react';
import { Evaluation } from '../../constants';
import { LoadingSpinner } from '../feedback/Progress';
import { StatusCard } from '../feedback/Status';
import { AdminEvaluationGridBody } from './AdminEvaluationGridBody';
import { AdminEvaluationToolbar } from './AdminEvaluationToolbar';
import { EvaluationTableBody } from './EvaluationTableBody';

interface AdminEvaluationContainerProps {
    evaluations: Evaluation[];
    tabs: string[];
    activeTab: string;
    onTabChange: (tab: string) => void;
    searchTerm: string;
    onSearchChange: (value: string) => void;
    teamFilter: string;
    categoryFilter: string;
    periodStartFilter: string;
    periodEndFilter: string;
    teamOptions: string[];
    onTeamFilterChange: (value: string) => void;
    onCategoryFilterChange: (value: string) => void;
    onPeriodStartChange: (value: string) => void;
    onPeriodEndChange: (value: string) => void;
    onResetFilters: () => void;
    isLoading: boolean;
    error: string | null;
    onOpenMonitoring: (evaluation: Evaluation) => void;
    listLayoutMode: 'list' | 'grid';
    onViewModeChange: (mode: 'list' | 'grid') => void;
}

export const AdminEvaluationContainer = memo(
    ({
        evaluations,
        tabs,
        activeTab,
        onTabChange,
        searchTerm,
        onSearchChange,
        teamFilter,
        categoryFilter,
        periodStartFilter,
        periodEndFilter,
        teamOptions,
        onTeamFilterChange,
        onCategoryFilterChange,
        onPeriodStartChange,
        onPeriodEndChange,
        onResetFilters,
        isLoading,
        error,
        onOpenMonitoring,
        listLayoutMode,
        onViewModeChange,
    }: AdminEvaluationContainerProps) => (
        <div className="bg-card border border-border p-6 rounded-2xl shadow-sm">
            <AdminEvaluationToolbar
                tabs={tabs}
                activeTab={activeTab}
                onTabChange={onTabChange}
                searchTerm={searchTerm}
                onSearchChange={onSearchChange}
                teamFilter={teamFilter}
                categoryFilter={categoryFilter}
                periodStartFilter={periodStartFilter}
                periodEndFilter={periodEndFilter}
                teamOptions={teamOptions}
                onTeamFilterChange={onTeamFilterChange}
                onCategoryFilterChange={onCategoryFilterChange}
                onPeriodStartChange={onPeriodStartChange}
                onPeriodEndChange={onPeriodEndChange}
                onResetFilters={onResetFilters}
                viewMode={listLayoutMode}
                onViewModeChange={onViewModeChange}
            />

            {isLoading ? (
                <div className="text-center py-12">
                    <div className="flex flex-col items-center">
                        <LoadingSpinner size="lg" color="blue" />
                        <p className="text-slate-500 mt-4">평가 목록을 불러오는 중...</p>
                    </div>
                </div>
            ) : error ? (
                <StatusCard
                    status="error"
                    title="데이터 로드 실패"
                    description={error}
                    className="max-w-2xl mx-auto my-8"
                />
            ) : listLayoutMode === 'list' ? (
                <EvaluationTableBody
                    evaluations={evaluations}
                    onOpenMonitoring={onOpenMonitoring}
                    activeTab={activeTab}
                    searchTerm={searchTerm}
                />
            ) : (
                <AdminEvaluationGridBody
                    data={evaluations}
                    onRowClick={(id) => {
                        const evaluation = evaluations.find((e) => String(e.id) === id);
                        if (evaluation) onOpenMonitoring(evaluation);
                    }}
                    onStatusClick={(id) => {
                        // Implement status change logic or pass generic handler
                        console.log('Status change clicked', id);
                    }}
                />
            )}
        </div>
    )
);

AdminEvaluationContainer.displayName = 'AdminEvaluationContainer';
