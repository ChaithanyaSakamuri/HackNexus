import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const axiosClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Crucial for sending HTTP-only cookies
});

// Request Interceptor (useful if we ever need to append custom headers)
axiosClient.interceptors.request.use(
  (config) => {
    // Operations before request is sent
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor (translates standard backend error responses cleanly)
axiosClient.interceptors.response.use(
  (response) => {
    // If the response is successful, return the data part directly
    return response.data;
  },
  (error) => {
    // Normalize errors to match the backend unified error format
    const fallbackError = {
      success: false,
      message: 'Network error or server unreachable. Please try again.',
      errors: [],
    };

    if (error.response && error.response.data) {
      return Promise.reject(error.response.data);
    }

    return Promise.reject(fallbackError);
  }
);

export default axiosClient;
