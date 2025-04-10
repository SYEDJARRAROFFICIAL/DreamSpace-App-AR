import { useAuthStore } from "../store/authStore";

export const useAuth = () => {
  return useAuthStore((state) => ({
    isAuthenticated: state.isAuthenticated,
    isLoading: state.isLoading,
    token: state.token,
    customer: state.customer,
    checkAuth: state.checkAuth,
    logout: state.logout,
    signup: state.signup,
    login: state.login,
    verifyOTP: state.verifyOTP,
  }));
};
