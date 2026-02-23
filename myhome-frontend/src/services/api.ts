import axios, { AxiosInstance } from 'axios';
import { AuthTokens } from '@/types';
import useAuthStore from '@/store/authStore';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = useAuthStore.getState().refreshToken;
        if (refreshToken) {
          const { data } = await axios.post(`${API_URL}/api/auth/refresh-token`, {
            refreshToken,
          });

          const { tokens } = data.data;
          useAuthStore.setState({
            accessToken: tokens.accessToken,
            refreshToken: tokens.refreshToken,
          });

          api.defaults.headers.common.Authorization = `Bearer ${tokens.accessToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        useAuthStore.getState().logout();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  register: (email: string, password: string, firstName: string, lastName: string, organizationName: string) =>
    api.post('/api/auth/register', {
      email,
      password,
      firstName,
      lastName,
      organizationName,
    }),

  login: (email: string, password: string) =>
    api.post('/api/auth/login', { email, password }),

  refreshToken: (refreshToken: string) =>
    api.post('/api/auth/refresh-token', { refreshToken }),

  getProfile: () =>
    api.get('/api/auth/me'),
};

// Renewals API
export const renewalsAPI = {
  list: (orgId: string) =>
    api.get(`/api/organizations/${orgId}/renewals`),

  get: (orgId: string, renewalId: string) =>
    api.get(`/api/organizations/${orgId}/renewals/${renewalId}`),

  create: (orgId: string, data: any) =>
    api.post(`/api/organizations/${orgId}/renewals`, data),

  update: (orgId: string, renewalId: string, data: any) =>
    api.patch(`/api/organizations/${orgId}/renewals/${renewalId}`, data),

  delete: (orgId: string, renewalId: string) =>
    api.delete(`/api/organizations/${orgId}/renewals/${renewalId}`),

  complete: (orgId: string, renewalId: string) =>
    api.post(`/api/organizations/${orgId}/renewals/${renewalId}/complete`),
};

// Risk Scores API
export const riskAPI = {
  getRiskScores: (orgId: string) =>
    api.get(`/api/organizations/${orgId}/risk-scores`),

  getCashPressure: (orgId: string) =>
    api.get(`/api/organizations/${orgId}/cash-pressure`),

  getCompliancePrediction: (orgId: string) =>
    api.get(`/api/organizations/${orgId}/compliance-prediction`),

  getResilienceScore: (orgId: string) =>
    api.get(`/api/organizations/${orgId}/resilience-score`),

  runCashSimulator: (orgId: string, params: any) =>
    api.post(`/api/organizations/${orgId}/cash-simulator`, params),
};

export default api;
