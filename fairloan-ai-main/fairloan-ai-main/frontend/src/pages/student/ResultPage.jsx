import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { explainService, feedbackService, loanService } from '../../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';
import { CheckCircle2, XCircle, AlertTriangle, MessageSquare, Calculator, RefreshCw } from 'lucide-react';
import ChatAssistant from '../../components/ChatAssistant';

const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        return (
            <div className="bg-slate-800 text-white p-3 rounded-lg shadow-xl text-sm border border-slate-700">
                <p className="font-bold mb-1">{data.feature.replace(/_/g, ' ').toUpperCase()}</p>
                <p>Impact: <span className={data.impact > 0 ? "text-green-400 font-bold" : "text-red-400 font-bold"}>{data.impact.toFixed(4)}</span></p>
                <p className="text-slate-300 text-xs mt-1">
                    {data.impact > 0 ? "Positively helped your application." : "Negatively affected your application."}
                </p>
            </div>
        );
    }
    return null;
};

const ResultPage = () => {
    const { id } = useParams();
    const [explanation, setExplanation] = useState(null);
    const [loanInfo, setLoanInfo] = useState(null);
    const [feedback, setFeedback] = useState('');
    const [fedStatus, setFedStatus] = useState(null);

    useEffect(() => {
        loanService.getStatus(id).then(res => setLoanInfo(res.data)).catch(console.error);
        explainService.getLocal(id).then(res => setExplanation(res.data)).catch(console.error);
    }, [id]);

    const submitFeedback = async (e) => {
        e.preventDefault();
        try {
            await feedbackService.submit(id, feedback);
            setFedStatus("Feedback sent successfully!");
            setFeedback('');
        } catch {
            setFedStatus("Error sending feedback.");
        }
    };

    if (!explanation || !loanInfo) {
        return (
            <div className="flex items-center justify-center p-20">
                <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
            </div>
        );
    }

    const isApproved = loanInfo.prediction === 'APPROVED';

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            {/* Header Decision Card */}
            <div className={`p-8 rounded-3xl shadow-sm border ${isApproved ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'} flex items-center gap-6`}>
                <div className={`p-4 rounded-2xl ${isApproved ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {isApproved ? <CheckCircle2 size={48} strokeWidth={2.5} /> : <XCircle size={48} strokeWidth={2.5} />}
                </div>
                <div>
                    <p className={`text-sm font-black uppercase tracking-widest mb-1 ${isApproved ? 'text-green-600' : 'text-red-600'}`}>
                        Application {id}
                    </p>
                    <h1 className={`text-4xl font-black ${isApproved ? 'text-green-800' : 'text-red-800'}`}>
                        {isApproved ? 'Loan Approved' : 'Loan Rejected'}
                    </h1>
                    <p className={`font-semibold mt-2 ${isApproved ? 'text-green-700' : 'text-red-700'}`}>
                        Probability: {(loanInfo.probability * 100).toFixed(1)}% | Risk Level: {loanInfo.risk}
                    </p>
                </div>
            </div>

            {/* AI Explanation Section */}
            <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
                <div className="mb-6">
                    <h2 className="text-xl font-black text-slate-900">Explainable AI Analysis</h2>
                    <p className="text-slate-500 font-medium">Visualizing how your attributes influenced the AI decision.</p>
                </div>

                <div className="h-80 w-full bg-slate-50 rounded-2xl p-4 border border-slate-100 mb-8">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={explanation.shapValues} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                            <XAxis type="number" />
                            <YAxis dataKey="feature" type="category" width={120} tick={{ fontSize: 12, fill: '#64748b', fontWeight: 'bold' }} />
                            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f1f5f9' }} />
                            <ReferenceLine x={0} stroke="#cbd5e1" strokeWidth={2} />
                            <Bar dataKey="impact" radius={4}>
                                {explanation.shapValues.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.impact > 0 ? '#10b981' : '#ef4444'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Improvement Roadmap Panel (Counterfactuals) */}
                <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100 flex flex-col gap-6 lg:flex-row mt-8">
                    <div className="flex-1">
                        <div className="flex items-center gap-2 mb-4">
                            <AlertTriangle className="text-indigo-600" size={24} />
                            <h3 className="text-lg font-black text-indigo-900">Improvement Roadmap</h3>
                        </div>
                        {explanation.counterfactual && explanation.counterfactual.length > 0 ? (
                            <ul className="space-y-3">
                                {explanation.counterfactual.map((cf, idx) => (
                                    <li key={idx} className="flex gap-3 items-start bg-white p-4 rounded-xl shadow-sm border border-indigo-50">
                                        <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">{idx + 1}</div>
                                        <span className="font-semibold text-slate-700">{cf}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-indigo-700 font-medium">Your application metrics look solid. No specific roadmap improvements were generated.</p>
                        )}
                    </div>
                </div>
            </div>

            {/* Removed Repayment Estimator per user request */}
            {!isApproved && (
                <div className="bg-amber-50 p-8 rounded-3xl shadow-sm border border-amber-200 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div>
                        <h2 className="text-xl font-black text-amber-900 mb-2 flex items-center gap-2"><RefreshCw size={24}/> Ready for Reassessment?</h2>
                        <p className="text-amber-700 font-medium">If you've followed the Improvement Roadmap (e.g., increased your credit score, cleared past defaults), you can run a quick simulation or submit a new application to see your updated chances.</p>
                    </div>
                    <Link to="/student/dashboard" className="whitespace-nowrap px-8 py-4 bg-amber-600 hover:bg-amber-700 text-white font-black rounded-2xl shadow-lg shadow-amber-200 transition-all flex items-center gap-2">
                        Simulate Improvements
                    </Link>
                </div>
            )}

            {/* AI Assistant Chat */}
            <ChatAssistant loanInfo={loanInfo} explanation={explanation} />

            {/* Fairness Note */}
            <div className="bg-slate-800 text-slate-300 p-6 rounded-2xl border border-slate-700 text-sm font-medium">
                <strong className="text-white block mb-1">Fairness Transparency Audit</strong>
                Sensitive attributes (like Gender, Religion, Caste, State) shown in the chart above are tracked primarily for systemic bias auditing. 
                Our AI actively ensures that these features do not arbitrarily disadvantage applicants, monitored via Equal Opportunity Metrics.
            </div>

            {/* Feedback Loop */}
            <form onSubmit={submitFeedback} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
                <div className="flex items-center gap-3 mb-4">
                    <MessageSquare className="text-slate-400" />
                    <h3 className="text-lg font-black text-slate-800">Feedback Loop</h3>
                </div>
                <p className="text-sm font-medium text-slate-500 mb-4">
                    Do you feel this decision was unfair or want to report an issue with the AI explanation? Your feedback helps us retrain and audit the model.
                </p>
                <textarea
                    required
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    className="w-full p-4 bg-slate-50 border-2 border-slate-200 focus:border-indigo-600 rounded-xl outline-none transition-colors mb-4 font-medium"
                    placeholder="Enter your feedback or concerns..."
                    rows={3}
                ></textarea>
                <div className="flex items-center justify-between">
                    <p className="text-sm font-bold text-green-600">{fedStatus}</p>
                    <button type="submit" className="px-6 py-2.5 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-colors">
                        Submit Feedback
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ResultPage;
