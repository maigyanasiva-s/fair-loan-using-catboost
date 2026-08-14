import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { loanService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Info, Send } from 'lucide-react';

const ApplicationForm = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [formData, setFormData] = useState({
        "bank": "icici bank",
        "gender": "Female",
        "religion": "Hindu",
        "caste": "OBC",
        "state": "Maharashtra",
        "tier": "Tier 2",
        "hsc_score": "85",
        "entrance_exam_score": "150",
        "course_category": "Engineering",
        "tuition_fee": "400000",
        "living_expenses": "200000",
        "family_income": "600000",
        "purpose": "Domestic",
        "expected_graduation_date": "2028",
        "repayment_years": "5",
        "credit_score": "720",
        "past_defaults": "0"
    });

    const [files, setFiles] = useState({
        admission: null,
        fee: null
    });

    const handleFileChange = (e, type) => {
        if (e.target.files && e.target.files[0]) {
            setFiles({ ...files, [type]: e.target.files[0] });
        }
    };

    const handleChange = (e) => {
        let { name, value } = e.target;
        
        // Enforce strict maximum limits based on score logic
        if (name === 'hsc_score' && Number(value) > 100) value = '100';
        if (name === 'entrance_exam_score' && Number(value) > 1000) value = '1000';
        if (name === 'credit_score' && Number(value) > 900) value = '900';
        
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            // Convert numbers
            const payload = {
                ...formData,
                hsc_score: parseFloat(formData.hsc_score),
                entrance_exam_score: parseFloat(formData.entrance_exam_score),
                family_income: parseFloat(formData.family_income), 
                purpose: formData.purpose, 
                repayment_years: parseFloat(formData.repayment_years),
                credit_score: parseFloat(formData.credit_score),
                past_defaults: parseFloat(formData.past_defaults),
            };

            const response = await loanService.apply(payload, user.id, formData.bank);
            navigate(`/student/result/${response.data.applicationId}`);
        } catch (err) {
            setError(err.response?.data?.error || "Failed to submit application");
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-black text-slate-900 mb-2">New Loan Application</h1>
                <p className="text-slate-500 font-medium">Please provide accurate details for your evaluation.</p>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 text-red-700 border border-red-200 rounded-2xl font-bold flex items-center gap-3">
                    <Info size={20} /> {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Section 1: Demographics */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
                    <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-black">1</div>
                        <h2 className="text-xl font-bold text-slate-800">Demographics & Origin</h2>
                        <div className="ml-auto group relative cursor-help">
                            <Info size={20} className="text-indigo-400 hover:text-indigo-600" />
                            <div className="absolute right-0 top-6 w-64 bg-slate-800 text-white text-xs p-3 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 shadow-xl">
                                <strong>Fairness Only:</strong> These attributes are ONLY collected to audit for fairness and bias. The AI mitigates any negative impact originating from these attributes.
                            </div>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-bold text-slate-700 mb-2">Target Bank</label>
                            <select name="bank" value={formData.bank} onChange={handleChange} className="w-full p-4 bg-indigo-50 border-2 border-indigo-200 focus:border-indigo-600 rounded-xl outline-none transition-colors font-bold text-indigo-900">
                                <option value="icici bank">ICICI Bank</option>
                                <option value="hdfc bank">HDFC Bank</option>
                                <option value="Karur vysya bank">Karur Vysya Bank</option>
                                <option value="SBI bank">SBI Bank</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Gender</label>
                            <select name="gender" value={formData.gender} onChange={handleChange} className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-indigo-600 rounded-xl outline-none transition-colors font-medium">
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Religion</label>
                            <select name="religion" value={formData.religion} onChange={handleChange} className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-indigo-600 rounded-xl outline-none transition-colors font-medium">
                                <option value="Hindu">Hindu</option>
                                <option value="Muslim">Muslim</option>
                                <option value="Christian">Christian</option>
                                <option value="Sikh">Sikh</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Caste Category</label>
                            <select name="caste" value={formData.caste} onChange={handleChange} className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-indigo-600 rounded-xl outline-none transition-colors font-medium">
                                <option value="General">General</option>
                                <option value="OBC">OBC</option>
                                <option value="SC">SC</option>
                                <option value="ST">ST</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">State</label>
                            <select name="state" value={formData.state} onChange={handleChange} className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-indigo-600 rounded-xl outline-none transition-colors font-medium">
                                <option value="Maharashtra">Maharashtra</option>
                                <option value="Delhi">Delhi</option>
                                <option value="Karnataka">Karnataka</option>
                                <option value="Tamil Nadu">Tamil Nadu</option>
                                <option value="Uttar Pradesh">Uttar Pradesh</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Section 2: Academics */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
                    <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-black">2</div>
                        <h2 className="text-xl font-bold text-slate-800">Academic Profile</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Institution Tier</label>
                            <select name="tier" value={formData.tier} onChange={handleChange} className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-blue-600 rounded-xl outline-none transition-colors font-medium">
                                <option value="Tier 1">Tier 1 (IIT/NIT/Top)</option>
                                <option value="Tier 2">Tier 2</option>
                                <option value="Tier 3">Tier 3</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Course Category</label>
                            <select name="course_category" value={formData.course_category} onChange={handleChange} className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-blue-600 rounded-xl outline-none transition-colors font-medium">
                                <option value="Engineering">Engineering</option>
                                <option value="Medical">Medical</option>
                                <option value="Management">Management</option>
                                <option value="Arts">Arts/Commerce</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">HSC / 12th Score (%)</label>
                            <input type="number" name="hsc_score" value={formData.hsc_score} onChange={handleChange} required min="0" max="100" className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-blue-600 rounded-xl outline-none transition-colors font-medium" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Entrance Exam Score</label>
                            <input type="number" name="entrance_exam_score" value={formData.entrance_exam_score} onChange={handleChange} required min="0" max="1000" className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-blue-600 rounded-xl outline-none transition-colors font-medium" />
                        </div>
                    </div>
                </div>

                {/* Section 3: Financials & Loan Details */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
                    <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-black">3</div>
                        <h2 className="text-xl font-bold text-slate-800">Financial Request Details</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Total Tuition Fee (₹)</label>
                            <input type="number" name="tuition_fee" value={formData.tuition_fee} onChange={handleChange} required min="0" className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-emerald-600 rounded-xl outline-none transition-colors font-medium" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Estimated Living Expenses (₹)</label>
                            <input type="number" name="living_expenses" value={formData.living_expenses} onChange={handleChange} required min="0" className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-emerald-600 rounded-xl outline-none transition-colors font-medium" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Family Income (Annual ₹)</label>
                            <input type="number" name="family_income" value={formData.family_income} onChange={handleChange} required min="0" className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-emerald-600 rounded-xl outline-none transition-colors font-medium" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Loan Purpose</label>
                            <select name="purpose" value={formData.purpose} onChange={handleChange} className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-emerald-600 rounded-xl outline-none transition-colors font-medium">
                                <option value="Domestic">Domestic Studies</option>
                                <option value="Abroad">Studies Abroad</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Expected Graduation Year</label>
                            <select name="expected_graduation_date" value={formData.expected_graduation_date} onChange={handleChange} className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-emerald-600 rounded-xl outline-none transition-colors font-medium">
                                <option value="2027">2027</option>
                                <option value="2028">2028</option>
                                <option value="2029">2029</option>
                                <option value="2030">2030</option>
                            </select>
                            <p className="text-xs text-slate-400 mt-2 font-medium">Standard EMI repayment begins 6 months post-graduation.</p>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Requested Repayment Years</label>
                            <input type="number" name="repayment_years" value={formData.repayment_years} onChange={handleChange} required min="1" max="20" className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-emerald-600 rounded-xl outline-none transition-colors font-medium" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Credit / CIBIL Score</label>
                            <input type="number" name="credit_score" value={formData.credit_score} onChange={handleChange} required min="300" max="900" className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-emerald-600 rounded-xl outline-none transition-colors font-medium" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Past Defaults Count</label>
                            <input type="number" name="past_defaults" value={formData.past_defaults} onChange={handleChange} required min="0" className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-emerald-600 rounded-xl outline-none transition-colors font-medium" />
                        </div>
                    </div>
                </div>

                {/* Section 4: Document Verification (Mocked) */}
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
                     <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
                        <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-white font-black">4</div>
                        <h2 className="text-xl font-bold text-slate-800">Mandatory Document Uploads</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <label className={`p-6 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-colors cursor-pointer group relative overflow-hidden ${files.admission ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-slate-50 hover:border-slate-400 hover:bg-white text-slate-500'}`}>
                            <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept=".pdf,.txt" onChange={(e) => handleFileChange(e, 'admission')} />
                            <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">📄</div>
                            <p className={`font-bold ${files.admission ? 'text-emerald-700' : 'text-slate-700'}`}>Official Admission Letter</p>
                            <p className="text-xs mt-1 text-center px-4 truncate w-full">{files.admission ? files.admission.name : 'Click to browse or drag PDF/TXT here'}</p>
                        </label>
                        <label className={`p-6 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-colors cursor-pointer group relative overflow-hidden ${files.fee ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 bg-slate-50 hover:border-slate-400 hover:bg-white text-slate-500'}`}>
                            <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept=".pdf,.txt" onChange={(e) => handleFileChange(e, 'fee')} />
                            <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">💰</div>
                            <p className={`font-bold ${files.fee ? 'text-emerald-700' : 'text-slate-700'}`}>University Fee Structure</p>
                            <p className="text-xs mt-1 text-center px-4 truncate w-full">{files.fee ? files.fee.name : 'Click to browse or drag PDF/TXT here'}</p>
                        </label>
                    </div>
                </div>

                <div className="flex justify-end pt-4">
                    <button
                        type="submit"
                        disabled={loading}
                        className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-2xl shadow-xl shadow-indigo-200 transition-all flex items-center gap-3 active:scale-95 uppercase tracking-widest disabled:opacity-50"
                    >
                        {loading ? 'Evaluating...' : 'Submit Application'}
                        {!loading && <Send size={20} strokeWidth={2.5} />}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ApplicationForm;
