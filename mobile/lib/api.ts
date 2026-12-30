import axios from "axios";

// Set EXPO_PUBLIC_API_URL in mobile/.env  (example: http://192.168.1.12:3000/api)
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000/api";

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

let authToken: string | null = null;
let onUnauthorized: (() => void) | null = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
};

export const setUnauthorizedHandler = (handler: (() => void) | null) => {
  onUnauthorized = handler;
};

// send the JWT with every request:  Authorization: Bearer <token>
api.interceptors.request.use((config) => {
  if (authToken) config.headers.Authorization = `Bearer ${authToken}`;
  return config;
});

// expired / invalid token -> sign the user out
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && authToken && onUnauthorized) onUnauthorized();
    return Promise.reject(error);
  }
);

export const getErrorMessage = (error: any): string => {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.request) return "Cannot reach the server. Check EXPO_PUBLIC_API_URL and your network.";
  return error?.message || "Something went wrong";
};

// kept so existing hooks (const api = useApi()) work unchanged
export const useApi = () => api;

export default api;
