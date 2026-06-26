import axios from 'axios';
import Cookies from 'js-cookie';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

api.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? Cookies.get('token') : null;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message || error.message;
    
    // Only log to console if it's not a 401 (unauthorized) 
    // or if we are not in the login/register process
    if (status !== 401) {
      console.error(`[API Error] ${status}: ${message}`, error.config?.url);
    } else {
      // If 401 happens on a non-auth route, it might mean the session expired
      if (!error.config?.url?.includes('/auth/')) {
        Cookies.remove('token');
      }
    }
    
    return Promise.reject(error);
  }
);


export default api;
