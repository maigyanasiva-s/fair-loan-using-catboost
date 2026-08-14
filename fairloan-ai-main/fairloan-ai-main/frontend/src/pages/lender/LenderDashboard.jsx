import React, { useEffect, useState } from 'react';
import { adminService, fairnessService } from '../../services/api';
import { Link } from 'react-router-dom';
import { Search, Filter, AlertTriangle, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const LenderDashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({ total: 0, approvals: 0, rejections: 0, biasAlert: false });
    const [applications, setApplications] = useState([]);
    const [fairnessMetrics, setFairnessMetrics] = useState({});

    useEffect(() => {
        adminService.getApplications(user?.bank).then(res => {
            const apps = res.data;
            setApplications(apps);
            setStats({
                total: apps.length,
                approvals: apps.filter(a => a.prediction === 'APPROVED').length,
                rejections: apps.filter(a => a.prediction === 'REJECTED').length,
                biasAlert: false // Mocked
            });
        });
        fairnessService.getMetrics().then(res => setFairnessMetrics(res.data)).catch(console.error);
    }, [user?.bank]);

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 mb-2">Loan Portfolio</h1>
                    <p className="text-slate-500 font-medium">Review machine learning decisions for <span className="text-indigo-600 font-bold uppercase">{user?.bank}</span>.</p>
                </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <MetricCard title="Total Volume" value={stats.total} />
                <MetricCard title="Approval Rate" value={stats.total ? `${((stats.approvals/stats.total)*100).toFixed(1)}%` : '0%'} highlight="text-green-600" />
                <MetricCard title="Rejection Rate" value={stats.total ? `${((stats.rejections/stats.total)*100).toFixed(1)}%` : '0%'} highlight="text-red-600" />
                <div className={`p-6 rounded-3xl border ${fairnessMetrics.biasDetected ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'}`}>
                    <h3 className={`text-xs font-black uppercase tracking-widest mb-1 ${fairnessMetrics.biasDetected ? 'text-red-800' : 'text-green-800'}`}>System Bias Audit</h3>
                    <div className="flex items-center gap-3">
                        {fairnessMetrics.biasDetected ? <ShieldAlert className="text-red-600" size={28} /> : <div className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]"></div>}
                        <span className={`text-2xl font-black ${fairnessMetrics.biasDetected ? 'text-red-700' : 'text-green-700'}`}>
                            {fairnessMetrics.biasDetected ? "BIAS DETECTED" : "NOMINAL"}
                        </span>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex gap-4 items-center bg-slate-50">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input type="text" placeholder="Search Application ID..." className="w-full pl-12 pr-4 py-3 bg-white border border-slate-200 rounded-xl outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 transition-all font-bold text-sm" />
                    </div>
                    <button className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 rounded-xl font-bold text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                        <Filter size={18} /> Filter
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-white border-b border-slate-100">
                                <th className="py-4 px-6 text-xs font-black text-slate-400 uppercase tracking-widest">ID</th>
                                <th className="py-4 px-6 text-xs font-black text-slate-400 uppercase tracking-widest">Date</th>
                                <th className="py-4 px-6 text-xs font-black text-slate-400 uppercase tracking-widest">Prediction</th>
                                <th className="py-4 px-6 text-xs font-black text-slate-400 uppercase tracking-widest">Risk Level</th>
                                <th className="py-4 px-6 text-xs font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {applications.map((app) => (
                                <tr key={app.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                                    <td className="py-4 px-6 font-bold text-slate-800">{app.id}</td>
                                    <td className="py-4 px-6 text-sm font-medium text-slate-500">{new Date(app.timestamp).toLocaleDateString()}</td>
                                    <td className="py-4 px-6">
                                        <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-md border ${app.prediction === 'APPROVED' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                                            {app.prediction}
                                        </span>
                                    </td>
                                    <td className="py-4 px-6">
                                        <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-md border ${app.risk === 'LOW' ? 'bg-green-50 text-green-700 border-green-200' : (app.risk === 'MEDIUM' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-red-50 text-red-700 border-red-200')}`}>
                                            {app.risk}
                                        </span>
                                    </td>
                                    <td className="py-4 px-6 text-right">
                                        <Link to={`/lender/result/${app.id}`} className="inline-flex px-4 py-2 bg-indigo-50 text-indigo-700 text-xs font-black uppercase tracking-widest rounded-lg hover:bg-indigo-100 transition-colors">
                                            View SHAP
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const MetricCard = ({ title, value, highlight = "text-slate-800" }) => (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{title}</h3>
        <p className={`text-3xl font-black ${highlight}`}>{value}</p>
    </div>
);

export default LenderDashboard;
