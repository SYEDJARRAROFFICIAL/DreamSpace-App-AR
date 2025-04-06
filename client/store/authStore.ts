import { create } from "zustand";
import * as SecureStore from "expo-secure-store";

type AuthState = {
  isAuthenticated: boolean;
  token: string | null;
  customer: {
    _id: string;
    username: string;
    email: string;
    avatar?: string;
  } | null;
  setAuth: (token: string, customer: AuthState["customer"]) => void;
  logout: () => void;
  loadToken: () => Promise<void>;
  signup: (
    username: string,
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
};

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  token: null,
  customer: null,
  isLoading: false,

  setAuth: async (token, customer) => {
    await SecureStore.setItemAsync("customer", JSON.stringify(customer));
    await SecureStore.setItemAsync("token", token);
    set({
      isAuthenticated: true,
      token,
      customer,
    });
  },

  logout: async () => {
    await SecureStore.deleteItemAsync("token");
    set({
      isAuthenticated: false,
      token: null,
      customer: null,
    });
  },

  loadToken: async () => {
    const token = await SecureStore.getItemAsync("token");
    if (token) {
      // You can optionally decode or fetch user profile here
      set({
        isAuthenticated: true,
        token,
      });
    }
  },

  signup: async (username: string, email: string, password: string) => {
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
      if (!response.ok) throw new Error(data.message || "Something Went Wrong");

      await SecureStore.setItemAsync("customer", JSON.stringify(data.customer));
      await SecureStore.setItemAsync("token", data.token);
      set({
        isAuthenticated: true,
        token: data.token,
        customer: data.customer,
      });

      return { success: true };
    } catch (error: any) {
      console.error(error);
      return { success: false, error: error.message };
    }
  },
}));
