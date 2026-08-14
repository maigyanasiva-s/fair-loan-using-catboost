import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api', // Node.js backend
});

export const authService = {
    login: (username, password) => api.post('/auth/login', { username, password }),
    register: (username, password, role, bank) => api.post('/auth/register', { username, password, role, bank }),
};

export const loanService = {
    apply: (data, userId, bank) => api.post('/loan/apply', { data, userId, bank }),
    simulate: (data) => api.post('/loan/simulate', data),
    getStatus: (id) => api.get(`/loan/status/${id}`),
};

export const explainService = {
    getLocal: (id) => api.get(`/explain/local/${id}`),
    getGlobal: () => api.get('/explain/global'),
    chat: (messages, loanInfo, explanation) => api.post('/chat', { messages, loanInfo, explanation }),
};

export const fairnessService = {
    getMetrics: () => api.get('/fairness/metrics'),
    toggleMitigation: (enabled) => api.post('/fairness/mitigate', { enabled }),
};

export const adminService = {
    getApplications: (bank = null) => api.get(bank ? `/admin/applications?bank=${encodeURIComponent(bank)}` : `/admin/applications`),
    getFeedback: () => api.get('/admin/feedback'),
};

export const feedbackService = {
    submit: (applicationId, comments) => api.post('/feedback', { applicationId, comments }),
};

export default api;
