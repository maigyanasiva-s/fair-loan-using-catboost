import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { loanService } from '../../services/api';
import { Link } from 'react-router-dom';
import { Calculator, ShieldCheck, Activity, BookOpen, AlertCircle, ArrowRight, TrendingUp } from 'lucide-react';

const StudentDashboard = () => {
    const { user } = useAuth();
    const [simulation, setSimulation] = useState(null);
    const [loading, setLoading] = useState(false);

    // Initial default mock data for simulation
    const [simData, setSimData] = useState({
        "gender": "Female",
        "religion": "Hindu",
        "caste": "OBC",
        "state": "Maharashtra",
        "tier": "Tier 2",
        "hsc_score": 85,
        "entrance_exam_score": 150,
        "course_category": "Engineering",
        "family_income": 600000,
        "purpose": "Domestic",
        "repayment_years": 5,
        "credit_score": 700,
        "past_defaults": 0
    });

    const runSimulation = useCallback(async () => {
        setLoading(true);
        try {
            const res = await loanService.simulate(simData);
            setSimulation(res.data);
        } catch (error) {
            console.error("Simulation failed", error);
        } finally {
            setLoading(false);
        }
    }, [simData]);

    // Run simulation on mount and when key numeric inputs change significantly
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            runSimulation();
        }, 500); // Debounce
        return () => clearTimeout(timeoutId);
    }, [simData.hsc_score, simData.entrance_exam_score, simData.family_income, simData.credit_score, simData.repayment_years, runSimulation]);

    const handleSliderChange = (e) => {
        const { name, value } = e.target;
        setSimData(prev => ({ ...prev, [name]: Number(value) }));
    };

    // Calculate a frontend subjective 'Readiness Score' (0-100) based on standard banking logic
    // Higher credit score, higher family income, lower defaults = higher score
    const readinessScore = Math.min(100, Math.max(0, Math.round(
        (simData.credit_score - 300) / 6 + 
        (simData.family_income / 100000) * 2 + 
        (simData.hsc_score * 0.2) - 
        (simData.past_defaults * 20)
    )));

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 mb-2">Welcome, {user?.username}</h1>
                    <p className="text-slate-500 font-medium">Evaluate your loan readiness and plan your financial future.</p>
                </div>
                <Link to="/student/apply" className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-xl shadow-indigo-200 transition-all flex items-center gap-2 active:scale-95">
                    Start Real Application <ArrowRight size={18} />
                </Link>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Readiness & Probability Summary */}
                <div className="lg:col-span-1 space-y-8">
                    {/* Readiness Score Card */}
                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-6 opacity-10 text-indigo-600 pointer-events-none">
                            <Activity size={100} />
                        </div>
                        <h2 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6">Overall Loan Readiness</h2>
                        
                        <div className="flex items-end gap-2 mb-2">
                            <span className="text-6xl font-black text-indigo-600 tracking-tighter">{readinessScore}</span>
                            <span className="text-xl font-bold text-slate-400 mb-2">/ 100</span>
                        </div>
                        
                        <div className="h-3 w-full bg-slate-100 rounded-full mt-6 overflow-hidden">
                            <div className="h-full bg-indigo-500 transition-all duration-1000" style={{ width: `${readinessScore}%` }}></div>
                        </div>

                        <p className="mt-4 text-sm font-medium text-slate-500">
                            {readinessScore > 75 ? "Your profile is highly competitive! Consider applying now." : 
                             readinessScore > 50 ? "You have a solid profile, but improving your credit score could secure better rates." :
                             "Your readiness is low. Check the educational tips below to improve your standing."}
                        </p>
                    </div>

                    {/* Live AI Simulation Result */}
                    <div className={`p-8 rounded-3xl border transition-colors ${simulation?.prediction === 'APPROVED' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                        <div className="flex justify-between items-start mb-4">
                            <h2 className={`text-sm font-black uppercase tracking-widest ${simulation?.prediction === 'APPROVED' ? 'text-green-800' : 'text-red-800'}`}>AI Simulation Estimate</h2>
                            {loading && <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>}
                        </div>
                        
                        <div className="text-4xl font-black mb-2 flex items-center gap-3">
                            {simulation?.probability ? `${Math.round(simulation.probability * 100)}%` : '--%'}
                        </div>
                        <p className={`font-bold ${simulation?.prediction === 'APPROVED' ? 'text-green-600' : 'text-red-600'}`}>
                            {simulation?.prediction === 'APPROVED' ? 'Likely to be Approved' : 'High Risk of Rejection'}
                        </p>
                    </div>
                </div>

                {/* Interactive Simulator Sliders */}
                <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
                     <div className="flex items-center gap-3 mb-8 border-b border-slate-100 pb-4">
                        <div className="p-2 bg-indigo-100 text-indigo-700 rounded-xl">
                            <Calculator size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-black text-slate-900">Interactive Loan Sandbox</h2>
                            <p className="text-sm font-medium text-slate-500">Adjust the sliders below to see how different factors impact your AI approval odds.</p>
                        </div>
                    </div>

                    <div className="space-y-8">
                        <div>
                            <div className="flex justify-between mb-2">
                                <label className="text-sm font-bold text-slate-700">Credit Score (CIBIL)</label>
                                <span className="font-black text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg text-sm">{simData.credit_score}</span>
                            </div>
                            <input type="range" name="credit_score" min="300" max="900" step="10" value={simData.credit_score} onChange={handleSliderChange} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
                            <p className="text-xs font-medium text-slate-400 mt-2 flex items-center gap-1"><TrendingUp size={12}/> Higher scores significantly increase approval odds and lower interest rates.</p>
                        </div>

                        <div>
                            <div className="flex justify-between mb-2">
                                <label className="text-sm font-bold text-slate-700">Family Income (Annual ₹)</label>
                                <span className="font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-lg text-sm">₹{simData.family_income.toLocaleString()}</span>
                            </div>
                            <input type="range" name="family_income" min="100000" max="5000000" step="50000" value={simData.family_income} onChange={handleSliderChange} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-600" />
                        </div>

                        <div className="grid grid-cols-2 gap-8">
                            <div>
                                <div className="flex justify-between mb-2">
                                    <label className="text-sm font-bold text-slate-700">HSC / 12th Score</label>
                                    <span className="font-black text-blue-600 bg-blue-50 px-3 py-1 rounded-lg text-sm">{simData.hsc_score}%</span>
                                </div>
                                <input type="range" name="hsc_score" min="50" max="100" step="1" value={simData.hsc_score} onChange={handleSliderChange} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600" />
                            </div>
                            
                            <div>
                                <div className="flex justify-between mb-2">
                                    <label className="text-sm font-bold text-slate-700">Repayment Years</label>
                                    <span className="font-black text-amber-600 bg-amber-50 px-3 py-1 rounded-lg text-sm">{simData.repayment_years} Yrs</span>
                                </div>
                                <input type="range" name="repayment_years" min="1" max="15" step="1" value={simData.repayment_years} onChange={handleSliderChange} className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-amber-600" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Financial Literacy & Fairness Transparency */}
            <h2 className="text-2xl font-black text-slate-900 mt-12 mb-6">Financial Literacy & Ethics Hub</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                <div className="bg-indigo-900 text-white p-6 rounded-3xl shadow-lg relative overflow-hidden">
                    <ShieldCheck size={40} className="text-indigo-400 mb-4" />
                    <h3 className="text-lg font-black mb-2">Ethical AI & Fairness</h3>
                    <p className="text-indigo-200 text-sm font-medium leading-relaxed">
                        FairLoan AI uses demographic data (Gender, Religion, Caste, State) **strictly to actively monitor and prevent bias**. Our Fairlearn integration ensures that your background never unfairly penalizes your application. Demographic Parity is enforced constantly.
                    </p>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                    <BookOpen size={30} className="text-emerald-500 mb-4" />
                    <h3 className="text-lg font-black text-slate-800 mb-2">Understanding EMI</h3>
                    <p className="text-slate-500 text-sm font-medium leading-relaxed">
                        Equated Monthly Installment (EMI) represents your fixed monthly payment. Extending your **Repayment Years** lowers your monthly EMI but increases the total interest you pay over the life of the loan. Use our simulator to strike a balance!
                    </p>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                    <AlertCircle size={30} className="text-amber-500 mb-4" />
                    <h3 className="text-lg font-black text-slate-800 mb-2">Credit Score Health</h3>
                    <p className="text-slate-500 text-sm font-medium leading-relaxed">
                        A CIBIL score is a 3-digit numeric summary of your credit history. Scores above 750 are considered excellent. You can improve it by paying off existing small debts, ensuring you have no past defaults, and maintaining a healthy mix of credit over time.
                    </p>
                </div>
            </div>

        </div>
    );
};

export default StudentDashboard;
