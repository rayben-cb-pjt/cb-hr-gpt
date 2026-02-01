import { SlideIn } from '@/components/common/animations';
import { CheckCircle, FileText, UsersThree } from '@phosphor-icons/react';
import React, { memo, useMemo, useState } from 'react';
import { EvaluationTemplate, Team } from '../../constants';

// 질문 섹션 컴포넌트
interface QuestionSectionProps {
    icon: React.ReactNode;
    question: string;
    isActive: boolean;
    isCompleted: boolean;
    children: React.ReactNode;
}

export const QuestionSection = memo(({ icon, question, isActive, isCompleted, children }: QuestionSectionProps) => (
    <div
        className={`transition-all duration-300 ${
            isActive ? 'opacity-100' : isCompleted ? 'opacity-70' : 'opacity-40 pointer-events-none'
        }`}
    >
        <div className="flex items-start gap-3 mb-3">
            <div
                className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    isCompleted
                        ? 'bg-green-100 text-green-600'
                        : isActive
                          ? 'bg-primary/10 text-primary'
                          : 'bg-slate-100 text-slate-400'
                }`}
            >
                {isCompleted ? <CheckCircle weight="fill" className="w-5 h-5" /> : icon}
            </div>
            <div className="flex-1">
                <p className="text-sm font-medium text-slate-700 pt-1">{question}</p>
            </div>
        </div>
        <SlideIn direction="up" delay={isActive && !isCompleted ? 300 : 0}>
            <div className="ml-11">{children}</div>
        </SlideIn>
    </div>
));
QuestionSection.displayName = 'QuestionSection';

// 평가 유형 선택 버튼
interface EvaluationTypeButtonProps {
    type: string;
    icon: React.ReactNode;
    isSelected: boolean;
    onClick: () => void;
}

export const EvaluationTypeButton = memo(({ type, icon, isSelected, onClick }: EvaluationTypeButtonProps) => (
    <button
        onClick={onClick}
        className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
            isSelected
                ? 'border-primary bg-primary/5 text-primary'
                : 'border-slate-200 hover:border-slate-300 text-slate-600'
        }`}
    >
        {icon}
        <span className="text-sm font-medium">{type}</span>
    </button>
));
EvaluationTypeButton.displayName = 'EvaluationTypeButton';

// 요약 패널
interface SummaryPanelProps {
    evaluationType: string;
    period: string;
    startDate: string;
    endDate: string;
    templateName: string | null;
    targetCount: number;
}

export const SummaryPanel = memo(
    ({ evaluationType, period, startDate, endDate, templateName, targetCount }: SummaryPanelProps) => (
        <div className="bg-slate-50 rounded-xl p-4 space-y-3">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">요약</h3>
            <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                    <span className="text-slate-500">평가 유형</span>
                    <span className="font-medium text-slate-700">{evaluationType || '-'}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-slate-500">기간</span>
                    <span className="font-medium text-slate-700">{period || '-'}</span>
                </div>
                {startDate && (
                    <div className="flex justify-between">
                        <span className="text-slate-500">시작일</span>
                        <span className="font-medium text-slate-700">{startDate}</span>
                    </div>
                )}
                {endDate && (
                    <div className="flex justify-between">
                        <span className="text-slate-500">종료일</span>
                        <span className="font-medium text-slate-700">{endDate}</span>
                    </div>
                )}
                <div className="flex justify-between">
                    <span className="text-slate-500">템플릿</span>
                    <span className="font-medium text-slate-700">{templateName || '-'}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-slate-500">대상자</span>
                    <span className="font-medium text-slate-700">{targetCount > 0 ? `${targetCount}명` : '-'}</span>
                </div>
            </div>
        </div>
    )
);
SummaryPanel.displayName = 'SummaryPanel';

// 기간 선택 칩
interface PeriodChipProps {
    label: string;
    isSelected: boolean;
    onClick: () => void;
}

export const PeriodChip = memo(({ label, isSelected, onClick }: PeriodChipProps) => (
    <button
        onClick={onClick}
        className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
            isSelected ? 'bg-primary text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
        }`}
    >
        {label}
    </button>
));
PeriodChip.displayName = 'PeriodChip';

// 템플릿 미니 카드
interface TemplateMiniCardProps {
    template: EvaluationTemplate;
    isSelected: boolean;
    onClick: () => void;
}

export const TemplateMiniCard = memo(({ template, isSelected, onClick }: TemplateMiniCardProps) => (
    <button
        onClick={onClick}
        className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
            isSelected ? 'border-primary bg-primary/5' : 'border-slate-200 hover:border-slate-300'
        }`}
    >
        <div className="flex items-center gap-2">
            <FileText className={`w-5 h-5 ${isSelected ? 'text-primary' : 'text-slate-400'}`} />
            <span className={`text-sm font-medium ${isSelected ? 'text-primary' : 'text-slate-700'}`}>
                {template.name}
            </span>
        </div>
        <p className="text-xs text-slate-500 mt-1 line-clamp-1">{template.type}</p>
    </button>
));
TemplateMiniCard.displayName = 'TemplateMiniCard';

// 대상자 선택 (전체/팀별/개인 탭 UI)
type SelectionMode = 'all' | 'team' | 'individual';

/** 팀 멤버 정보 */
interface TeamMemberInfo {
    name: string;
    role: string;
    teamName: string;
    teamId: string;
}

/**
 * 팀에서 활성 멤버들을 추출하는 헬퍼 함수
 * 중첩 콜백 문제를 해결하기 위해 분리
 */
function extractActiveMembersFromTeam(team: Team): TeamMemberInfo[] {
    const members: TeamMemberInfo[] = [];
    const teamId = String(team.id);

    // 팀의 직접 멤버
    const directMembers = team.members ?? [];
    for (const m of directMembers) {
        if (m.status === 'active' || m.status === 'intern') {
            members.push({ name: m.name, role: m.role, teamName: team.name, teamId });
        }
    }

    // 파트의 멤버
    const parts = team.parts ?? [];
    for (const part of parts) {
        const partMembers = part.members ?? [];
        for (const m of partMembers) {
            if (m.status === 'active' || m.status === 'intern') {
                members.push({ name: m.name, role: m.role, teamName: team.name, teamId });
            }
        }
    }

    return members;
}

/**
 * 모든 팀에서 활성 멤버들을 추출
 */
function extractAllActiveMembers(teams: Team[]): TeamMemberInfo[] {
    return teams.flatMap(extractActiveMembersFromTeam);
}

// 선택 모드 옵션 버튼
interface ModeOptionButtonProps {
    type: SelectionMode;
    label: string;
    icon: React.ReactNode;
    description: string;
    isSelected: boolean;
    onClick: () => void;
}

const ModeOptionButton = memo(({ label, icon, description, isSelected, onClick }: ModeOptionButtonProps) => (
    <button
        onClick={onClick}
        className={`p-3 rounded-xl border-2 text-left transition-all ${
            isSelected ? 'border-primary bg-primary/5 shadow-sm' : 'border-slate-200 hover:border-slate-300 bg-white'
        }`}
    >
        <div className={`mb-1 ${isSelected ? 'text-primary' : 'text-slate-400'}`}>{icon}</div>
        <div className={`font-semibold text-sm ${isSelected ? 'text-primary' : 'text-slate-700'}`}>{label}</div>
        <p className="text-xs text-slate-500 mt-0.5">{description}</p>
    </button>
));
ModeOptionButton.displayName = 'ModeOptionButton';

// 팀 선택 버튼
interface TeamSelectButtonProps {
    team: Team;
    memberCount: number;
    state: { checked: boolean; indeterminate: boolean; disabled: boolean };
    onClick: () => void;
}

const TeamSelectButton = memo(({ team, memberCount, state, onClick }: TeamSelectButtonProps) => (
    <button
        onClick={onClick}
        className={`px-3 py-2 rounded-lg text-sm font-medium transition-all text-left ${
            state.checked
                ? 'bg-primary text-white'
                : state.indeterminate
                  ? 'bg-amber-100 text-amber-700 border border-amber-300'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
        }`}
    >
        {team.name} ({memberCount}명)
    </button>
));
TeamSelectButton.displayName = 'TeamSelectButton';

// 멤버 선택 버튼
interface MemberSelectButtonProps {
    member: TeamMemberInfo;
    isSelected: boolean;
    onClick: () => void;
}

const MemberSelectButton = memo(({ member, isSelected, onClick }: MemberSelectButtonProps) => (
    <button
        onClick={onClick}
        className={`px-3 py-2 rounded-lg text-left transition-all ${
            isSelected ? 'bg-primary text-white' : 'bg-slate-50 hover:bg-slate-100 border border-slate-200'
        }`}
    >
        <div className="truncate text-sm font-medium">{member.name}</div>
        <div className={`text-xs truncate ${isSelected ? 'text-white/70' : 'text-slate-500'}`}>{member.teamName}</div>
    </button>
));
MemberSelectButton.displayName = 'MemberSelectButton';

interface TeamSelectorProps {
    teams: Team[];
    selectedMemberCount: number;
    onToggleGroup: (team: Team) => void;
    onToggleMember?: (memberName: string) => void;
    getGroupSelectionState: (team: Team) => { checked: boolean; indeterminate: boolean; disabled: boolean };
    selectedMembers?: Set<string>;
    onSelectAll?: () => void;
}

export const TeamSelector = memo(
    ({
        teams,
        selectedMemberCount,
        onToggleGroup,
        onToggleMember,
        getGroupSelectionState,
        selectedMembers,
        onSelectAll,
    }: TeamSelectorProps) => {
        const [mode, setMode] = useState<SelectionMode>('individual');

        // 모든 팀의 활성 멤버들을 모아서 정리
        const allMembers = useMemo(() => extractAllActiveMembers(teams), [teams]);

        const handleModeChange = (newMode: SelectionMode) => {
            setMode(newMode);
            if (newMode === 'all' && onSelectAll) {
                // 전체 선택 모드 - 모든 팀 선택
                teams.forEach((team) => {
                    const state = getGroupSelectionState(team);
                    if (!state.checked) onToggleGroup(team);
                });
            }
        };

        const modeOptions = [
            { type: 'all' as const, label: '전체', icon: <UsersThree className="w-6 h-6" />, description: '모든 구성원을 대상으로 평가합니다.' },
            { type: 'team' as const, label: '팀별', icon: <FileText className="w-6 h-6" />, description: '선택한 팀의 구성원만 평가합니다.' },
            { type: 'individual' as const, label: '개인', icon: <CheckCircle className="w-6 h-6" />, description: '특정 개인만 선택하여 평가합니다.' },
        ];

        return (
            <div className="space-y-4">
                {/* 선택 모드 탭 */}
                <div className="grid grid-cols-3 gap-3">
                    {modeOptions.map((option) => (
                        <ModeOptionButton
                            key={option.type}
                            type={option.type}
                            label={option.label}
                            icon={option.icon}
                            description={option.description}
                            isSelected={mode === option.type}
                            onClick={() => handleModeChange(option.type)}
                        />
                    ))}
                </div>

                {/* 팀별 선택 */}
                {mode === 'team' && teams.length > 0 && (
                    <div className="bg-white border border-slate-200 rounded-xl p-4">
                        <h4 className="font-semibold text-sm text-slate-700 mb-3">팀 선택</h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                            {teams.map((team) => (
                                <TeamSelectButton
                                    key={team.id}
                                    team={team}
                                    memberCount={allMembers.filter((m) => m.teamId === String(team.id)).length}
                                    state={getGroupSelectionState(team)}
                                    onClick={() => onToggleGroup(team)}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* 개인별 선택 */}
                {mode === 'individual' && allMembers.length > 0 && (
                    <div className="bg-white border border-slate-200 rounded-xl p-4 max-h-48 overflow-y-auto">
                        <h4 className="font-semibold text-sm text-slate-700 mb-3">구성원 선택</h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                            {allMembers.map((member) => (
                                <MemberSelectButton
                                    key={member.name}
                                    member={member}
                                    isSelected={selectedMembers?.has(member.name) ?? false}
                                    onClick={() => onToggleMember?.(member.name)}
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* 전체 선택 안내 */}
                {mode === 'all' && (
                    <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 text-center">
                        <p className="text-sm text-primary">
                            모든 구성원 <span className="font-bold">{allMembers.length}명</span>이 평가 대상으로 선택됩니다.
                        </p>
                    </div>
                )}

                {/* 선택 요약 */}
                <div className="bg-slate-50 rounded-lg p-3 text-center">
                    <p className="text-sm text-slate-600">
                        선택된 평가 대상: <span className="font-bold text-primary">{selectedMemberCount}명</span>
                    </p>
                </div>
            </div>
        );
    }
);
TeamSelector.displayName = 'TeamSelector';
