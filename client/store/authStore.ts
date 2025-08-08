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
  updateCustomerProfileApi,
  deleteAccountApi,
  getProfileApi,
  changePasswordApi,
  resendOTPApi,
  resendResetOTPApi,
} from "@/api/auth";
import { Customer } from "@/types";
import { handleAuthenticationFailure, isAuthenticationError } from "@/utils/authUtils";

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
  otpRequestCount: number;
  resetOtpRequestCount: number;

  setResetEmail: (email: string) => void;
  checkAuth: () => Promise<void>;
  logout: () => Promise<void>;
  signup: (username: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  verifyOTP: (email: string, otp: string) => Promise<{ success: boolean; error?: string }>;
  forgotPassword: (email: string) => Promise<{ success: boolean; error?: string }>;
  resetPassword: (email: string, password: string, confirmPassword: string) => Promise<{ success: boolean; error?: string }>;
  verifyResetOTP: (email: string, otp: string) => Promise<{ success: boolean; error?: string }>;
  resendOTP: (email: string) => Promise<{ success: boolean; error?: string; remainingRequests?: number }>;
  resendResetOTP: (email: string) => Promise<{ success: boolean; error?: string; remainingRequests?: number }>;
  userProfile: (skipLoadingState?: boolean) => Promise<void>;
  updateProfile: (updatedCustomer: Customer) => Promise<{ success: boolean; error?: string }>;
  setOptimisticAvatar: (avatar: string | null) => void;
  changePassword: (currentPassword: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
  deleteAccount: () => Promise<{ success: boolean; error?: string }>;
  resetOtpCounts: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isLoading: false,
      isAuthenticated: false,
      token: null,
      customer: null,
      resetEmail: null,
      otpRequestCount: 1, // Start at 1 because initial signup/forgot-password counts as first request
      resetOtpRequestCount: 1,

      setResetEmail: (email) => set({ resetEmail: email }),

      resetOtpCounts: () => set({ otpRequestCount: 1, resetOtpRequestCount: 1 }),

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
            otpRequestCount: 1, // Reset to 1 for new signup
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
          set({ 
            isLoading: false,
            resetOtpRequestCount: 1 // Reset to 1 for new forgot password flow
          });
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
        const { otpRequestCount } = get();
        
        // Check if limit reached (3 total requests including initial)
        if (otpRequestCount >= 3) {
          console.log("AuthStore: OTP request limit reached");
          return { 
            success: false, 
            error: "Maximum OTP requests reached. Please try again later.",
            remainingRequests: 0
          };
        }

        set({ isLoading: true });
        console.log("AuthStore: Resending OTP for email:", email, "Request count:", otpRequestCount);
        
        try {
          const data = await resendOTPApi(email);
          console.log("AuthStore: Resend OTP API response:", data);
          
          // Check for both success and status formats
          const isSuccess = data.success === true || data.status === "success";
          
          if (!isSuccess) {
            console.error("AuthStore: Resend OTP failed with error:", data.error || data.message);
            set({ isLoading: false });
            return { success: false, error: data.error || data.message || "Failed to resend OTP" };
          }
          
          // Increment request count on successful resend
          const newCount = otpRequestCount + 1;
          set({ isLoading: false, otpRequestCount: newCount });
          
          console.log("AuthStore: Resend OTP successful, new count:", newCount);
          return { 
            success: true, 
            remainingRequests: 3 - newCount 
          };
        } catch (error: any) {
          console.error("AuthStore: Resend OTP exception:", error);
          set({ isLoading: false });
          return { 
            success: false, 
            error: error.message || "Network error. Please try again." 
          };
        }
      },
      resendResetOTP: async (email) => {
        const { resetOtpRequestCount } = get();
        
        // Check if limit reached (3 total requests including initial)
        if (resetOtpRequestCount >= 3) {
          console.log("AuthStore: Reset OTP request limit reached");
          return { 
            success: false, 
            error: "Maximum OTP requests reached. Please try again later.",
            remainingRequests: 0
          };
        }

        set({ isLoading: true });
        console.log("Resending reset OTP for email:", email, "Request count:", resetOtpRequestCount);
        
        try {
          const data = await resendResetOTPApi(email);
          console.log("Resend reset OTP response:", data);
          
          // Check for both success and status formats
          const isSuccess = data.success === true || data.status === "success";
          
          if (!isSuccess) {
            set({ isLoading: false });
            return { success: false, error: data.error || data.message || "Failed to resend reset OTP" };
          }
          
          // Increment request count on successful resend
          const newCount = resetOtpRequestCount + 1;
          set({ isLoading: false, resetOtpRequestCount: newCount });
          
          return { 
            success: true, 
            remainingRequests: 3 - newCount 
          };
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
          
          // Let interceptor handle auth errors automatically
          if (isAuthenticationError(error)) {
            return { success: false, error: "Session expired. Please login again." };
          }
          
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
          console.log("Change password successful", response);
          
          set({ isLoading: false });
          return { success: true };
        } catch (error: any) {
          console.log("Change password error:", error);
          set({ isLoading: false });
          
          // Let interceptor handle auth errors automatically
          if (isAuthenticationError(error)) {
            return { success: false, error: "Session expired. Please login again." };
          }
          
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
