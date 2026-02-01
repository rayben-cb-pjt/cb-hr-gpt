import { Bell, Gear, Info, ShieldCheck, Sun, User, UserCheck } from '@phosphor-icons/react';
import { useState } from 'react';
import { useRole } from '../contexts/RoleContext';
import { AccessApprovalSettings } from './settings/AccessApprovalSettings';
import { AppearanceSettings } from './settings/AppearanceSettings';
import { NotificationSettings } from './settings/NotificationSettings';
import { ProfileSettings } from './settings/ProfileSettings';
import { SecuritySettings } from './settings/SecuritySettings';

const SettingsPage = () => {
    const [activeTab, setActiveTab] = useState('프로필');
    const { canApproveAccess } = useRole();
    const settingsTabs: { id: string; label: string; icon: React.ElementType }[] = [
        { id: '프로필', label: '프로필', icon: User },
        { id: '알림', label: '알림 및 일정', icon: Bell },
        { id: '화면', label: '화면 설정', icon: Sun },
        { id: '보안', label: '보안 및 계정', icon: ShieldCheck },
        ...(canApproveAccess ? [{ id: '승인', label: '승인 관리', icon: UserCheck }] : []),
    ];

    const renderContent = () => {
        switch (activeTab) {
            case '프로필':
                return <ProfileSettings />;
            case '보안':
                return <SecuritySettings />;
            case '알림':
                return <NotificationSettings />;
            case '화면':
                return <AppearanceSettings />;
            case '승인':
                return <AccessApprovalSettings />;
            default:
                return <ProfileSettings />;
        }
    };

    return (
        <>
            <div className="relative overflow-hidden flex flex-col sm:flex-row items-center justify-between mb-4 gap-4 bg-white/50 backdrop-blur-xl border border-white/60 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all duration-300 group">
                <div className="flex-1 relative z-10">
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl lg:text-3xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
                            설정
                        </h1>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400 font-medium mt-2 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                        계정 정보 및 환경 설정을 관리합니다.
                    </p>
                </div>

                {/* Hero Icon Watermark */}
                <div className="absolute right-10 top-1/2 -translate-y-1/2 opacity-5 pointer-events-none -rotate-12 hidden lg:block">
                    <Gear className="w-64 h-64 text-primary" weight="duotone" />
                </div>
            </div>
            <div className="flex flex-col lg:flex-row gap-8 items-start">
                <div className="w-full lg:w-1/4">
                    <div className="bg-white dark:bg-slate-800 p-3 rounded-xl shadow-sm dark:shadow-slate-900/50 border border-slate-200 dark:border-slate-700 sticky top-8">
                        <nav className="space-y-1">
                            {settingsTabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`w-full flex items-center px-4 py-3 text-sm font-bold rounded-lg text-left transition-all ${activeTab === tab.id ? 'bg-primary/10 text-primary' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-slate-200'}`}
                                >
                                    <tab.icon
                                        className={`w-5 h-5 mr-3 ${activeTab === tab.id ? 'text-primary' : 'text-slate-400'}`}
                                        weight={activeTab === tab.id ? 'fill' : 'regular'}
                                    />
                                    {tab.label}
                                </button>
                            ))}
                        </nav>
                        <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-700 px-4">
                            <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Support</p>
                            <button className="text-sm text-slate-600 dark:text-slate-400 hover:text-primary flex items-center mb-2">
                                <Info className="w-4 h-4 mr-2" weight="regular" /> 도움말 센터
                            </button>
                        </div>
                    </div>
                </div>
                <div className="w-full lg:w-3/4">{renderContent()}</div>
            </div>
        </>
    );
};

export default SettingsPage;
