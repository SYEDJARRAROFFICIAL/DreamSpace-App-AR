import { create } from "zustand";
import * as SecureStore from "expo-secure-store";

type AuthState = {
  isLoading: boolean;
  isAuthenticated: boolean;
  token: string | null;
  customer: {
    _id: string;
    username: string;
    email: string;
    avatar?: string;
  } | null;
  checkAuth: (token: string, customer: AuthState["customer"]) => void;
  logout: () => void;
  signup: (
    username: string,
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  login: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  verifyOTP: (
    email: string,
    otp: string
  ) => Promise<{ success: boolean; error?: string }>;
};

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  token: null,
  customer: null,
  isLoading: false,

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
      console.log("Error loading customer data:", error);
    }
  },

  logout: async () => {
    set({ isLoading: true });

    await SecureStore.deleteItemAsync("token");
    await SecureStore.deleteItemAsync("customer");
    setTimeout(() => {
      set({
        isLoading: false,
        isAuthenticated: false,
        token: null,
        customer: null,
      });
    }, 1000);
  },

  signup: async (username: string, email: string, password: string) => {
    set({ isLoading: true });
    try {
      const response = await fetch(
        "http://192.168.100.7:5000/api/v1/auth/signup",
        {
          headers: {
            "Content-Type": "application/json",
          },
          method: "POST",
          body: JSON.stringify({ username, email, password }),
        }
      );

      const data = await response.json();
      console.log("API response:", data);

      if (!response.ok) throw new Error(data.message || "Something Went Wrong");

      console.log("Token type:", typeof data.token);
      console.log("Token value:", data.token);

      await SecureStore.setItemAsync("customer", JSON.stringify(data.customer));
      await SecureStore.setItemAsync("token", JSON.stringify(data.token));
      set({
        isAuthenticated: true,
        token: data.token,
        customer: data.customer,
        isLoading: false,
      });

      return { success: true };
    } catch (error: any) {
      set({ isLoading: false });
      console.error(error);
      return { success: false, error: error.message };
    }
  },
  login: async (email: string, password: string) => {
    set({ isLoading: true });
    try {
      const response = await fetch(
        "http://192.168.100.7:5000/api/v1/auth/login",
        {
          headers: {
            "Content-Type": "application/json",
          },
          method: "POST",
          body: JSON.stringify({ email, password }),
        }
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something Went Wrong");
      }
      console.log("API response:", data);
      console.log("Token type:", typeof data.accessToken);
      console.log("Token value:", data.accessToken);

      console.log("Customer data:", data.customer);
      await SecureStore.setItemAsync("customer", JSON.stringify(data.customer));

      await SecureStore.setItemAsync("token", data.accessToken);

      set({
        isAuthenticated: true,
        token: data.accessToken,
        customer: data.customer,
        isLoading: false,
      });
      return { success: true };
    } catch (error: any) {
      set({ isLoading: false });
      console.error(error);
      return { success: false, error: error.message };
    }
  },
  verifyOTP: async (email: string, otp: string) => {
    set({ isLoading: true });
    try {
      const response = await fetch(
        "http://192.168.100.7:5000/api/v1/auth/verify-otp",
        {
          headers: {
            "Content-Type": "application/json",
          },
          method: "POST",
          body: JSON.stringify({ email, otp }),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Something Went Wrong");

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
      set({ isLoading: false });
      console.error(error);
      return { success: false, error: error.message };
    }
  },
}));
