import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { Check, Clock } from 'lucide-react';

const StatusTracker = () => {
    const { user } = useAuth();
    const [applications, setApplications] = useState([]);

    useEffect(() => {
        // Fetch all specific to user if possible, but admin API returns all, we filter on frontend for simplicity
        adminService.getApplications().then(res => {
            const userApps = res.data.filter(app => app.userId === user.id);
            setApplications(userApps);
        });
    }, [user.id]);

    if (!applications.length) {
        return (
            <div className="text-center p-20 bg-white rounded-3xl shadow-sm border border-slate-200">
                <p className="text-xl font-bold text-slate-400">No applications found.</p>
                <Link to="/student/apply" className="inline-block mt-4 text-indigo-600 font-bold hover:underline">Start a new application</Link>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <h1 className="text-3xl font-black text-slate-900 mb-6">My Applications</h1>
            
            {applications.map((app) => (
                <div key={app.id} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{new Date(app.timestamp).toLocaleDateString()}</p>
                            <h3 className="text-xl font-black text-slate-900 text-indigo-600">{app.id}</h3>
                        </div>
                        <Link to={`/student/result/${app.id}`} className="px-4 py-2 bg-indigo-50 text-indigo-700 font-bold rounded-xl hover:bg-indigo-100 transition-colors">
                            View Deep AI Explanation
                        </Link>
                    </div>

                    <div className="relative">
                        <div className="absolute left-6 top-1/2 -mt-0.5 w-[calc(100%-3rem)] h-1 bg-slate-100 rounded"></div>
                        <div className="absolute left-6 top-1/2 -mt-0.5 w-full h-1 bg-green-500 rounded transition-all duration-1000"></div>
                        
                        <div className="relative flex justify-between">
                            <Step active={true} completed={true} label="Submitted" />
                            <Step active={true} completed={true} label="Under Review" />
                            <Step active={true} completed={true} label="Model Evaluation" />
                            <Step active={true} completed={true} label="Decision Generated" />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

const Step = ({ active, completed, label }) => (
    <div className="flex items-center flex-col gap-2 relative z-10">
        <div className={`w-12 h-12 rounded-full border-4 flex items-center justify-center bg-white transition-colors ${completed ? 'border-green-500 text-green-500' : (active ? 'border-indigo-600 text-indigo-600' : 'border-slate-200 text-slate-300')}`}>
            {completed ? <Check strokeWidth={3} size={20} /> : <Clock strokeWidth={3} size={20} />}
        </div>
        <span className={`text-xs font-black uppercase tracking-wider ${completed || active ? 'text-slate-700' : 'text-slate-400'}`}>{label}</span>
    </div>
);

export default StatusTracker;
