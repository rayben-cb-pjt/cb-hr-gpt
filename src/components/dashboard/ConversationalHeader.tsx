import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Download, Users } from 'lucide-react';
import React, { memo } from 'react';

interface ConversationalHeaderProps {
    isTeamLeader: boolean;
    reportingCategory: string;
    reportingCategoryOptions: string[];
    onCategoryChange: (value: string) => void;
    onExport: () => void;
    isExporting: boolean;
    scopeLabel: string;
}

export const ConversationalHeader: React.FC<ConversationalHeaderProps> = memo(
    ({
        isTeamLeader,
        reportingCategory,
        reportingCategoryOptions,
        onCategoryChange,
        onExport,
        isExporting,
        scopeLabel,
    }) => {
        return (
            <div className="bg-white/50 backdrop-blur-xl border border-white/60 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all duration-300 group flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2 text-slate-500 text-sm font-medium mb-1">
                        <Users className="w-4 h-4" />
                        <span>{isTeamLeader ? '팀 성과 대시보드' : '조직 성과 대시보드'}</span>
                    </div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                        {scopeLabel} <span className="font-normal text-slate-500">현황입니다.</span>
                    </h1>
                </div>

                <div className="flex items-center gap-3">
                    <Select value={reportingCategory} onValueChange={onCategoryChange}>
                        <SelectTrigger className="w-[140px] bg-white border-slate-200">
                            <SelectValue placeholder="분류 선택" />
                        </SelectTrigger>
                        <SelectContent>
                            {reportingCategoryOptions.map((option) => (
                                <SelectItem key={option} value={option}>
                                    {option}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={onExport}
                        disabled={isExporting}
                        className="bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
                    >
                        <Download className={`w-4 h-4 mr-2 ${isExporting ? 'animate-pulse' : ''}`} />
                        {isExporting ? '내보내는 중...' : 'PDF 저장'}
                    </Button>
                </div>
            </div>
        );
    }
);

ConversationalHeader.displayName = 'ConversationalHeader';
