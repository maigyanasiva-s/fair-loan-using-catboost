import React from 'react';
import { ShieldCheck, Target, Activity, CheckCircle2 } from 'lucide-react';

const FairnessInfo = () => {
    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="mb-8">
                <h1 className="text-3xl font-black text-slate-900 mb-2">Fairness & Ethics Policy</h1>
                <p className="text-slate-500 font-medium">How FairLoan AI ensures ethical and unbiased algorithmic decisions.</p>
            </div>

            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
                <div className="flex items-center gap-4 mb-6">
                    <div className="p-3 bg-indigo-100 text-indigo-700 rounded-2xl">
                        <ShieldCheck size={32} strokeWidth={2.5} />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-slate-800">Our Commitment</h2>
                        <p className="text-slate-500 font-medium text-sm">Auditing against Historical Bias</p>
                    </div>
                </div>
                <p className="text-slate-700 leading-relaxed font-medium mb-6">
                    Traditional credit scoring algorithms often inherit historical biases embedded in training data. 
                    FairLoan AI goes beyond simple predictive accuracy. We utilize the <strong className="text-indigo-600">Fairlearn</strong> library 
                    to actively mitigate disparities related to sensitive attributes such as <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-900 border border-slate-200 font-bold text-xs uppercase">Gender</span>, <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-900 border border-slate-200 font-bold text-xs uppercase">Religion</span>, <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-900 border border-slate-200 font-bold text-xs uppercase">Caste</span>, and <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-900 border border-slate-200 font-bold text-xs uppercase">State of Origin</span>.
                </p>
                <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100">
                    <h3 className="font-black text-indigo-900 mb-2">Why do we ask for sensitive information?</h3>
                    <p className="text-indigo-800 text-sm font-medium">
                        Collecting sensitive data allows our system to measure its own bias. The model uses the "Threshold Optimizer" post-processing algorithm to adjust prediction thresholds for different groups, ensuring fairness metrics are met without lowering accuracy.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <MetricCard 
                    title="Demographic Parity" 
                    icon={Users} 
                    desc="Ensures the overall approval rate is statistically similar across all demographic groups regardless of baseline qualifications."
                />
                <MetricCard 
                    title="Equal Opportunity" 
                    icon={Target} 
                    desc="Ensures that qualified applicants from any demographic group have the exact same probability of being approved."
                />
                <MetricCard 
                    title="Disparate Impact" 
                    icon={Activity} 
                    desc="Monitors the ratio of favorable outcomes between unprivileged and privileged groups (Target: > 0.80)."
                />
            </div>
        </div>
    );
};

const Users = ({ size, ...props }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={props.strokeWidth} strokeLinecap="round" strokeLinejoin="round" {...props}>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
);

const MetricCard = ({ title, icon: Icon, desc }) => (
    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex flex-col h-full">
        <div className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center text-slate-600 mb-4">
            <Icon size={24} strokeWidth={2.5} />
        </div>
        <h3 className="text-lg font-black text-slate-800 mb-2">{title}</h3>
        <p className="text-slate-500 font-medium text-sm flex-1">{desc}</p>
        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2 text-green-600 text-xs font-bold uppercase tracking-widest">
            <CheckCircle2 size={16} strokeWidth={2.5} /> Actively Monitored
        </div>
    </div>
);

export default FairnessInfo;
