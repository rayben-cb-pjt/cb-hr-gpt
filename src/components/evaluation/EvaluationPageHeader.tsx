import { ClipboardText, Plus } from '@phosphor-icons/react';
import { memo } from 'react';
import { Button } from '../common';

interface EvaluationPageHeaderProps {
    isAdminMode: boolean;
    isAdmin: boolean;
    viewMode: 'user' | 'admin';
    setViewMode: (mode: 'user' | 'admin') => void;
    onCreateNew: () => void;
}

export const EvaluationPageHeader = memo(
    ({ isAdminMode, isAdmin, viewMode, setViewMode, onCreateNew }: EvaluationPageHeaderProps) => (
        <div className="relative overflow-hidden flex flex-col sm:flex-row items-center justify-between mb-4 gap-4 bg-white/50 backdrop-blur-xl border border-white/60 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all duration-300 group">
            <div className="flex-1 relative z-10">
                <div className="flex items-center gap-3">
                    <h1 className="text-2xl lg:text-3xl font-black tracking-tight text-slate-900 flex items-center gap-2">
                        {isAdminMode ? '평가 관리' : '나의 평가'}
                    </h1>
                    <div className="bg-white/50 border border-slate-200 p-1 rounded-xl flex items-center ml-2">
                        <button
                            onClick={() => setViewMode('user')}
                            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${viewMode === 'user' ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'}`}
                        >
                            사용자
                        </button>
                        {isAdmin && (
                            <button
                                onClick={() => setViewMode('admin')}
                                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${viewMode === 'admin' ? 'bg-primary text-primary-foreground shadow-sm' : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'}`}
                            >
                                관리자
                            </button>
                        )}
                    </div>
                </div>
                <p className="text-slate-500 font-medium mt-2 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                    {isAdminMode
                        ? '본부 전체 평가 일정을 계획하고 현황을 모니터링합니다.'
                        : '할당된 평가를 수행하고 나의 결과를 확인합니다.'}
                </p>
            </div>
            {isAdminMode && (
                <Button
                    variant="primary"
                    size="default"
                    onClick={onCreateNew}
                    className="gap-2 whitespace-nowrap h-[46px] px-6 rounded-xl shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 transition-all font-bold"
                >
                    <Plus className="w-5 h-5" weight="bold" />새 평가 생성
                </Button>
            )}

            {/* Hero Icon Watermark - Fixed Import */}
            <div className="absolute right-10 top-1/2 -translate-y-1/2 opacity-5 pointer-events-none -rotate-12 hidden lg:block">
                <ClipboardText className="w-64 h-64 text-primary" weight="duotone" />
            </div>
        </div>
    )
);

EvaluationPageHeader.displayName = 'EvaluationPageHeader';
