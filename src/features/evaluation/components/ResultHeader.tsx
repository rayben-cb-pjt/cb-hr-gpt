import { ArrowLeft, DownloadSimple } from '@phosphor-icons/react';
import { memo } from 'react';

interface ResultHeaderProps {
    evaluationName: string;
    subject: { name: string; role: string };
    period: string;
    onExport: () => void;
    isExporting: boolean;
    onBack: () => void;
}

export const ResultHeader = memo<ResultHeaderProps>(
    ({ evaluationName, subject, period, onExport, isExporting, onBack }) => (
        <div className="mb-4">
            <button
                onClick={onBack}
                className="flex items-center text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors mb-4 group "
            >
                <div className="bg-white p-2 rounded-full shadow-sm border border-slate-100 mr-2 group-hover:border-slate-300 transition-colors">
                    <ArrowLeft className="w-4 h-4" weight="bold" />
                </div>
                평가 목록으로 돌아가기
            </button>
            <div className="flex flex-col md:flex-row md:items-end md:justify-between bg-white/50 backdrop-blur-xl border border-white/60 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all duration-300 group">
                <div>
                    <h1 className="text-2xl lg:text-3xl font-black tracking-tight text-slate-900 flex items-center gap-2">
                        {evaluationName}
                        <span className="text-lg font-bold text-slate-400">/</span>
                        <span className="text-lg font-bold text-primary">결과 리포트</span>
                    </h1>
                    <p className="text-slate-500 font-medium mt-2 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                        {subject.name} ({subject.role}) - {period}
                    </p>
                </div>
                <div className="flex items-center gap-4 mt-4 md:mt-0">
                    <button
                        onClick={onExport}
                        disabled={isExporting}
                        className="flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-5 py-2.5 rounded-xl shadow-sm hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed font-bold text-sm"
                    >
                        <DownloadSimple className="w-5 h-5" weight="bold" />
                        {isExporting ? 'PDF 생성 중...' : 'PDF 내보내기'}
                    </button>
                </div>
            </div>
        </div>
    )
);
ResultHeader.displayName = 'ResultHeader';
