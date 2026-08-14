import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useLocation } from 'react-router-dom';
import { ShieldCheck, LogOut, LayoutDashboard, FileText, Activity, AlertTriangle, Users } from 'lucide-react';

const DashboardLayout = ({ children, role }) => {
    const { user, logout } = useAuth();
    const location = useLocation();

    const navItems = {
        STUDENT: [
            { path: '/student/dashboard', label: 'My Dashboard', icon: LayoutDashboard },
            { path: '/student/apply', label: 'Apply for Loan', icon: FileText },
            { path: '/student/status', label: 'My Applications', icon: Activity },
            { path: '/student/fairness', label: 'Fairness Policy', icon: ShieldCheck },
        ],
        LENDER: [
            { path: '/lender/dashboard', label: 'Review Applications', icon: LayoutDashboard },
        ],
        ADMIN: [
            { path: '/admin/dashboard', label: 'System Overview', icon: Activity },
            { path: '/admin/fairness', label: 'Bias Audit', icon: AlertTriangle },
            { path: '/admin/users', label: 'Manage Users', icon: Users },
        ]
    };

    const links = navItems[role] || [];

    return (
        <div className="min-h-screen flex bg-slate-50 font-sans">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-slate-200 flex flex-col fixed h-full z-10 shadow-sm">
                <div className="p-6 flex items-center gap-3">
                    <div className="p-2 bg-indigo-600 rounded-xl text-white shadow-md shadow-indigo-200">
                        <ShieldCheck size={28} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h1 className="text-xl font-black text-slate-800 tracking-tight">FairLoan AI</h1>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{role} PORTAL</p>
                    </div>
                </div>

                <nav className="flex-1 px-4 space-y-2 mt-4">
                    {links.map((link) => {
                        const isActive = location.pathname.startsWith(link.path);
                        return (
                            <Link
                                key={link.path}
                                to={link.path}
                                className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl font-bold transition-all ${
                                    isActive 
                                    ? 'bg-indigo-50 text-indigo-700' 
                                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 border border-transparent hover:border-slate-100'
                                }`}
                            >
                                <link.icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                                {link.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-slate-100">
                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 mb-4 flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-100 text-indigo-700 rounded-xl flex items-center justify-center font-black text-xl">
                            {user?.username?.[0] || 'U'}
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-sm font-bold text-slate-900 truncate">{user?.username}</p>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{role}</p>
                        </div>
                    </div>
                    <button
                        onClick={logout}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 text-red-600 bg-red-50 hover:bg-red-100 rounded-xl font-bold transition-colors"
                    >
                        <LogOut size={18} strokeWidth={2.5} />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 ml-64 flex flex-col min-h-screen">
                <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-10 px-8 py-5 flex justify-between items-center shadow-sm">
                    <div>
                        <h2 className="text-xl font-black text-slate-800 capitalize">
                            {location.pathname.split('/').pop().replace('-', ' ')}
                        </h2>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-xs font-bold border border-green-200 flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                            System Online
                        </div>
                    </div>
                </header>

                <div className="p-8 pb-20 flex-1 max-w-6xl mx-auto w-full">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default DashboardLayout;
