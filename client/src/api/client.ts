import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Request interceptor to attach JWT Token
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('gramsetu_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // If 401 and token was invalid, optional cleanup
    if (error.response?.status === 401) {
      const isAuthRoute = error.config?.url?.includes('/auth/verify-otp') || error.config?.url?.includes('/auth/request-otp');
      if (!isAuthRoute && localStorage.getItem('gramsetu_token')) {
        // Token expired or invalid
        console.warn('Session expired or unauthorized.');
      }
    }

    const customError = {
      message: error.response?.data?.message || error.message || 'Network communication error',
      status: error.response?.status,
      data: error.response?.data,
      code: error.response?.data?.code,
    };
    return Promise.reject(customError);
  }
);
