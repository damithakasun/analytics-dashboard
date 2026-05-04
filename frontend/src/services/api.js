import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3000/api';

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor ───────────────────────────────────────────────────────
apiClient.interceptors.request.use(
  (config) => {
    config.metadata = { startTime: Date.now() };
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor ──────────────────────────────────────────────────────
apiClient.interceptors.response.use(
  (response) => {
    const elapsed = Date.now() - response.config.metadata.startTime;
    if (process.env.NODE_ENV === 'development') {
      console.info(`[API] ${response.config.method?.toUpperCase()} ${response.config.url} → ${response.status} (${elapsed}ms)`);
    }
    return response;
  },
  (error) => {
    if (axios.isAxiosError(error)) {
      const status  = error.response?.status;
      const message = error.response?.data?.message || error.message;
      const newErr  = new Error(message);
      newErr.status = status;
      newErr.original = error;
      return Promise.reject(newErr);
    }
    return Promise.reject(error);
  }
);

// ── API methods ───────────────────────────────────────────────────────────────

/**
 * Fetch analytics data.
 * @returns {{ dailyRevenue: Array, topProducts: Array, meta: object }}
 */
export async function fetchAnalytics() {
  const { data } = await apiClient.get('/analytics');
  return data;
}

/**
 * Fetch backend health.
 */
export async function fetchHealth() {
  const { data } = await apiClient.get('/health');
  return data;
}

export default apiClient;
