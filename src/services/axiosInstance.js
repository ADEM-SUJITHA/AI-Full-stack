import axios from 'axios';

const getApiBaseUrl = () => {
  const env = localStorage.getItem('lms_api_env') || 'live';
  return env === 'local' 
    ? 'http://localhost:5000/api/v1' 
    : (import.meta.env.VITE_API_BASE_URL || 'https://brillon-tasks-1.onrender.com/api/v1');
};

const axiosInstance = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
});

// Dynamic configuration on every request
axiosInstance.interceptors.request.use(
  (config) => {
    config.baseURL = getApiBaseUrl();
    const token = sessionStorage.getItem('lms_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interception for unwrapping envelopes and handling 401s
axiosInstance.interceptors.response.use(
  (response) => {
    if (response.data && response.data.success && response.data.hasOwnProperty('data')) {
      return response.data.data;
    }
    return response.data;
  },
  (error) => {
    const status = error.response ? error.response.status : null;
    if (status === 401) {
      if (sessionStorage.getItem('lms_token')) {
        sessionStorage.removeItem('lms_token');
        sessionStorage.removeItem('lms_role');
        window.dispatchEvent(new Event('lms-session-expired'));
      }
    }
    const message = error.response?.data?.error || error.response?.data?.message || error.message;
    const customError = new Error(message);
    customError.status = status;
    customError.response = error.response;
    return Promise.reject(customError);
  }
);

export default axiosInstance;
