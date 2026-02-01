import { Briefcase, ChevronRight, Filter, Mail, MapPin, Phone, Search, Users } from 'lucide-react';

const LightEmployees = () => {
    return (
        <div className="flex-1 bg-white flex flex-col h-full font-sans">
            {/* Header */}
            <div className="border-b border-slate-200 px-8 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Employees</h1>
                    <p className="text-slate-500 mt-1">Manage your team members and their roles.</p>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 text-sm font-medium transition-colors">
                        Export CSV
                    </button>
                    <button className="px-4 py-2 bg-primary hover:bg-primary/90 text-white rounded-lg text-sm font-medium shadow-sm flex items-center gap-2 transition-colors">
                        <Users size={16} />
                        Add Employee
                    </button>
                </div>
            </div>

            {/* Toolbar */}
            <div className="bg-slate-50 px-8 py-4 border-b border-slate-200 flex items-center gap-4">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by name, role, or ID..."
                        className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    />
                </div>
                <button
                    aria-label="Filter"
                    className="p-2 bg-white border border-slate-200 rounded-lg text-slate-600 hover:text-primary transition-colors"
                >
                    <Filter size={18} />
                </button>
                <div className="h-6 w-px bg-slate-200 mx-2"></div>
                <div className="flex gap-2">
                    <span className="text-sm font-medium text-slate-500">View:</span>
                    <button className="text-sm font-bold text-primary bg-primary/10 px-3 rounded">List</button>
                    <button className="text-sm font-medium text-slate-600 hover:bg-slate-100 px-3 rounded transition-colors">
                        Grid
                    </button>
                </div>
            </div>

            {/* Table */}
            <EmployeeTable />

            {/* Pagination */}
            <div className="px-8 py-4 border-t border-slate-200 flex items-center justify-between bg-white">
                <div className="text-sm text-slate-500">
                    Showing <span className="font-medium text-slate-900">1</span> to{' '}
                    <span className="font-medium text-slate-900">6</span> of{' '}
                    <span className="font-medium text-slate-900">1,284</span> results
                </div>
                <div className="flex gap-2">
                    <button className="px-3 py-1 border border-slate-200 rounded text-sm text-slate-500 hover:bg-slate-50 disabled:opacity-50">
                        Previous
                    </button>
                    <button className="px-3 py-1 border border-slate-200 rounded text-sm text-slate-500 hover:bg-slate-50">
                        Next
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LightEmployees;

const EmployeeTable = () => (
    <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 sticky top-0 z-10">
                <tr>
                    <th className="px-8 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                        Employee
                    </th>
                    <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                        Role
                    </th>
                    <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                        Department
                    </th>
                    <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                        Status
                    </th>
                    <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                        Contact
                    </th>
                    <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200 text-right">
                        Actions
                    </th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                    <tr key={i} className="hover:bg-slate-50/80 transition-colors group">
                        <td className="px-8 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-slate-200 overflow-hidden">
                                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i}`} alt="Avatar" />
                                </div>
                                <div>
                                    <div className="text-sm font-medium text-slate-900">Sarah Connor</div>
                                    <div className="text-xs text-slate-500">ID: #EMP-00{i}</div>
                                </div>
                            </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-2 text-slate-700 text-sm">
                                <Briefcase size={14} className="text-slate-400" />
                                Product Designer
                            </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-slate-600 bg-slate-100 inline-block px-2 py-1 rounded">
                                Design Team
                            </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1.5"></span>
                                Active
                            </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex gap-2">
                                <button
                                    aria-label="Email"
                                    className="p-1.5 text-slate-400 hover:text-primary hover:bg-primary/10 rounded transition-colors"
                                >
                                    <Mail size={16} />
                                </button>
                                <button
                                    aria-label="Call"
                                    className="p-1.5 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded transition-colors"
                                >
                                    <Phone size={16} />
                                </button>
                                <button
                                    aria-label="Location"
                                    className="p-1.5 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded transition-colors"
                                >
                                    <MapPin size={16} />
                                </button>
                            </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                            <button
                                aria-label="View Details"
                                className="text-slate-400 hover:text-slate-600 p-2 rounded-full hover:bg-slate-100 opacity-0 group-hover:opacity-100 transition-all"
                            >
                                <ChevronRight size={18} />
                            </button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);
