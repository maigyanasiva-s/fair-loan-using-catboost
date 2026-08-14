import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, GraduationCap, Building2, ShieldAlert, ArrowRight, UserPlus, LogIn, AlertCircle } from 'lucide-react';

const BANKS = ['icici bank', 'hdfc bank', 'Karur vysya bank', 'SBI bank'];

const Login = () => {
    const { login, register } = useAuth();
    const navigate = useNavigate();

    const [isLogin, setIsLogin] = useState(true);
    const [role, setRole] = useState('STUDENT');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [bank, setBank] = useState(BANKS[0]);
    
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            let userData;
            if (isLogin) {
                userData = await login(username, password);
            } else {
                userData = await register(username, password, role, role === 'LENDER' ? bank : null);
            }

            if (userData.role === 'STUDENT') navigate('/student/dashboard');
            else if (userData.role === 'LENDER') navigate('/lender/dashboard');
            else if (userData.role === 'ADMIN') navigate('/admin/dashboard');

        } catch (err) {
            setError(err.response?.data?.error || "Authentication failed");
        } finally {
            setLoading(false);
        }
    };

    const roles = [
        { id: 'STUDENT', label: 'Student', icon: GraduationCap, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200, ring-blue-500' },
        { id: 'LENDER', label: 'Lender', icon: Building2, color: 'text-indigo-600', bg: 'bg-indigo-50', border: 'border-indigo-200, ring-indigo-500' },
    ];

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 font-sans">
            <div className="max-w-md w-full bg-white p-10 rounded-3xl shadow-xl shadow-slate-200 border border-slate-100">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center p-4 bg-indigo-600 rounded-2xl text-white mb-6 shadow-lg shadow-indigo-200">
                        <ShieldCheck size={40} />
                    </div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-2">FairLoan AI</h1>
                    <p className="text-slate-500 font-medium tracking-wide">
                        {isLogin ? "Welcome back" : "Create your account"}
                    </p>
                </div>

                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm font-bold flex items-center gap-2">
                        <AlertCircle size={18} /> {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    
                    {!isLogin && (
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-3">Select your role</label>
                            <div className="grid grid-cols-2 gap-4 mb-2">
                                {roles.map((r) => (
                                    <div 
                                        key={r.id} 
                                        onClick={() => setRole(r.id)}
                                        className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col items-center gap-2 ${role === r.id ? `border-indigo-600 bg-indigo-50` : 'border-slate-100 hover:border-slate-300'}`}
                                    >
                                        <r.icon size={24} className={role === r.id ? 'text-indigo-600' : 'text-slate-400'} />
                                        <span className={`font-bold text-sm ${role === r.id ? 'text-indigo-900' : 'text-slate-600'}`}>{r.label}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Username</label>
                        <input 
                            type="text" 
                            required
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full p-4 bg-slate-50 border border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 rounded-xl outline-none transition-all font-medium" 
                            placeholder="username"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Password</label>
                        <input 
                            type="password" 
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full p-4 bg-slate-50 border border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 rounded-xl outline-none transition-all font-medium" 
                            placeholder="••••••••"
                        />
                    </div>

                    {!isLogin && role === 'LENDER' && (
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Associated Bank</label>
                            <select 
                                value={bank} 
                                onChange={(e) => setBank(e.target.value)}
                                className="w-full p-4 bg-slate-50 border border-slate-200 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100 rounded-xl outline-none transition-all font-medium"
                            >
                                {BANKS.map(b => (
                                    <option key={b} value={b}>{b}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full mt-4 p-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-xl shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-70"
                    >
                        {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
                        {!loading && (isLogin ? <LogIn size={20} /> : <UserPlus size={20} />)}
                    </button>
                    
                </form>

                <div className="mt-8 text-center border-t border-slate-100 pt-6">
                    <p className="text-sm font-medium text-slate-500 mb-2">
                        {isLogin ? "Don't have an account?" : "Already have an account?"}
                    </p>
                    <button 
                        onClick={() => { setIsLogin(!isLogin); setError(null); }}
                        className="text-indigo-600 font-bold hover:text-indigo-800 transition-colors flex items-center justify-center gap-1 mx-auto"
                    >
                        {isLogin ? "Create an account" : "Sign in instead"} <ArrowRight size={16} />
                    </button>
                </div>
                
                {isLogin && (
                    <div className="mt-6 pt-4 border-t border-slate-100 text-center">
                       <p className="text-xs text-slate-400 font-medium">Admin Access: Login with standard credentials</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Login;
