import { Books, Buildings, ClipboardText, Gear, SignOut, SquaresFour } from '@phosphor-icons/react';
import React, { memo, useCallback, useMemo } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useRole } from '../../contexts/RoleContext';
import { getDisplayAvatarUrl } from '../../utils/avatarUtils';

export type SidebarPageKey = 'dashboard' | 'organization' | 'evaluation' | 'library' | 'settings';

const NAV_ITEMS: ReadonlyArray<{
    key: SidebarPageKey;
    icon: any; // Phosphor Icon type
    label: string;
    roles: ('SUPER_ADMIN' | 'HQ_LEADER' | 'TEAM_LEADER' | 'USER')[];
}> = [
    { key: 'dashboard', icon: SquaresFour, label: '성과 대시보드', roles: ['SUPER_ADMIN', 'HQ_LEADER', 'TEAM_LEADER'] },
    { key: 'organization', icon: Buildings, label: '조직 관리', roles: ['SUPER_ADMIN', 'HQ_LEADER', 'TEAM_LEADER'] },
    {
        key: 'evaluation',
        icon: ClipboardText,
        label: '평가 관리',
        roles: ['SUPER_ADMIN', 'HQ_LEADER', 'TEAM_LEADER', 'USER'],
    },
    { key: 'library', icon: Books, label: '평가 템플릿', roles: ['SUPER_ADMIN', 'HQ_LEADER', 'TEAM_LEADER'] },
    { key: 'settings', icon: Gear, label: '설정', roles: ['SUPER_ADMIN', 'HQ_LEADER', 'TEAM_LEADER', 'USER'] },
];

interface NavItemProps {
    icon: any;
    label: string;
    active?: boolean;
    onClick: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

const NavItem: React.FC<NavItemProps> = memo(({ icon: IconComponent, label, active = false, onClick }) => (
    <a
        href="#"
        onClick={onClick}
        className={`
            flex items-center px-4 py-3 text-[14px] font-medium rounded-2xl
            transition-all duration-200 group relative overflow-hidden
            ${
                active
                    ? 'bg-primary text-white shadow-lg shadow-primary/25'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-white/50 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-slate-200'
            }
        `
            .trim()
            .replace(/\s+/g, ' ')}
        aria-current={active ? 'page' : undefined}
    >
        {active && <div className="absolute inset-0 bg-white/10"></div>}

        <div
            className={`
             p-1.5 rounded-lg mr-3 transition-transform duration-200
             ${active ? 'bg-white/20' : 'bg-transparent group-hover:scale-110'}
        `}
        >
            <IconComponent
                weight={active ? 'fill' : 'regular'}
                className={`w-5 h-5 ${active ? 'text-white' : 'text-slate-500 dark:text-slate-400 group-hover:text-primary'}`}
            />
        </div>
        <span>{label}</span>
    </a>
));

NavItem.displayName = 'NavItem';

interface SidebarProps {
    isOpen: boolean;
    activePage: SidebarPageKey;
    onNavigate: (pageKey: SidebarPageKey) => void;
}

export const Sidebar: React.FC<SidebarProps> = memo(({ isOpen, activePage, onNavigate }) => {
    const { role } = useRole();
    const { currentUser: authCurrentUser, logout } = useAuth();
    const profileName = authCurrentUser?.displayName || authCurrentUser?.email || 'User';
    const profileSeed = authCurrentUser?.email || profileName;
    const profileAvatar = getDisplayAvatarUrl(profileName, null, profileSeed);

    const navItems = useMemo(() => {
        return NAV_ITEMS.filter((item) => item.roles.includes(role as any));
    }, [role]);

    const handleNavItemClick = useCallback(
        (pageKey: SidebarPageKey) => (e: React.MouseEvent<HTMLAnchorElement>) => {
            e.preventDefault();
            onNavigate(pageKey);
        },
        [onNavigate]
    );

    return (
        <aside
            className={`
                glass-panel flex flex-col
                transition-all duration-500 ease-[cubic-bezier(0.25,0.8,0.25,1)]
                ${isOpen ? 'w-72 m-4 rounded-3xl translate-x-0 opacity-100' : 'w-0 -ml-4 opacity-0 overflow-hidden'}
            `
                .trim()
                .replace(/\s+/g, ' ')}
        >
            <div className="p-8 pb-4 flex items-center gap-3">
                <div className="size-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/30 shrink-0">
                    <SquaresFour weight="fill" className="w-6 h-6" />
                </div>
                <div className={`transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'}`}>
                    <h1 className="text-lg font-black tracking-tight leading-none text-slate-900 dark:text-white">
                        Performance
                    </h1>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">Portal Pro</p>
                </div>
            </div>

            <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto custom-scrollbar" aria-label="메인 네비게이션">
                {navItems.map((item) => (
                    <NavItem
                        key={item.key}
                        icon={item.key === 'dashboard' ? SquaresFour : item.icon}
                        label={item.label}
                        active={activePage === item.key}
                        onClick={handleNavItemClick(item.key)}
                    />
                ))}
            </nav>

            <div className="p-4 mt-auto">
                <div className="glass-panel p-1 rounded-2xl">
                    <div className="flex items-center justify-between p-2 rounded-xl hover:bg-white/40 dark:hover:bg-white/5 transition-colors group">
                        <div className="flex items-center min-w-0 gap-3">
                            <img
                                className="h-9 w-9 rounded-full object-cover ring-2 ring-white dark:ring-slate-700 shadow-sm"
                                src={profileAvatar}
                                alt="User avatar"
                            />
                            <div className="min-w-0">
                                <p className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">
                                    {authCurrentUser?.displayName || 'User'}
                                </p>
                                <p className="text-[10px] text-slate-500 font-medium truncate">
                                    {role === 'SUPER_ADMIN'
                                        ? 'Administrator'
                                        : role === 'HQ_LEADER'
                                          ? 'HQ Leader'
                                          : role === 'TEAM_LEADER'
                                            ? 'Team Leader'
                                            : 'Member'}
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={() => logout()}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all opacity-0 group-hover:opacity-100"
                            title="Sign out"
                        >
                            <SignOut size={18} weight="bold" />
                        </button>
                    </div>
                </div>
            </div>
        </aside>
    );
});

Sidebar.displayName = 'Sidebar';
