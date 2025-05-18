import axios from "axios";
import * as SecureStore from "expo-secure-store";

const api = axios.create({
<<<<<<< HEAD
  baseURL: "http://192.168.10.2:3000/api/v1/auth",
=======
  baseURL: "http://192.168.1.12:3000/api/v1/auth",
>>>>>>> bef8663fd377c94159de802292d741b722bed093
  headers: {
    "Content-Type": "application/json",
  },
});

export const signupApi = async (
  username: string,
  email: string,
  password: string
) => {
  try {
    console.log("signupApi called with:", { username, email, password });
    const response = await api.post("/signup", { username, email, password });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Signup error");
  }
};

export const loginApi = async (email: string, password: string) => {
  try {
    console.log("Login API called with:", email, password);
    const response = await api.post("/login", { email, password });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Login error");
  }
};

export const verifyOTPApi = async (email: string, otp: string) => {
  try {
    const response = await api.post("/verify-otp", { email, otp });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Verify OTP error");
  }
};

export const forgotPasswordApi = async (email: string) => {
  try {
    const response = await api.post("/forgot-password", { email });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Forgot password error");
  }
};

export const resetPasswordApi = async (
  email: string,
  password: string,
  confirmPassword: string
) => {
  try {
    const response = await api.post("/reset-password", {
      email,
      password,
      confirmPassword,
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Reset password error");
  }
};

export const verifyResetOTPApi = async (email: string, otp: string) => {
  try {
    const response = await api.post("/verify-reset-otp", { email, otp });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Reset OTP error");
  }
};

export const logoutApi = async () => {
  try {
    const refreshToken = await SecureStore.getItemAsync("refreshToken");
    const response = await api.post("/logout", { refreshToken });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Logout error");
  }
};

export const googleLoginApi = async (idToken: string) => {
  try {
    const response = await api.post("/google-login", { idToken });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Google login error");
  }
};
