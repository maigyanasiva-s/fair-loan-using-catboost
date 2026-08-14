import React, { useEffect, useState } from 'react';
import { explainService, fairnessService, adminService } from '../../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Settings, RefreshCw, AlertTriangle, ShieldCheck } from 'lucide-react';

const AdminDashboard = () => {
    const [globalExplanation, setGlobalExplanation] = useState([]);
    const [fairnessMetrics, setFairnessMetrics] = useState(null);
    const [feedbacks, setFeedbacks] = useState([]);
    const [mitigating, setMitigating] = useState(false);

    useEffect(() => {
        explainService.getGlobal().then(res => setGlobalExplanation(res.data)).catch(console.error);
        fairnessService.getMetrics().then(res => setFairnessMetrics(res.data)).catch(console.error);
        adminService.getFeedback().then(res => setFeedbacks(res.data)).catch(console.error);
    }, []);

    const toggleMitigation = async () => {
        if (!fairnessMetrics) return;
        try {
            const newState = !fairnessMetrics.mitigationActive;
            await fairnessService.toggleMitigation(newState);
            setFairnessMetrics({ ...fairnessMetrics, mitigationActive: newState });
        } catch (error) {
            console.error(error);
        }
    };

    const retrainModel = () => {
        setMitigating(true);
        setTimeout(() => setMitigating(false), 3000); // Mock retrain duration
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 mb-2">System Admin Overview</h1>
                    <p className="text-slate-500 font-medium">Monitor global AI explanations, audit bias, and manage model parameters.</p>
                </div>
                <div className="flex gap-4">
                    <button onClick={retrainModel} disabled={mitigating} className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-2xl shadow-xl shadow-indigo-200 hover:bg-indigo-700 transition-colors flex items-center gap-2 disabled:opacity-50">
                        <RefreshCw size={20} className={mitigating ? "animate-spin" : ""} /> {mitigating ? 'Retraining...' : 'Retrain Model'}
                    </button>
                    <button className="p-3 bg-white border border-slate-200 text-slate-700 rounded-2xl shadow-sm hover:bg-slate-50 transition-colors">
                        <Settings size={20} />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Global Explainability */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
                    <h2 className="text-xl font-black text-slate-900 mb-6">Global Feature Importance (SHAP)</h2>
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={globalExplanation} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                                <XAxis type="number" />
                                <YAxis dataKey="feature" type="category" width={100} tick={{ fontSize: 11, fontWeight: 'bold' }} />
                                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                                <Bar dataKey="importance" fill="#4f46e5" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Fairness Metrics */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-black text-slate-900">Fairness Metrics Audit</h2>
                        <button 
                            onClick={toggleMitigation} 
                            className={`px-4 py-2 text-xs font-black uppercase tracking-widest rounded-xl transition-colors ${fairnessMetrics?.mitigationActive ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                        >
                            {fairnessMetrics?.mitigationActive ? 'Fairness Constraints: ACTIVE' : 'Fairlearn Processing: OFF'}
                        </button>
                    </div>

                    {fairnessMetrics ? (
                        <div className="space-y-6 flex-1">
                            <MetricRow label="Demographic Parity Diff (DPD)" value={fairnessMetrics.DPD} target="< 0.10" status={fairnessMetrics.DPD < 0.10 ? 'pass' : 'fail'} />
                            <MetricRow label="Equal Opportunity Diff (EOD)" value={fairnessMetrics.EOD} target="< 0.10" status={fairnessMetrics.EOD < 0.10 ? 'pass' : 'fail'} />
                            <MetricRow label="Disparate Impact (DI)" value={fairnessMetrics.DI} target="> 0.80" status={fairnessMetrics.DI > 0.80 ? 'pass' : 'fail'} />
                            
                            <div className={`mt-8 p-6 rounded-2xl flex items-center gap-4 ${fairnessMetrics.biasDetected ? 'bg-red-50 border border-red-100' : 'bg-green-50 border border-green-100'}`}>
                                {fairnessMetrics.biasDetected ? <AlertTriangle className="text-red-500" size={32} /> : <ShieldCheck className="text-green-500" size={32} />}
                                <div>
                                    <h3 className={`font-black ${fairnessMetrics.biasDetected ? 'text-red-800' : 'text-green-800'}`}>Overall System Status</h3>
                                    <p className={`text-sm font-medium ${fairnessMetrics.biasDetected ? 'text-red-600' : 'text-green-600'}`}>
                                        {fairnessMetrics.biasDetected ? 'Bias detected across protected attributes. Consider retraining model with tighter constraints.' : 'All fairness metrics are within acceptable ethical thresholds.'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 flex items-center justify-center text-slate-400 font-medium">Loading metrics...</div>
                    )}
                </div>
            </div>

            {/* Applicant Feedback */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
                <h2 className="text-xl font-black text-slate-900 mb-6">Recent Applicant Feedback</h2>
                <div className="space-y-4">
                    {feedbacks.length > 0 ? feedbacks.map((fb) => (
                        <div key={fb.id} className="p-5 bg-slate-50 border border-slate-100 rounded-2xl flex justify-between items-start">
                            <div>
                                <p className="text-xs font-black text-slate-400 mb-1 uppercase tracking-widest text-indigo-600">App: {fb.applicationId}</p>
                                <p className="text-slate-700 font-medium">{fb.comments}</p>
                            </div>
                            <span className="text-xs font-bold text-slate-400 shrink-0">{new Date(fb.timestamp).toLocaleDateString()}</span>
                        </div>
                    )) : (
                        <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-100 border-dashed text-slate-400 font-medium">
                            No feedback has been submitted recently.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const MetricRow = ({ label, value, target, status }) => (
    <div>
        <div className="flex justify-between items-end mb-2">
            <div>
                <span className="text-xs font-black uppercase tracking-widest text-slate-400 block mb-1">Target: {target}</span>
                <span className="font-bold text-slate-800">{label}</span>
            </div>
            <div className="flex items-center gap-3">
                <span className="text-2xl font-black text-slate-900">{value}</span>
                <div className={`px-2 py-1 text-[10px] font-black uppercase tracking-widest rounded-md ${status === 'pass' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {status}
                </div>
            </div>
        </div>
        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
            <div className={`h-full ${status === 'pass' ? 'bg-green-500' : 'bg-red-500'}`} style={{ width: `${Math.min(value * 100, 100)}%` }}></div>
        </div>
    </div>
);

export default AdminDashboard;
