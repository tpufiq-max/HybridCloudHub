import axios from 'axios';
import { getSupabaseClient } from '../lib/supabaseClient.js';
import { BACKEND_UNAVAILABLE_MESSAGE, isBackendUnavailable } from '../utils/backendErrors.js';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use(async (config) => {
  const { data, error } = await getSupabaseClient().auth.getSession();
  if (error) throw error;
  const accessToken = data.session?.access_token;
  if (!accessToken) throw new Error('Sign in before using FastAPI infrastructure operations.');
  config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error instanceof Error && isBackendUnavailable(error)) {
      error.message = BACKEND_UNAVAILABLE_MESSAGE;
    } else if (error.response?.data?.detail && error instanceof Error) {
      const { detail } = error.response.data;
      error.message = typeof detail === 'string' ? detail : JSON.stringify(detail);
    }
    return Promise.reject(error);
  },
);

export default apiClient;
