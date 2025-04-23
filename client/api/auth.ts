// src/api/auth.ts
import * as SecureStore from "expo-secure-store";

export const signupApi = async (
  username: string,
  email: string,
  password: string
) => {
  try {
    const response = await fetch(
      "http://192.168.100.7:5000/api/v1/auth/signup",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password }),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Signup error");
    }
    return data;
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const loginApi = async (email: string, password: string) => {
  try {
    const response = await fetch(
      "http://192.168.100.7:5000/api/v1/auth/login",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Login error");
    }
    return data;
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const verifyOTPApi = async (email: string, otp: string) => {
  try {
    const response = await fetch(
      "http://192.168.100.7:5000/api/v1/auth/verify-otp",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Verify OTP error");
    }
    return data;
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const forgotPasswordApi = async (email: string) => {
  try {
    const response = await fetch(
      "http://192.168.100.7:5000/api/v1/auth/forgot-password",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Forgot password error");
    }
    return data;
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const resetPasswordApi = async (
  email: string,
  password: string,
  confirmPassword: string
) => {
  try {
    const data = await fetch(
      "http://192.168.100.7:5000/api/v1/auth/reset-password",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, confirmPassword }),
      }
    );
    if (!data.ok) {
      const errorData = await data.json();
      throw new Error(errorData.message || "Reset password error");
    }
    return await data.json();
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const verifyResetOTPApi = async (email: string, otp: string) => {
  try {
    const response = await fetch(
      "http://192.168.100.7:5000/api/v1/auth/verify-reset-otp",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Reset OTP error");
    }
    return data;
  } catch (error: any) {
    throw new Error(error.message);
  }
};

export const logoutApi = async () => {
  try {
    const response = await fetch(
      "http://192.168.100.7:5000/api/v1/auth/logout",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          refreshToken: await SecureStore.getItemAsync("refreshToken"),
        }),
      }
    );
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Logout error");
    }
    return data;
  } catch (error: any) {
    throw new Error(error.message);
  }
};
export const googleLoginApi = async (idToken: string) => {
  try {
    const response = await fetch(
      "http://192.168.100.7:5000/api/v1/auth/google-login",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      }
    );

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Google login error");
    }
    return data;
  } catch (error: any) {
    throw new Error(error.message);
  }
};
