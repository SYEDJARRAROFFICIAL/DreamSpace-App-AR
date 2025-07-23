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
  getProfileApi,
  changePasswordApi,
  resendOTPApi,
  resendResetOTPApi,
} from "@/api/auth";
import { Customer } from "@/types";
import { handleAuthenticationFailure } from "@/utils/authUtils";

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
  resendOTP: (email: string) => Promise<{ success: boolean; error?: string }>;
  resendResetOTP: (email: string) => Promise<{ success: boolean; error?: string }>;
  userProfile: (skipLoadingState?: boolean) => Promise<void>;
  updateProfile: (updatedCustomer: Customer) => Promise<{ success: boolean; error?: string }>;
  setOptimisticAvatar: (avatar: string | null) => void;
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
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
          const token = await SecureStore.getItemAsync("token");
          
          if (token) {
            // If we have a token, try to fetch fresh profile data
            try {
              const data = await getProfileApi();
              
              // Update stored customer data
              await SecureStore.setItemAsync("customer", JSON.stringify(data.customer));
              
              set({
                isAuthenticated: true,
                token,
                customer: data.customer,
              });
            } catch (error) {
              // If fetching profile fails, fall back to stored data
              console.warn("Failed to fetch fresh profile, using stored data:", error);
              const customerJson = await SecureStore.getItemAsync("customer");
              const customer = customerJson ? JSON.parse(customerJson) : null;
              
              set({
                isAuthenticated: !!token,
                token,
                customer,
              });
            }
          } else {
            set({
              isAuthenticated: false,
              token: null,
              customer: null,
            });
          }
        } catch (error) {
          console.error("Error loading auth state:", error);
          set({
            isAuthenticated: false,
            token: null,
            customer: null,
          });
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
          if (!refreshToken) {
            // Clear auth state if no refresh token
            set({ 
              isAuthenticated: false, 
              token: null, 
              customer: null 
            });
            return false;
          }
          
          const data = await refreshTokenApi(refreshToken);
          if (data.accessToken) {
            await SecureStore.setItemAsync("token", data.accessToken);
            set({ token: data.accessToken, isAuthenticated: true });
            return true;
          }
          return false;
        } catch (error: any) {
          console.log("Refresh token error:", error);
          
          // Use centralized auth failure handler
          await handleAuthenticationFailure();
          
          // Clear local state as well
          set({ 
            isAuthenticated: false, 
            token: null, 
            customer: null 
          });
          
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

      resendOTP: async (email) => {
        set({ isLoading: true });
        try {
          const data = await resendOTPApi(email);
          if (!data.success) {
            set({ isLoading: false });
            return { success: false, error: data.error };
          }
          set({ isLoading: false });
          return { success: true };
        } catch (error: any) {
          console.error("Resend OTP error:", error);
          set({ isLoading: false });
          return { success: false, error: error.message };
        }
      },
      resendResetOTP: async (email) => {
        set({ isLoading: true });
        console.log("Resending reset OTP for email:", email);
        
        try {
          const data = await resendResetOTPApi(email);
          console.log("Resend reset OTP response:", data);
          if (!data.success) {
            set({ isLoading: false });
            return { success: false, error: data.error };
          }
          set({ isLoading: false });
          return { success: true };
        } catch (error: any) {
          console.error("Resend reset OTP error:", error);
          set({ isLoading: false });
          return { success: false, error: error.message };
        }
      },

      userProfile: async (skipLoadingState = false) => {
        if (!skipLoadingState) {
          set({ isLoading: true });
        }
        try {
          const token = await SecureStore.getItemAsync("token");
          if (!token) {
            set({
              isLoading: false,
              isAuthenticated: false,
              token: null,
              customer: null,
            });
            return;
          }

          // Fetch fresh profile data from backend
          const data = await getProfileApi();
          
          // Update stored customer data
          await SecureStore.setItemAsync("customer", JSON.stringify(data.customer));
          
          set({
            isAuthenticated: true,
            token,
            customer: data.customer,
            isLoading: false, // Always set loading to false regardless of skipLoadingState
          });
        } catch (error) {
          console.error("User profile error:", error);
          
          // Try to fall back to stored data instead of clearing everything
          try {
            const customerJson = await SecureStore.getItemAsync("customer");
            const customer = customerJson ? JSON.parse(customerJson) : null;
            const token = await SecureStore.getItemAsync("token");
            
            if (customer && token) {
              set({
                isLoading: false, // Always set loading to false
                isAuthenticated: true,
                token,
                customer,
              });
            } else {
              set({
                isLoading: false, // Always set loading to false
                isAuthenticated: false,
                token: null,
                customer: null,
              });
            }
          } catch (fallbackError) {
            console.error("Fallback error:", fallbackError);
            set({
              isLoading: false, // Always set loading to false
              isAuthenticated: false,
              token: null,
              customer: null,
            });
          }
        }
      },

      updateProfile: async (updatedCustomer) => {
        set({ isLoading: true });
        try {
          const username = updatedCustomer.username || get().customer?.username || "";
          const avatar = updatedCustomer.avatar || get().customer?.avatar || null; 
          const email = updatedCustomer.email || get().customer?.email || "";
          const phoneNumber = updatedCustomer.phoneNumber || get().customer?.phoneNumber || "";
          
          // Use the consolidated API function that handles both file uploads and regular updates
          const response = await updateCustomerProfileApi(username, email, avatar, phoneNumber);
          
          // Update local state with the response data
          const currentCustomer = get().customer;
          if (currentCustomer && response.customer) {
            const updatedCustomerData = {
              ...currentCustomer,
              ...response.customer,
            };
            
            // Update stored customer data
            await SecureStore.setItemAsync("customer", JSON.stringify(updatedCustomerData));
            
            // Update state immediately
            set({ customer: updatedCustomerData, isLoading: false });
          } else {
            set({ isLoading: false });
          }
          
          return { success: true };
        } catch (error: any) {
          console.error("Update profile error:", error);
          set({ isLoading: false });
          return { success: false, error: error.message };
        }
      },
      
      setOptimisticAvatar: (avatar) => {
        const currentCustomer = get().customer;
        if (currentCustomer) {
          set({ 
            customer: { 
              ...currentCustomer, 
              avatar: avatar || currentCustomer.avatar
            } 
          });
        }
      },

      changePassword: async (currentPassword: string, newPassword: string) => {
        set({ isLoading: true });
        try {
          const response = await changePasswordApi(currentPassword, newPassword);
          // console.log("Change password response:", response);
          console.log("Change password successful", response);
          
          set({ isLoading: false });
          return { success: true };
        } catch (error: any) {
          console.log("Change password error:", error);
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
