import { ArrowUpRight, BarChart3, Bell, CheckCircle2, Menu, MoreVertical, Search, Users } from 'lucide-react';
import React from 'react';

// Design System: HR Nexus - Pure Light Theme
// Generated based on d:\cb-hr-gpt\DESIGN.md

const LightDashboard = () => {
    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex">
            {/* Sidebar - Soft Gray Background, Right Border */}
            {/* Sidebar - Soft Gray Background, Right Border */}
            <Sidebar />

            {/* Main Content Area - White Surface */}
            <main className="flex-1 flex flex-col bg-white">
                {/* Topbar */}
                <header className="h-16 border-b border-slate-200 flex items-center justify-between px-8 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
                    <div className="flex items-center text-sm text-slate-500">
                        <span className="hover:text-primary cursor-pointer transition-colors">Home</span>
                        <span className="mx-2">/</span>
                        <span className="font-medium text-slate-900">Dashboard</span>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search employees..."
                                className="pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                            />
                        </div>
                        <button
                            aria-label="Notifications"
                            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors relative"
                        >
                            <Bell size={20} />
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
                        </button>
                    </div>
                </header>

                {/* Dashboard Content - Generous Padding */}
                <div className="flex-1 overflow-y-auto p-8">
                    <div className="max-w-7xl mx-auto space-y-8">
                        {/* Greeting */}
                        <div className="flex justify-between items-end">
                            <div>
                                <h1 className="text-2xl font-bold text-slate-900 mb-2">Welcome back, Alex</h1>
                                <p className="text-slate-500">Here's what's happening with your organization today.</p>
                            </div>
                            <button className="px-5 py-2.5 bg-primary hover:bg-primary/90 text-white text-sm font-medium rounded-md shadow-sm hover:shadow-md transition-all flex items-center gap-2">
                                <ArrowUpRight size={18} />
                                Generate Report
                            </button>
                        </div>

                        {/* Stats Grid - Clean Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            <StatCard title="Total Employees" value="1,284" trend="+12%" positive />
                            <StatCard title="Onboarding" value="23" trend="Active" neutral />
                            <StatCard title="Pending Reviews" value="48" trend="-5%" positive />
                            <StatCard title="Avg. Performance" value="4.2" trend="+0.3" positive />
                        </div>

                        {/* Main Sections */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* Recent Activity - 2 Cols */}
                            <div className="lg:col-span-2 space-y-6">
                                <div className="bg-white rounded-xl border border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.04)] overflow-hidden">
                                    <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                                        <h2 className="font-semibold text-slate-800">Pending Evaluations</h2>
                                        <button className="text-sm text-primary font-medium hover:text-primary/80">
                                            View All
                                        </button>
                                    </div>
                                    <div className="divide-y divide-slate-100">
                                        {[1, 2, 3, 4].map((i) => (
                                            <div
                                                key={i}
                                                className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer group"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div
                                                        className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                                                            i % 2 === 0
                                                                ? 'bg-primary/10 text-primary'
                                                                : 'bg-purple-50 text-purple-600'
                                                        }`}
                                                    >
                                                        {i % 2 === 0 ? 'JD' : 'SM'}
                                                    </div>
                                                    <div>
                                                        <div className="text-sm font-medium text-slate-900 group-hover:text-primary transition-colors">
                                                            Jane Doe
                                                        </div>
                                                        <div className="text-xs text-slate-500">
                                                            Engineering • Senior Dev
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <div className="text-right">
                                                        <div className="text-xs font-semibold text-orange-600 bg-orange-50 px-2 py-1 rounded-full">
                                                            Due Today
                                                        </div>
                                                    </div>
                                                    <MoreVertical
                                                        size={16}
                                                        className="text-slate-300 hover:text-slate-600"
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Recruitment Funnel - 1 Col */}
                            <div className="space-y-6">
                                <div className="bg-white rounded-xl border border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.04)] p-6">
                                    <h2 className="font-semibold text-slate-800 mb-6">Department Headcount</h2>
                                    <div className="space-y-4">
                                        <ProgressRow label="Engineering" value={78} color="bg-primary" />
                                        <ProgressRow label="Marketing" value={64} color="bg-primary/80" />
                                        <ProgressRow label="Sales" value={92} color="bg-primary/60" />
                                        <ProgressRow label="HR & Admin" value={45} color="bg-primary/40" />
                                    </div>
                                    <div className="mt-8 pt-6 border-t border-slate-100 text-center">
                                        <button className="text-sm text-slate-500 hover:text-slate-800 font-medium">
                                            Download Full Report
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

// Helper Components
const NavItem = ({ icon, label, active = false }: { icon: React.ReactNode; label: string; active?: boolean }) => (
    <div
        className={`flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-all group ${
            active
                ? 'bg-primary/10 text-primary shadow-sm border border-primary/20'
                : 'text-slate-600 hover:bg-white hover:shadow-sm hover:text-slate-900'
        }`}
    >
        <div className={active ? 'opacity-100' : 'opacity-70 group-hover:opacity-100'}>{icon}</div>
        <span className="font-medium text-sm">{label}</span>
    </div>
);

const StatCard = ({ title, value, trend, positive, neutral }: any) => (
    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-[0_2px_4px_rgba(0,0,0,0.02)] hover:shadow-[0_4px_12px_rgba(37,99,235,0.08)] hover:-translate-y-1 transition-all duration-300 cursor-pointer group">
        <div className="text-sm text-slate-500 mb-2 font-medium">{title}</div>
        <div className="flex items-end justify-between">
            <div className="text-3xl font-bold text-slate-900 tracking-tight">{value}</div>
            {neutral ? (
                <div className="text-xs font-medium px-2 py-1 rounded bg-slate-100 text-slate-600">{trend}</div>
            ) : (
                <div
                    className={`text-xs font-medium px-2 py-1 rounded flex items-center gap-1 ${
                        positive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
                    }`}
                >
                    {positive ? '↑' : '↓'} {trend}
                </div>
            )}
        </div>
    </div>
);

const ProgressRow = ({ label, value, color }: any) => (
    <div>
        <div className="flex justify-between text-xs mb-1">
            <span className="font-medium text-slate-700">{label}</span>
            <span className="text-slate-500">{value}%</span>
        </div>
        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
            <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }}></div>
        </div>
    </div>
);

export default LightDashboard;

const Sidebar = () => (
    <aside className="w-64 bg-slate-50 border-r border-slate-200 hidden md:flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-slate-200 bg-white">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center mr-3 hover:shadow-lg hover:shadow-primary/30 transition-shadow cursor-pointer">
                <span className="text-white font-bold text-lg">N</span>
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-900">Nexus HR</span>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 px-2 mt-4">
                Main Menu
            </div>

            <NavItem icon={<BarChart3 size={20} />} label="Dashboard" active />
            <NavItem icon={<Users size={20} />} label="Organization" />
            <NavItem icon={<CheckCircle2 size={20} />} label="Evaluation" />
            <NavItem icon={<Search size={20} />} label="KPI Library" />

            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4 px-2 mt-8">Settings</div>
            <NavItem icon={<Bell size={20} />} label="Notifications" />
            <NavItem icon={<Menu size={20} />} label="System" />
        </nav>

        <div className="p-4 border-t border-slate-200 bg-white">
            <div className="flex items-center gap-3 cursor-pointer hover:bg-slate-50 p-2 rounded-lg transition-colors">
                <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden border border-slate-300">
                    <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" />
                </div>
                <div>
                    <div className="text-sm font-medium text-slate-900">Alex Morgan</div>
                    <div className="text-xs text-slate-500">HR Admin</div>
                </div>
            </div>
        </div>
    </aside>
);
