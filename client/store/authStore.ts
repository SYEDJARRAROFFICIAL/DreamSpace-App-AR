import {create} from "zustand";
import {createJSONStorage, persist} from "zustand/middleware";
import * as SecureStore from "expo-secure-store";
import { secureStorage } from "./storage";

import {
  signupApi,
  loginApi,
  verifyOTPApi,
  forgotPasswordApi,
  resetPasswordApi,
  verifyResetOTPApi,
  logoutApi,
  // googleLoginApi,
  refreshTokenApi,
  updateCustomerProfileApi,
} from "@/api/auth";
import {Customer} from "@/types";

type AuthState = {
  isLoading: boolean;
  isAuthenticated: boolean;
  token: string | null;
  customer: Customer | null;
  resetEmail: string | null;
  setResetEmail: (email: string) => void;
  checkAuth: () => Promise<void>;
  logout: () => Promise<void>;
  signup: (
    username: string,
    email: string,
    password: string
  ) => Promise<{success: boolean; error?: string}>;
  // googleLogin: (
  //   idToken: string
  // ) => Promise<{ success: boolean; error?: string }>;
  login: (
    email: string,
    password: string
  ) => Promise<{success: boolean; error?: string}>;
  refreshAccessToken: () => Promise<boolean>;
  verifyOTP: (
    email: string,
    otp: string
  ) => Promise<{success: boolean; error?: string}>;
  forgotPassword: (
    email: string
  ) => Promise<{success: boolean; error?: string}>;
  resetPassword: (
    email: string,
    password: string,
    confirmPassword: string
  ) => Promise<{success: boolean; error?: string}>;
  verifyResetOTP: (
    email: string,
    otp: string
  ) => Promise<{success: boolean; error?: string}>;
  userProfile: () => Promise<void>;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      token: null,
      customer: null,
      isLoading: false,

      checkAuth: async () => {
        try {
          const customerJson = await SecureStore.getItemAsync("customer");
          const token = await SecureStore.getItemAsync("token");
          const customer = customerJson ? JSON.parse(customerJson) : null;

          // console.log("Checking auth:", customerJson, token, customer);
          
          set({
            isAuthenticated: !!token,
            token,
            customer,
          });
        } catch (error) {
          console.log("Error loading customer data:", error);
        }
      },

      logout: async () => {
        set({isLoading: true});
        try {
          const data = await logoutApi();
          if (!data.success) {
            set({isLoading: false});
            return;
          }
          await SecureStore.deleteItemAsync("customer");
          await SecureStore.deleteItemAsync("token");
          setTimeout(() => {
            set({
              isLoading: false,
              isAuthenticated: false,
              token: null,
              customer: null,
            });
          }, 1000);
        } catch (error: any) {
          set({isLoading: false});
          console.error(error);
        }
      },

      signup: async (username: string, email: string, password: string) => {
        set({isLoading: true});
        try {
          const data = await signupApi(username, email, password);

          await SecureStore.setItemAsync(
            "customer",
            JSON.stringify(data.customer)
          );
          await SecureStore.setItemAsync("token", data.token);

          set({
            isAuthenticated: true,
            token: data.token,
            customer: data.customer,
            isLoading: false,
          });

          return {success: true};
        } catch (error: any) {
          set({isLoading: false});
          console.error(error);
          return {success: false, error: error.message};
        }
      },
      // googleLogin: async (idToken: string) => {
      //   set({ isLoading: true });
      //   try {
      //     const data = await googleLoginApi(idToken);

      //     await SecureStore.setItemAsync(
      //       "customer",
      //       JSON.stringify(data.customer)
      //     );
      //     await SecureStore.setItemAsync("token", data.accessToken);
      //     await SecureStore.setItemAsync("refreshToken", data.refreshToken);
      //     set({
      //       isAuthenticated: true,
      //       token: data.accessToken,
      //       customer: data.customer,
      //       isLoading: false,
      //     });

      //     return { success: true };
      //   } catch (error: any) {
      //     set({ isLoading: false });
      //     console.error(error);
      //     return { success: false, error: error.message };
      //   }
      // },
      login: async (email: string, password: string) => {
        set({isLoading: true});
        try {
          const data = await loginApi(email, password);

          await SecureStore.setItemAsync(
            "customer",
            JSON.stringify(data.customer)
          );

          await SecureStore.setItemAsync("token", data.accessToken);
          await SecureStore.setItemAsync("refreshToken", data.refreshToken);

          set({
            isAuthenticated: true,
            token: data.accessToken,
            customer: data.customer,
            isLoading: false,
          });
          return {success: true};
        } catch (error: any) {
          set({isLoading: false});
          // console.error(error);
          return {success: false, error: error.message};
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
    console.error("Refresh failed:", error);
    return false;
  }
},
      verifyOTP: async (email: string, otp: string) => {
        set({isLoading: true});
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
          return {success: true};
        } catch (error: any) {
          set({isLoading: false});
          console.error(error);
          return {success: false, error: error.message};
        }
      },
      resetPassword: async (
        email: string,
        password: string,
        confirmPassword: string
      ) => {
        set({isLoading: true});
        try {
          const data = await resetPasswordApi(email, password, confirmPassword);
          set({isLoading: false});
          return {success: true};
        } catch (error: any) {
          set({isLoading: false});
          console.error(error);
          return {success: false, error: error.message};
        }
      },
      forgotPassword: async (email: string) => {
        set({isLoading: true});
        try {
          const data = await forgotPasswordApi(email);
          set({isLoading: false});
          return {success: true};
        } catch (error: any) {
          set({isLoading: false});
          console.error(error);
          return {success: false, error: error.message};
        }
      },
      resetEmail: null,
      setResetEmail: (email: string) => {
        set({resetEmail: email});
      },
      verifyResetOTP: async (email: string, otp: string) => {
        set({isLoading: true});
        try {
          const data = await verifyResetOTPApi(email, otp);
          set({isLoading: false});
          return {success: true};
        } catch (error: any) {
          set({isLoading: false});
          console.error(error);
          return {success: false, error: error.message};
        }
      },
      userProfile: async () => {
        set({isLoading: true});
        try {
          const customerJson = await SecureStore.getItemAsync("customer");
          const token = await SecureStore.getItemAsync("token");
          const customer = customerJson ? JSON.parse(customerJson) : null;

          if (!token || !customer) {
            set({isLoading: false, isAuthenticated: false, token: null, customer: null});
            return;
          }

          console.log("Loading user profile:", customerJson, token, customer);
          

          set({
            isAuthenticated: true,
            token,
            customer,
            isLoading: false,
          });
        } catch (error) {
          console.error("Error loading user profile:", error);
          set({isLoading: false, isAuthenticated: false, token: null, customer: null});
        }
      },
      updateProfile: async (updatedCustomer: Customer) => {
        set({isLoading: true});
        try {
          // Get the current token and email from the customer
          const token = get().token || '';
          const email = updatedCustomer.email || get().customer?.email || '';
          
          // Call the API with all required parameters
          const data = await updateCustomerProfileApi(token, email, JSON.stringify(updatedCustomer));

          // Update the customer in secure storage
          await SecureStore.setItemAsync(
            "customer",
            JSON.stringify(data.customer)
          );

          set({
            customer: data.customer,
            isLoading: false,
          });
          return {success: true};
        } catch (error: any) {
          set({isLoading: false});
          console.error(error);
          return {success: false, error: error.message};
        }
      }
    }),

    {
      name: "auth-store",
      storage: createJSONStorage(() => secureStorage), 
      partialize: (state): Partial<AuthState> => ({
        token: state.token,
        customer: state.customer,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
