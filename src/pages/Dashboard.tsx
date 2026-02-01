import { ErrorBoundary } from '@/components/common';
import { ChartSection, InsightSection } from '@/components/dashboard';
import { ConversationalHeader } from '@/components/dashboard/ConversationalHeader';
import { StatCard } from '@/components/dashboard/modern/StatCard';
import { REPORTING_CATEGORY_OPTIONS } from '@/constants';
import { useDashboardStats } from '@/hooks';
import { exportDashboardToPDF } from '@/services/pdfExportService';
import { AlertCircle, BarChart3, TrendingUp, Users } from 'lucide-react';
import React, { memo, useRef, useState } from 'react';

const Dashboard: React.FC = memo(() => {
    const [reportingCategory, setReportingCategory] = useState('전체');
    const reportingCategoryOptions = ['전체', ...REPORTING_CATEGORY_OPTIONS, '미지정'];
    const { isTeamLeader, teamName, stats, distributionData, deptPerformanceData, radarData, insights, topPerformers } =
        useDashboardStats({ reportingCategory });

    const dashboardRef = useRef<HTMLDivElement>(null);
    const [isExporting, setIsExporting] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    React.useEffect(() => {
        if (import.meta.env.VITE_E2E_MOCK_DATA === 'true') {
            setIsLoading(false);
            return;
        }
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 1000);
        return () => clearTimeout(timer);
    }, []);

    const scopeLabel = isTeamLeader ? teamName || '내 팀' : '클라우드사업본부';
    const scopeSubtitle = isTeamLeader ? '팀 성과 현황을 한눈에 확인하세요.' : '본부 성과 현황을 한눈에 확인하세요.';

    const handleExportPDF = async () => {
        if (!dashboardRef.current) return;
        setIsExporting(true);
        try {
            await exportDashboardToPDF(dashboardRef.current, isTeamLeader ? teamName : undefined);
        } finally {
            setIsExporting(false);
        }
    };

    // Helper to get icon for stat
    const getStatIcon = (title: string) => {
        if (title.includes('대상') || title.includes('인원')) return <Users size={18} />;
        if (title.includes('완료') || title.includes('진행')) return <BarChart3 size={18} />;
        if (title.includes('점수') || title.includes('평균')) return <TrendingUp size={18} />;
        return <AlertCircle size={18} />;
    };

    return (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-8">
            {/* Header / Controls Section - Unified Glass Panel */}
            <ConversationalHeader
                isTeamLeader={isTeamLeader}
                reportingCategory={reportingCategory}
                reportingCategoryOptions={reportingCategoryOptions}
                onCategoryChange={setReportingCategory}
                onExport={handleExportPDF}
                isExporting={isExporting}
                scopeLabel={scopeLabel}
            />

            <div ref={dashboardRef} className="space-y-8">
                {/* Stats Grid */}
                <ErrorBoundary
                    fallback={
                        <div className="p-8 text-center text-slate-500 bg-white rounded-xl border border-dashed border-slate-300">
                            주요 지표를 불러올 수 없습니다.
                        </div>
                    }
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {stats.map((stat) => (
                            <StatCard
                                key={stat.title}
                                title={stat.title}
                                value={isLoading ? '...' : stat.value}
                                trend={stat.trend === 'up' ? 'up' : stat.trend === 'down' ? 'down' : undefined}
                                trendValue={stat.trendValue}
                                positive={stat.trend === 'up'}
                                neutral={stat.trend === 'neutral'}
                                icon={getStatIcon(stat.title)}
                                className="shadow-[0_2px_8px_rgba(0,0,0,0.04)]"
                            />
                        ))}
                    </div>
                </ErrorBoundary>

                {/* Main Content Sections */}
                <div className="grid grid-cols-1 gap-8">
                    <ErrorBoundary
                        fallback={
                            <div className="p-8 text-center text-slate-500 bg-white rounded-xl border border-dashed border-slate-300">
                                차트 데이터를 불러올 수 없습니다.
                            </div>
                        }
                    >
                        <ChartSection
                            isTeamLeader={isTeamLeader}
                            distributionData={distributionData}
                            deptPerformanceData={deptPerformanceData}
                            radarData={radarData}
                            isLoading={isLoading}
                        />
                    </ErrorBoundary>

                    <ErrorBoundary
                        fallback={
                            <div className="p-8 text-center text-slate-500 bg-white rounded-xl border border-dashed border-slate-300">
                                인사이트 정보를 불러올 수 없습니다.
                            </div>
                        }
                    >
                        <InsightSection
                            isTeamLeader={isTeamLeader}
                            insights={insights}
                            topPerformers={topPerformers}
                            isLoading={isLoading}
                        />
                    </ErrorBoundary>
                </div>
            </div>
        </div>
    );
});

Dashboard.displayName = 'Dashboard';
export default Dashboard;
