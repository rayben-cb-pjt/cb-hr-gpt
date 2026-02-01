import { Buildings, DotsThree, PencilSimple } from '@phosphor-icons/react';
import { memo } from 'react';
import { Headquarter } from '../../constants';
import { getDisplayAvatarUrl } from '../../utils/avatarUtils';
import { Avatar, Dropdown, DropdownItem } from '../common';

interface OrganizationPageHeaderProps {
    subtitle?: string | undefined;
    headquarter?: Headquarter | undefined;
    onEditHeadquarter?: (() => void) | undefined;
    canManageHeadquarterLead?: boolean;
}

export const OrganizationPageHeader = memo(
    ({ subtitle, headquarter, onEditHeadquarter, canManageHeadquarterLead }: OrganizationPageHeaderProps) => {
        // 본부 정보가 없으면 기존 헤더 렌더링
        if (!headquarter) {
            return (
                <div className="flex flex-col sm:flex-row items-center justify-between mb-4 gap-4 bg-white/50 backdrop-blur-xl border border-white/60 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all duration-300 group">
                    <div className="flex-1">
                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl lg:text-3xl font-black tracking-tight text-slate-900 flex items-center gap-2">
                                조직 관리
                            </h1>
                        </div>
                        <p className="text-slate-500 font-medium mt-2 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                            {subtitle || '조직도 및 인원 현황을 한눈에 확인하고 관리하세요.'}
                        </p>
                    </div>
                </div>
            );
        }

        // 본부 정보가 있으면 통합 헤더 렌더링
        return (
            <div className="relative overflow-hidden flex flex-col md:flex-row md:items-center md:justify-between mb-4 gap-6 bg-white/50 backdrop-blur-xl border border-white/60 p-6 md:px-8 rounded-3xl shadow-sm hover:shadow-md transition-all duration-300 group">
                {/* 좌측: 타이틀 영역 */}
                <div className="flex-1 relative z-10">
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl lg:text-3xl font-black tracking-tight text-slate-900 flex items-center gap-2">
                            {headquarter.name}
                        </h1>
                    </div>
                    <p className="text-slate-500 font-medium mt-2 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                        {subtitle || '조직도 및 인원 현황을 한눈에 확인하고 관리하세요.'}
                    </p>
                </div>

                {/* 우측: 본부장 정보 및 액션 */}
                <div className="flex items-center gap-4 pl-4 md:pl-0 md:border-l-0 border-l border-slate-200">
                    {headquarter.leader ? (
                        <div className="flex items-center gap-3">
                            <Avatar
                                src={getDisplayAvatarUrl(
                                    headquarter.leader.name,
                                    headquarter.leader.avatar,
                                    headquarter.leader.email
                                )}
                                alt={`${headquarter.leader.name} avatar`}
                                fallback={headquarter.leader.name}
                                className="w-10 h-10 md:w-12 md:h-12 rounded-full shadow-sm ring-2 ring-white"
                            />
                            <div className="flex flex-col">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs md:text-sm font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded-full">
                                        본부장
                                    </span>
                                    <span className="text-sm md:text-base font-bold text-slate-800">
                                        {headquarter.leader.name}
                                    </span>
                                </div>
                                <p className="text-xs text-slate-500 ml-1">{headquarter.leader.email}</p>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200 border-dashed">
                                <span className="text-slate-400 text-lg">?</span>
                            </div>
                            <div className="flex flex-col">
                                <p className="text-sm font-semibold text-amber-600">본부장 공석</p>
                                {onEditHeadquarter && (
                                    <button
                                        onClick={onEditHeadquarter}
                                        className="text-xs text-primary hover:underline text-left"
                                    >
                                        본부장 임명하기
                                    </button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* 수정 메뉴 */}
                    {canManageHeadquarterLead && onEditHeadquarter && (
                        <div className="ml-2">
                            <Dropdown
                                trigger={
                                    <button
                                        className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
                                        aria-label="본부 옵션"
                                    >
                                        <DotsThree className="w-6 h-6" weight="bold" />
                                    </button>
                                }
                            >
                                <DropdownItem onClick={onEditHeadquarter}>
                                    <PencilSimple className="w-4 h-4 mr-2" weight="regular" /> 본부 및 본부장 정보 수정
                                </DropdownItem>
                            </Dropdown>
                        </div>
                    )}
                </div>

                {/* Hero Icon Watermark */}
                <div className="absolute right-10 top-1/2 -translate-y-1/2 opacity-5 pointer-events-none -rotate-12 hidden lg:block">
                    <Buildings className="w-64 h-64 text-primary" weight="duotone" />
                </div>
            </div>
        );
    }
);

OrganizationPageHeader.displayName = 'OrganizationPageHeader';
