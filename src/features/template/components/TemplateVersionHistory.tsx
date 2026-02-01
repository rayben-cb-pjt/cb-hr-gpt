import { memo, useState } from 'react';
import { Clock, Eye, ArrowCounterClockwise, CaretDown, CaretUp, User, FileText } from '@phosphor-icons/react';
import { TemplateVersionHistory as VersionHistoryType } from '@/constants/types';
import { Badge } from '@/components/common/Badge';
import { cn } from '@/lib/utils';

interface TemplateVersionHistoryProps {
    /** 버전 히스토리 목록 */
    versions: VersionHistoryType[];
    /** 현재 버전 번호 */
    currentVersion: number;
    /** 이전 버전 미리보기 핸들러 */
    onPreview: (version: VersionHistoryType) => void;
    /** 이전 버전 복원 핸들러 */
    onRestore: (version: VersionHistoryType) => void;
}

interface VersionItemProps {
    version: VersionHistoryType;
    isCurrent: boolean;
    isExpanded: boolean;
    onToggleExpand: () => void;
    onPreview: () => void;
    onRestore: () => void;
}

const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

/**
 * 개별 버전 아이템 컴포넌트
 */
const VersionItem = memo(
    ({ version, isCurrent, isExpanded, onToggleExpand, onPreview, onRestore }: VersionItemProps) => (
        <div
            className={cn('transition-colors', isCurrent && 'bg-primary/5', isExpanded && !isCurrent && 'bg-slate-50')}
            role="listitem"
        >
            <div className="p-4">
                <div className="flex items-center justify-between gap-4">
                    {/* 버전 정보 */}
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-slate-900">v{version.version}</span>
                            {isCurrent && (
                                <Badge variant="primary" size="sm">
                                    현재
                                </Badge>
                            )}
                        </div>

                        <div className="flex items-center gap-4 text-sm text-slate-500 min-w-0">
                            <span className="flex items-center gap-1.5 shrink-0">
                                <Clock className="w-3.5 h-3.5" />
                                {formatDate(version.savedAt)}
                            </span>
                            <span className="flex items-center gap-1.5 truncate">
                                <User className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate">{version.savedBy}</span>
                            </span>
                        </div>
                    </div>

                    {/* 액션 버튼 */}
                    <div className="flex items-center gap-2 shrink-0">
                        {version.changeNote && (
                            <button
                                type="button"
                                onClick={onToggleExpand}
                                className={cn(
                                    'p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors',
                                    isExpanded && 'text-primary bg-primary/10 hover:bg-primary/20'
                                )}
                                aria-expanded={isExpanded}
                                aria-label={isExpanded ? '변경 메모 숨기기' : '변경 메모 보기'}
                            >
                                <FileText className="w-4 h-4" />
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={onPreview}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                            aria-label={`버전 ${version.version} 미리보기`}
                        >
                            <Eye className="w-4 h-4" />
                            <span className="hidden sm:inline">미리보기</span>
                        </button>

                        {!isCurrent && (
                            <button
                                type="button"
                                onClick={onRestore}
                                className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-primary hover:text-primary-dark hover:bg-primary/10 rounded-lg transition-colors"
                                aria-label={`버전 ${version.version}으로 복원`}
                            >
                                <ArrowCounterClockwise className="w-4 h-4" />
                                <span className="hidden sm:inline">복원</span>
                            </button>
                        )}
                    </div>
                </div>

                {/* 변경 메모 (확장 시) */}
                {isExpanded && version.changeNote && (
                    <div className="mt-3 pl-4 border-l-2 border-slate-200">
                        <p className="text-sm text-slate-600">{version.changeNote}</p>
                    </div>
                )}
            </div>
        </div>
    )
);

VersionItem.displayName = 'VersionItem';

/**
 * 템플릿 버전 히스토리 컴포넌트
 * 버전 목록을 표시하고 이전 버전 미리보기/복원 기능 제공
 */
export const TemplateVersionHistory = memo(
    ({ versions, currentVersion, onPreview, onRestore }: TemplateVersionHistoryProps) => {
        const [expandedVersion, setExpandedVersion] = useState<number | null>(null);
        const [isCollapsed, setIsCollapsed] = useState(false);

        const sortedVersions = [...versions].sort((a, b) => b.version - a.version);

        const handleToggleExpand = (version: number) => {
            setExpandedVersion((prev) => (prev === version ? null : version));
        };

        if (versions.length === 0) {
            return (
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <div className="flex items-center gap-3 mb-4">
                        <Clock className="w-5 h-5 text-slate-400" />
                        <h3 className="text-lg font-semibold text-slate-900">버전 히스토리</h3>
                    </div>
                    <p className="text-sm text-slate-500 text-center py-8">저장된 버전이 없습니다.</p>
                </div>
            );
        }

        return (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200">
                {/* 헤더 */}
                <button
                    type="button"
                    onClick={() => setIsCollapsed((prev) => !prev)}
                    className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors rounded-t-xl"
                    aria-expanded={!isCollapsed}
                    aria-controls="version-history-content"
                >
                    <div className="flex items-center gap-3">
                        <Clock className="w-5 h-5 text-slate-400" />
                        <h3 className="text-lg font-semibold text-slate-900">버전 히스토리</h3>
                        <Badge variant="secondary" size="sm">
                            {versions.length}개
                        </Badge>
                    </div>
                    {isCollapsed ? (
                        <CaretDown className="w-5 h-5 text-slate-400" />
                    ) : (
                        <CaretUp className="w-5 h-5 text-slate-400" />
                    )}
                </button>

                {/* 버전 목록 */}
                {!isCollapsed && (
                    <div
                        id="version-history-content"
                        className="border-t border-slate-100 divide-y divide-slate-100"
                        role="list"
                        aria-label="버전 목록"
                    >
                        {sortedVersions.map((version) => (
                            <VersionItem
                                key={version.version}
                                version={version}
                                isCurrent={version.version === currentVersion}
                                isExpanded={expandedVersion === version.version}
                                onToggleExpand={() => handleToggleExpand(version.version)}
                                onPreview={() => onPreview(version)}
                                onRestore={() => onRestore(version)}
                            />
                        ))}
                    </div>
                )}
            </div>
        );
    }
);

TemplateVersionHistory.displayName = 'TemplateVersionHistory';
