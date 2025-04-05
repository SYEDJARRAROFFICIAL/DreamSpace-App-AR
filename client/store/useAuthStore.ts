// src/stores/authStore.ts
import { create } from "zustand";

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  setToken: (token: string) => void;
  setUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  login: (user: User, token: string): void => {
    set({
      user,
      token,
      isAuthenticated: true,
    });
  },
  logout: (): void => {
    set({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  },
  setToken: (token: string): void => set({ token }),
  setUser: (user: User): void => set({ user }),
}));
