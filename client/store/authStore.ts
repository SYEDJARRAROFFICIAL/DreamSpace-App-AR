import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";

import {
  signupApi,
  loginApi,
  verifyOTPApi,
  forgotPasswordApi,
  resetPasswordApi,
  verifyResetOTPApi,
  logoutApi,
  refreshTokenApi,
  updateCustomerProfileApi,
  deleteAccountApi,
} from "@/api/auth";
import { Customer } from "@/types";

// Hybrid storage: use SecureStore for sensitive keys, AsyncStorage for everything else
const hybridStorage = {
  getItem: async (key: string) => {
    if (["token", "refreshToken", "customer"].includes(key)) {
      const value = await SecureStore.getItemAsync(key);
      return value ?? null;
    }
    const json = await AsyncStorage.getItem(key);
    return json;
  },
  setItem: async (key: string, value: string) => {
    if (["token", "refreshToken", "customer"].includes(key)) {
      await SecureStore.setItemAsync(key, value);
    } else {
      await AsyncStorage.setItem(key, value);
    }
  },
  removeItem: async (key: string) => {
    if (["token", "refreshToken", "customer"].includes(key)) {
      await SecureStore.deleteItemAsync(key);
    } else {
      await AsyncStorage.removeItem(key);
    }
  },
};

type AuthState = {
  isLoading: boolean;
  isAuthenticated: boolean;
  token: string | null;
  customer: Customer | null;
  resetEmail: string | null;

  setResetEmail: (email: string) => void;
  checkAuth: () => Promise<void>;
  logout: () => Promise<void>;
  signup: (username: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  refreshAccessToken: () => Promise<boolean>;
  verifyOTP: (email: string, otp: string) => Promise<{ success: boolean; error?: string }>;
  forgotPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  resetPassword: (email: string, password: string, confirmPassword: string) => Promise<{ success: boolean; error?: string }>;
  verifyResetOTP: (email: string, otp: string) => Promise<{ success: boolean; error?: string }>;
  userProfile: () => Promise<void>;
  updateProfile: (updatedCustomer: Customer) => Promise<{ success: boolean; error?: string }>;
  deleteAccount: () => Promise<{ success: boolean; error?: string }>;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isLoading: false,
      isAuthenticated: false,
      token: null,
      customer: null,
      resetEmail: null,

      setResetEmail: (email) => set({ resetEmail: email }),

      checkAuth: async () => {
        try {
          const customerJson = await SecureStore.getItemAsync("customer");
          const token = await SecureStore.getItemAsync("token");
          const customer = customerJson ? JSON.parse(customerJson) : null;

          set({
            isAuthenticated: !!token,
            token,
            customer,
          });
        } catch (error) {
          console.error("Error loading auth state:", error);
        }
      },

      logout: async () => {
        set({ isLoading: true });
        try {
          const data = await logoutApi();
          if (!data.success) {
            set({ isLoading: false });
            return;
          }
          await SecureStore.deleteItemAsync("customer");
          await SecureStore.deleteItemAsync("token");
          await SecureStore.deleteItemAsync("refreshToken");
          
          setTimeout(() => {
            set({
              isLoading: false,
              isAuthenticated: false,
              token: null,
              customer: null,
            });
          }, 1000);
        } catch (error) {
          console.error("Logout error:", error);
          set({ isLoading: false });
        }
      },

      signup: async (username, email, password) => {
        set({ isLoading: true });
        try {
          const data = await signupApi(username, email, password);
          await SecureStore.setItemAsync("customer", JSON.stringify(data.customer));
          await SecureStore.setItemAsync("token", data.token);
          set({
            isAuthenticated: true,
            token: data.token,
            customer: data.customer,
            isLoading: false,
          });
          return { success: true };
        } catch (error: any) {
          console.error("Signup error:", error);
          set({ isLoading: false });
          return { success: false, error: error.message };
        }
      },

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const data = await loginApi(email, password);
          await SecureStore.setItemAsync("customer", JSON.stringify(data.customer));
          await SecureStore.setItemAsync("token", data.accessToken);
          await SecureStore.setItemAsync("refreshToken", data.refreshToken);
          console.log("Login successful, storing data:",  data.customer);
          
          set({
            isAuthenticated: true,
            token: data.accessToken,
            customer: data.customer,
            isLoading: false,
          });
          return { success: true };
        } catch (error: any) {
          console.error("Login error:", error);
          set({ isLoading: false });
          return { success: false, error: error.message };
        }
      },

      refreshAccessToken: async () => {
        try {
          const refreshToken = await SecureStore.getItemAsync("refreshToken");
          if (!refreshToken) return false;
          const data = await refreshTokenApi(refreshToken);
          if (data.accessToken) {
            await SecureStore.setItemAsync("token", data.accessToken);
            set({ token: data.accessToken, isAuthenticated: true });
            return true;
          }
          return false;
        } catch (error: any) {
          console.error("Refresh token error:", error);
          return false;
        }
      },

      verifyOTP: async (email, otp) => {
        set({ isLoading: true });
        try {
          const data = await verifyOTPApi(email, otp);
          await SecureStore.setItemAsync("customer", JSON.stringify(data.user));
          await SecureStore.setItemAsync("token", data.token);
          set({
            isAuthenticated: true,
            token: data.token,
            customer: data.user,
            isLoading: false,
          });
          return { success: true };
        } catch (error: any) {
          console.error("Verify OTP error:", error);
          set({ isLoading: false });
          return { success: false, error: error.message };
        }
      },

      forgotPassword: async (email) => {
        set({ isLoading: true });
        try {
          await forgotPasswordApi(email);
          set({ isLoading: false });
          return { success: true };
        } catch (error: any) {
          console.error("Forgot password error:", error);
          set({ isLoading: false });
          return { success: false, error: error.message };
        }
      },

      resetPassword: async (email, password, confirmPassword) => {
        set({ isLoading: true });
        try {
          await resetPasswordApi(email, password, confirmPassword);
          set({ isLoading: false });
          return { success: true };
        } catch (error: any) {
          console.error("Reset password error:", error);
          set({ isLoading: false });
          return { success: false, error: error.message };
        }
      },

      verifyResetOTP: async (email, otp) => {
        set({ isLoading: true });
        try {
          await verifyResetOTPApi(email, otp);
          set({ isLoading: false });
          return { success: true };
        } catch (error: any) {
          console.error("Verify reset OTP error:", error);
          set({ isLoading: false });
          return { success: false, error: error.message };
        }
      },

      userProfile: async () => {
        set({ isLoading: true });
        try {
          const customerJson = await SecureStore.getItemAsync("customer");
          const token = await SecureStore.getItemAsync("token");
          const customer = customerJson ? JSON.parse(customerJson) : null;
          if (!token || !customer) {
            set({
              isLoading: false,
              isAuthenticated: false,
              token: null,
              customer: null,
            });
            return;
          }
          set({
            isAuthenticated: true,
            token,
            customer,
            isLoading: false,
          });
        } catch (error) {
          console.error("User profile error:", error);
          set({
            isLoading: false,
            isAuthenticated: false,
            token: null,
            customer: null,
          });
        }
      },

      updateProfile: async (updatedCustomer) => {
        set({ isLoading: true });
        try {
          const username = updatedCustomer.username || get().customer?.username || "";
          const avatar = updatedCustomer.avatar || get().customer?.avatar || null; 
          const email = updatedCustomer.email || get().customer?.email || "";
          const phoneNumber = updatedCustomer.phoneNumber || get().customer?.phoneNumber || "";
          const data = await updateCustomerProfileApi(username, email,avatar, phoneNumber);
          await SecureStore.setItemAsync("customer", JSON.stringify(data.customer));
          set({ customer: data.customer, isLoading: false });
          return { success: true };
        } catch (error: any) {
          console.error("Update profile error:", error);
          set({ isLoading: false });
          return { success: false, error: error.message };
        }
      },
      deleteAccount: async () => {
        set({ isLoading: true });
        try {
          const token = await SecureStore.getItemAsync("token");
          if (!token) throw new Error("No authentication token found");
          
          // Call the API to delete the account
          const response = await deleteAccountApi(get().customer?._id);
          console.log("Delete account response:", response);
          
          if (response.status==="success") {
            // Clear stored data
            await SecureStore.deleteItemAsync("customer");
            await SecureStore.deleteItemAsync("token");
            await SecureStore.deleteItemAsync("refreshToken"); 
            set({
              isAuthenticated: false,
              token: null,
              customer: null,
              isLoading: false,
            });

            return { success: true };
          } else {
            throw new Error(response.data.message || "Failed to delete account");
          }
        } catch (error: any) {
          console.error("Delete account error:", error);
          set({ isLoading: false });
          return { success: false, error: error.message };
        }
      }
    }),
    {
      name: "auth-store",
      storage: createJSONStorage(() => hybridStorage),
      partialize: (state) => ({
        token: state.token,
        customer: state.customer,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
