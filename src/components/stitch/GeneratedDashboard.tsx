import { Bell, ChevronDown, LayoutDashboard, LogOut, PieChart, Search, Settings, Users } from 'lucide-react';
import { useState } from 'react';

// Design Token: Glassmorphism Utilities
const glassCard = 'bg-white/70 backdrop-blur-xl border border-white/50 shadow-lg shadow-indigo-500/10 rounded-2xl';
const glassInput =
    'bg-white/50 backdrop-blur-md border border-white/30 focus:border-indigo-400/50 focus:ring-2 focus:ring-indigo-400/20 rounded-xl px-4 py-2 outline-none transition-all placeholder-slate-400 text-slate-700';
const navItemActive = 'bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-md shadow-indigo-500/30';
const navItemInactive = 'text-slate-500 hover:bg-white/40 hover:text-indigo-600 transition-colors';

export default function GeneratedDashboard() {
    const [activeTab, setActiveTab] = useState('dashboard');

    return (
        <div className="min-h-screen bg-[#f8f9fa] bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-100/40 via-purple-100/40 to-white text-slate-800 font-sans selection:bg-indigo-100 selection:text-indigo-700 overflow-hidden flex">
            {/* Sidebar */}
            <aside
                className={`w-72 h-screen fixed top-0 left-0 z-50 flex flex-col p-6 ${glassCard} m-4 h-[calc(100vh-2rem)] rounded-3xl border-r-0`}
            >
                <div className="flex items-center gap-3 px-2 mb-10">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-xl shadow-indigo-500/20 shadow-lg">
                        H
                    </div>
                    <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-600">
                        HR Nexus
                    </span>
                </div>

                <nav className="flex-1 space-y-2">
                    {[
                        { id: 'dashboard', icon: LayoutDashboard, label: 'Overview' },
                        { id: 'employees', icon: Users, label: 'Employees' },
                        { id: 'analytics', icon: PieChart, label: 'Analytics' },
                        { id: 'settings', icon: Settings, label: 'Settings' },
                    ].map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 ${
                                activeTab === item.id ? navItemActive : navItemInactive
                            }`}
                        >
                            <item.icon size={20} className={activeTab === item.id ? 'text-white' : 'opacity-70'} />
                            {item.label}
                        </button>
                    ))}
                </nav>

                <div className="pt-6 border-t border-slate-200/60">
                    <button
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors`}
                    >
                        <LogOut size={20} />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 ml-80 p-8 h-screen overflow-y-auto w-full">
                {/* Header */}
                <header className="flex justify-between items-center mb-10">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-800 mb-1">Welcome back, Alex</h1>
                        <p className="text-slate-500 text-sm">Here's what's happening with your team today.</p>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="relative group">
                            <Search
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors"
                                size={18}
                            />
                            <input
                                type="text"
                                placeholder="Search anything..."
                                className={`${glassInput} pl-10 w-64 focus:w-80 transition-all duration-300`}
                            />
                        </div>

                        <button
                            aria-label="Notifications"
                            className="relative w-10 h-10 flex items-center justify-center rounded-xl bg-white/60 hover:bg-white text-slate-600 hover:text-indigo-600 transition-all border border-white/40 shadow-sm"
                        >
                            <Bell size={20} />
                            <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                        </button>

                        <div className="flex items-center gap-3 pl-6 border-l border-slate-200/60">
                            <div className="text-right hidden md:block">
                                <p className="text-sm font-semibold text-slate-700">Alex Morgan</p>
                                <p className="text-xs text-slate-500">HR Manager</p>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-400 to-purple-400 p-[2px] cursor-pointer shadow-md shadow-indigo-500/20">
                                <img
                                    src="https://api.dicebear.com/7.x/avataaars/svg?seed=Alex"
                                    alt="Profile"
                                    className="w-full h-full rounded-full bg-white object-cover"
                                />
                            </div>
                            <ChevronDown size={16} className="text-slate-400" />
                        </div>
                    </div>
                </header>

                {/* Dashboard Grid */}
                <div className="grid grid-cols-12 gap-6">
                    {/* Stats Cards */}
                    {[
                        { title: 'Total Employees', value: '1,284', change: '+12%', trend: 'up' },
                        { title: 'Pending Reviews', value: '38', change: '-5', trend: 'down' },
                        { title: 'Team Satisfaction', value: '4.8/5', change: '+0.2', trend: 'up' },
                    ].map((stat, i) => (
                        <div
                            key={i}
                            className={`col-span-4 p-6 ${glassCard} hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300 group`}
                        >
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-slate-500 text-sm font-medium">{stat.title}</h3>
                                <span
                                    className={`text-xs font-semibold px-2 py-1 rounded-full ${
                                        stat.trend === 'up'
                                            ? 'bg-emerald-100 text-emerald-600'
                                            : 'bg-amber-100 text-amber-600'
                                    }`}
                                >
                                    {stat.change}
                                </span>
                            </div>
                            <p className="text-4xl font-bold text-slate-800 group-hover:bg-clip-text group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-indigo-600 group-hover:to-violet-600 transition-all">
                                {stat.value}
                            </p>
                        </div>
                    ))}

                    {/* Main Chart Area */}
                    <div className={`col-span-8 p-6 ${glassCard} min-h-[320px]`}>
                        <div className="flex justify-between items-center mb-8">
                            <h3 className="text-lg font-bold text-slate-800">Performance Trends</h3>
                            <select
                                aria-label="Timeframe"
                                className={`bg-transparent text-sm text-slate-500 outline-none cursor-pointer hover:text-indigo-600`}
                            >
                                <option>This Year</option>
                                <option>Last Year</option>
                            </select>
                        </div>
                        {/* Mock Chart Visualization */}
                        <div className="w-full h-64 flex items-end justify-between gap-2 px-4">
                            {[40, 65, 45, 80, 55, 90, 70, 85, 60, 75, 50, 95].map((h, i) => (
                                <div key={i} className="w-full relative group">
                                    <div
                                        className="w-full bg-gradient-to-t from-indigo-500/10 to-indigo-500/30 rounded-t-lg transition-all duration-500 group-hover:from-indigo-500 group-hover:to-violet-500"
                                        style={{ height: `${h}%` }}
                                    ></div>
                                    <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs py-1 px-2 rounded shadow-lg transition-opacity whitespace-nowrap z-10">
                                        Value: {h}%
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Recent Activity */}
                    <div className={`col-span-4 p-6 ${glassCard}`}>
                        <h3 className="text-lg font-bold text-slate-800 mb-6">Recent Activity</h3>
                        <div className="space-y-6">
                            {[
                                {
                                    user: 'Sarah Wilson',
                                    action: 'completed review for',
                                    target: 'Design Team',
                                    time: '2h ago',
                                },
                                { user: 'Mike Chen', action: 'updated policy', target: 'Remote Work', time: '4h ago' },
                                { user: 'Emma Davis', action: 'onboarded', target: 'New Developer', time: '5h ago' },
                                { user: 'System', action: 'backup completed', target: 'Daily Sync', time: '8h ago' },
                            ].map((activity, i) => (
                                <div key={i} className="flex items-start gap-3">
                                    <div className="w-2 h-2 mt-2 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.5)]"></div>
                                    <div>
                                        <p className="text-sm text-slate-600">
                                            <span className="font-semibold text-slate-800">{activity.user}</span>{' '}
                                            {activity.action}{' '}
                                            <span className="font-medium text-indigo-600">{activity.target}</span>
                                        </p>
                                        <p className="text-xs text-slate-400 mt-1">{activity.time}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button className="w-full mt-6 py-2.5 rounded-xl border border-indigo-100 text-indigo-600 text-sm font-medium hover:bg-indigo-50 transition-colors">
                            View All History
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
}
