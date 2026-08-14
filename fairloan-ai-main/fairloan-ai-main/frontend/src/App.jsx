import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import DashboardLayout from './layouts/DashboardLayout';

// Lazy loading components
const Login = lazy(() => import('./pages/Login'));
const StudentDashboard = lazy(() => import('./pages/student/StudentDashboard'));
const ApplicationForm = lazy(() => import('./pages/student/ApplicationForm'));
const ResultPage = lazy(() => import('./pages/student/ResultPage'));
const StatusTracker = lazy(() => import('./pages/student/StatusTracker'));
const FairnessInfo = lazy(() => import('./pages/student/FairnessInfo'));

const LenderDashboard = lazy(() => import('./pages/lender/LenderDashboard'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));

const ProtectedRoute = ({ children, role }) => {
    const { user, loading } = useAuth();

    if (loading) return <div className="p-8">Loading...</div>;
    if (!user) return <Navigate to="/login" />;
    
    // Simple role check
    if (role === 'STUDENT' && user.role !== 'STUDENT') return <Navigate to="/login" />;
    if (role === 'LENDER' && user.role !== 'LENDER') return <Navigate to="/login" />;
    if (role === 'ADMIN' && user.role !== 'ADMIN') return <Navigate to="/login" />;

    return <DashboardLayout role={user.role}>{children}</DashboardLayout>;
};

function App() {
    return (
        <Router>
            <AuthProvider>
                <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
                    <Routes>
                        <Route path="/login" element={<Login />} />

                        <Route path="/student/*" element={
                            <ProtectedRoute role="STUDENT">
                                <Routes>
                                    <Route path="dashboard" element={<StudentDashboard />} />
                                    <Route path="apply" element={<ApplicationForm />} />
                                    <Route path="status" element={<StatusTracker />} />
                                    <Route path="result/:id" element={<ResultPage />} />
                                    <Route path="fairness" element={<FairnessInfo />} />
                                    <Route path="*" element={<Navigate to="dashboard" />} />
                                </Routes>
                            </ProtectedRoute>
                        } />

                        <Route path="/lender/*" element={
                            <ProtectedRoute role="LENDER">
                                <Routes>
                                    <Route path="dashboard" element={<LenderDashboard />} />
                                    <Route path="result/:id" element={<ResultPage />} />
                                    <Route path="*" element={<Navigate to="dashboard" />} />
                                </Routes>
                            </ProtectedRoute>
                        } />

                        <Route path="/admin/*" element={
                            <ProtectedRoute role="ADMIN">
                                <Routes>
                                    <Route path="dashboard" element={<AdminDashboard />} />
                                    <Route path="fairness" element={<FairnessInfo />} />
                                    <Route path="users" element={<div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200"><h1 className="text-2xl font-black text-slate-900 mb-4">Manage Users</h1><p className="text-slate-500 font-medium">User management interface coming soon.</p></div>} />
                                    <Route path="*" element={<Navigate to="dashboard" />} />
                                </Routes>
                            </ProtectedRoute>
                        } />

                        <Route path="*" element={<Navigate to="/login" />} />
                    </Routes>
                </Suspense>
            </AuthProvider>
        </Router>
    );
}

export default App;
