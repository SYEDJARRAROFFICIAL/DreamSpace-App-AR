import axios from "axios";
import * as SecureStore from "expo-secure-store";
import { handleAuthenticationFailure } from "../utils/authUtils";
import { getBaseURL, API_ENDPOINTS } from "../config/api";

// Axios instance
const api = axios.create({
  baseURL: getBaseURL(),
  timeout: 30000, // 30 seconds timeout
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

// Internal refresh token function (moved here to avoid circular dependency)
const refreshTokenInternal = async (refreshToken: string) => {
  try {
    // Create a separate axios instance to avoid interceptor loops
    const refreshApi = axios.create({
      baseURL: getBaseURL(),
      headers: {
        "Content-Type": "application/json",
      },
    });
    
    const response = await refreshApi.post(API_ENDPOINTS.AUTH.REFRESH_TOKEN, { 
      refreshToken 
    });
    console.log("Token refreshed successfully:", response.data);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Token refresh failed");
  }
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

          // Use internal refresh function to avoid circular dependency
          const data = await refreshTokenInternal(refreshToken);

          // Update stored tokens
          await SecureStore.setItemAsync("token", data.accessToken);
          if (data.refreshToken) {
            await SecureStore.setItemAsync("refreshToken", data.refreshToken);
          }

          // Update the failed request with new token
          originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;

          // Process the queue with the new token
          processQueue(null, data.accessToken);

          resolve(data.accessToken);
        } catch (refreshError) {
          console.log("Token refresh failed:", refreshError);
          
          // Clear tokens and redirect to login
          await SecureStore.deleteItemAsync("token");
          await SecureStore.deleteItemAsync("refreshToken");

          // Process the queue with error
          processQueue(refreshError, null);

          // Handle authentication failure
          await handleAuthenticationFailure();

          reject(refreshError);
        } finally {
          isRefreshing = false;
          refreshInProgress = null;
        }
      });

      try {
        await refreshInProgress;
        return api(originalRequest);
      } catch (refreshError) {
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
