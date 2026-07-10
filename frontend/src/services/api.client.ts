import axios from 'axios';

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  withCredentials: true, // Crucial: enables sending/receiving HttpOnly cookies
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('access_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve();
    }
  });

  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Avoid infinite loops if refresh endpoint itself fails with 401
    if (originalRequest.url?.includes('/auth/refresh')) {
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => apiClient(originalRequest))
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshResponse = await apiClient.post('/auth/refresh');
        const newAccessToken = refreshResponse.data?.accessToken;
        if (newAccessToken && typeof window !== 'undefined') {
          localStorage.setItem('access_token', newAccessToken);
        }
        processQueue(null);
        isRefreshing = false;
        return apiClient(originalRequest);
      } catch (refreshError) {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('access_token');
        }
        const error = refreshError as any;
        processQueue(error, null);
        isRefreshing = false;

        // Clear user session store and redirect to login if window is defined
        if (typeof window !== 'undefined') {
          const pathname = window.location.pathname;
          if (pathname !== '/' && pathname !== '/login' && pathname !== '/register') {
            window.location.href = '/login';
          }
        }
        
        const backendMessage = error.response?.data?.message;
        const cleanMsg = (backendMessage === 'Invalid refresh token' || backendMessage === 'Refresh token is missing')
          ? 'Your session has expired. Please sign in again.'
          : (backendMessage || 'Session expired.');

        // Update error message dynamically for frontend queries
        if (error.response?.data) {
          error.response.data.message = cleanMsg;
        } else {
          error.message = cleanMsg;
        }

        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  }
);
