import axios from 'axios';
import type {
  User,
  RnDProject,
  PatentCheck,
  Registration,
  ClinicalTrial,
  ProductionBatch,
  QualityTest,
  Deviation,
  ChangeRequest,
  ProductRelease,
  DailyReport,
  Notification,
} from '../types';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export interface LoginResponse {
  token: string;
  user: User;
}

export const authAPI = {
  login: (email: string, password: string): Promise<LoginResponse> =>
    api.post('/auth/login', { email, password }).then((res) => res.data),
};

export const userAPI = {
  getProfile: (): Promise<User> =>
    api.get('/users/profile').then((res) => res.data),
  getAll: (): Promise<User[]> =>
    api.get('/users').then((res) => res.data),
};

export const rndAPI = {
  getAll: (): Promise<RnDProject[]> =>
    api.get('/rnd').then((res) => res.data),
  getById: (id: string): Promise<RnDProject> =>
    api.get(`/rnd/${id}`).then((res) => res.data),
  create: (data: Partial<RnDProject>): Promise<RnDProject> =>
    api.post('/rnd', data).then((res) => res.data),
  update: (id: string, data: Partial<RnDProject>): Promise<RnDProject> =>
    api.put(`/rnd/${id}`, data).then((res) => res.data),
  getPatentChecks: (projectId: string): Promise<PatentCheck[]> =>
    api.get(`/rnd/${projectId}/patent-checks`).then((res) => res.data),
  runPatentCheck: (projectId: string): Promise<PatentCheck> =>
    api.post(`/rnd/${projectId}/patent-check`).then((res) => res.data),
};

export const registrationAPI = {
  getAll: (): Promise<Registration[]> =>
    api.get('/registrations').then((res) => res.data),
  getById: (id: string): Promise<Registration> =>
    api.get(`/registrations/${id}`).then((res) => res.data),
  create: (data: Partial<Registration>): Promise<Registration> =>
    api.post('/registrations', data).then((res) => res.data),
  update: (id: string, data: Partial<Registration>): Promise<Registration> =>
    api.put(`/registrations/${id}`, data).then((res) => res.data),
};

export const clinicalAPI = {
  getAll: (): Promise<ClinicalTrial[]> =>
    api.get('/clinical').then((res) => res.data),
  getById: (id: string): Promise<ClinicalTrial> =>
    api.get(`/clinical/${id}`).then((res) => res.data),
  create: (data: Partial<ClinicalTrial>): Promise<ClinicalTrial> =>
    api.post('/clinical', data).then((res) => res.data),
  update: (id: string, data: Partial<ClinicalTrial>): Promise<ClinicalTrial> =>
    api.put(`/clinical/${id}`, data).then((res) => res.data),
};

export const productionAPI = {
  getAll: (): Promise<ProductionBatch[]> =>
    api.get('/production').then((res) => res.data),
  getById: (id: string): Promise<ProductionBatch> =>
    api.get(`/production/${id}`).then((res) => res.data),
  create: (data: Partial<ProductionBatch>): Promise<ProductionBatch> =>
    api.post('/production', data).then((res) => res.data),
  update: (id: string, data: Partial<ProductionBatch>): Promise<ProductionBatch> =>
    api.put(`/production/${id}`, data).then((res) => res.data),
};

export const qualityAPI = {
  getAll: (): Promise<QualityTest[]> =>
    api.get('/quality').then((res) => res.data),
  getById: (id: string): Promise<QualityTest> =>
    api.get(`/quality/${id}`).then((res) => res.data),
  create: (data: Partial<QualityTest>): Promise<QualityTest> =>
    api.post('/quality', data).then((res) => res.data),
  update: (id: string, data: Partial<QualityTest>): Promise<QualityTest> =>
    api.put(`/quality/${id}`, data).then((res) => res.data),
};

export const deviationAPI = {
  getAll: (): Promise<Deviation[]> =>
    api.get('/deviations').then((res) => res.data),
  getById: (id: string): Promise<Deviation> =>
    api.get(`/deviations/${id}`).then((res) => res.data),
  create: (data: Partial<Deviation>): Promise<Deviation> =>
    api.post('/deviations', data).then((res) => res.data),
  update: (id: string, data: Partial<Deviation>): Promise<Deviation> =>
    api.put(`/deviations/${id}`, data).then((res) => res.data),
  close: (id: string): Promise<Deviation> =>
    api.post(`/deviations/${id}/close`).then((res) => res.data),
};

export const changeAPI = {
  getAll: (): Promise<ChangeRequest[]> =>
    api.get('/changes').then((res) => res.data),
  getById: (id: string): Promise<ChangeRequest> =>
    api.get(`/changes/${id}`).then((res) => res.data),
  create: (data: Partial<ChangeRequest>): Promise<ChangeRequest> =>
    api.post('/changes', data).then((res) => res.data),
  update: (id: string, data: Partial<ChangeRequest>): Promise<ChangeRequest> =>
    api.put(`/changes/${id}`, data).then((res) => res.data),
  approve: (id: string, stepId: string, comments: string): Promise<ChangeRequest> =>
    api.post(`/changes/${id}/approve`, { stepId, comments }).then((res) => res.data),
};

export const releaseAPI = {
  getAll: (): Promise<ProductRelease[]> =>
    api.get('/releases').then((res) => res.data),
  getById: (id: string): Promise<ProductRelease> =>
    api.get(`/releases/${id}`).then((res) => res.data),
  create: (data: Partial<ProductRelease>): Promise<ProductRelease> =>
    api.post('/releases', data).then((res) => res.data),
  approve: (id: string): Promise<ProductRelease> =>
    api.post(`/releases/${id}/approve`).then((res) => res.data),
};

export const reportAPI = {
  getAll: (): Promise<DailyReport[]> =>
    api.get('/reports').then((res) => res.data),
  getById: (id: string): Promise<DailyReport> =>
    api.get(`/reports/${id}`).then((res) => res.data),
  generate: (): Promise<DailyReport> =>
    api.post('/reports/generate').then((res) => res.data),
  getStatistics: (): Promise<{
    overview: {
      avgBatchCount: number;
      avgPassRate: number;
      totalNewDeviations: number;
      totalClosedDeviations: number;
      reportCount: number;
    };
    recentReports: DailyReport[];
    deviationStats: {
      open: number;
      investigating: number;
      actionTaken: number;
      closed: number;
      total: number;
    };
  }> => api.get('/reports/statistics').then((res) => res.data),
};

export const notificationAPI = {
  getAll: (): Promise<Notification[]> =>
    api.get('/notifications').then((res) => res.data),
  getUnreadCount: (): Promise<{ count: number }> =>
    api.get('/notifications/unread-count').then((res) => res.data),
  create: (data: Partial<Notification>): Promise<Notification> =>
    api.post('/notifications', data).then((res) => res.data),
  markAsRead: (id: string): Promise<Notification> =>
    api.post(`/notifications/${id}/read`).then((res) => res.data),
  markAllAsRead: (): Promise<void> =>
    api.post('/notifications/read-all').then((res) => res.data),
};

export default api;
