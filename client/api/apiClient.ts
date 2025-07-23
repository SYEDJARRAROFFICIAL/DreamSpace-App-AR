import axios from "axios";
import * as SecureStore from "expo-secure-store";
import { refreshTokenApi } from "./auth";
import { handleAuthenticationFailure } from "../utils/authUtils";

// Axios instance
const api = axios.create({
  baseURL: "http://192.168.100.7:3000/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
});

// --- Token Refresh State ---
let isRefreshing = false;
let failedQueue: any[] = [];

// Publicly exposed: allows other parts of app to wait for refresh completion
export let refreshInProgress: Promise<string> | null = null;

// Queue processor
const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Request Interceptor: Attach token to headers
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response Interceptor: Handle token expiration
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // If a refresh is already in progress, queue the request
      if (isRefreshing && refreshInProgress) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        });
      }

      isRefreshing = true;

      // Create and expose the refresh promise
      refreshInProgress = new Promise(async (resolve, reject) => {
        try {
          const refreshToken = await SecureStore.getItemAsync("refreshToken");
          if (!refreshToken) {
            throw new Error("No refresh token available");
          }

          const data = await refreshTokenApi(refreshToken);
          const newToken = data.accessToken;

          await SecureStore.setItemAsync("token", newToken);
          api.defaults.headers.common["Authorization"] = `Bearer ${newToken}`;

          processQueue(null, newToken);
          resolve(newToken);
        } catch (err) {
          console.log("Token refresh failed:", err);
          
          // Use the centralized auth failure handler
          await handleAuthenticationFailure();
          
          processQueue(err, null);
          reject(new Error("Session expired. Please log in again."));
        } finally {
          isRefreshing = false;
          refreshInProgress = null;
        }
      });

      // Wait for token refresh to complete, then retry original request
      try {
        const newToken = await refreshInProgress;
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (err) {
        // If refresh failed, don't retry - let the error propagate
        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
