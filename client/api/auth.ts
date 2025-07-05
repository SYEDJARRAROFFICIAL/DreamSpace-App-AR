import axios from "axios";
import * as SecureStore from "expo-secure-store";
import api from "./apiClient";

export const refreshTokenApi = async (refreshToken: string) => {
  try {
    const response = await api.post("/auth/refresh-token", { refreshToken });
    console.log("Token refreshed successfully:", response.data);
    
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Token refresh failed");
  }
};



export const signupApi = async (
  username: string,
  email: string,
  password: string
) => {
  try {
    // console.log("signupApi called with:", { username, email, password });
    const response = await api.post("/auth/signup", { username, email, password });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Signup error");
  }
};

export const loginApi = async (email: string, password: string) => {
  try {
    // console.log("Login API called with:", email, password);
    const response = await api.post("/auth/login", { email, password });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Login error");
  }
};

export const verifyOTPApi = async (email: string, otp: string) => {
  try {
    const response = await api.post("/auth/verify-otp", { email, otp });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Verify OTP error");
  }
};

export const forgotPasswordApi = async (email: string) => {
  try {
    const response = await api.post("/auth/forgot-password", { email });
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
    const response = await api.post("/auth/reset-password", {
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
    const response = await api.post("/auth/verify-reset-otp", { email, otp });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Reset OTP error");
  }
};

export const logoutApi = async () => {
  try {
    const refreshToken = await SecureStore.getItemAsync("refreshToken");
    const response = await api.post("/auth/logout", { refreshToken });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Logout error");
  }
};

export const deleteAccountApi = async (id:any) => {
  try {
    const response = await api.delete(`/auth/${id}`);
    console.log("Account deleted successfully:", response.data);
    
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Delete account error");
  }
}

export const updateCustomerProfileApi = async (
  username: string,
  email: string,
  avatar: string | null,
  phoneNumber: string | null,
) => {
  try {
    const response = await api.put("/auth/update-profile", {
      username,
      email,
      avatar,
      phoneNumber,
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Update profile error");
  }
}

export const getAddressesApi = async () => {
  try {
    const response = await api.get("/addresses");
    return response.data.addresses;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Failed to fetch addresses");
  }
};

export const addAddressApi = async (address: any) => {
  try {
    const response = await api.post("/addresses", address);
    return response.data.addresses;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Failed to add address");
  }
};

export const updateAddressApi = async (id: string, updatedData: any) => {
  try {
    const response = await api.put(`/addresses/${id}`, updatedData);
    return response.data.addresses;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Failed to update address");
  }
};

export const deleteAddressApi = async (id: string) => {
  try {
    const response = await api.delete(`/addresses/${id}`);
    return response.data.addresses;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Failed to delete address");
  }
};

export const setDefaultAddressApi = async (id: string) => {
  try {
    const response = await api.patch(`/addresses/${id}/default`);
    return response.data.addresses;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Failed to set default address");
  }
};

// export const googleLoginApi = async (idToken: string) => {
//   try {
//     const response = await api.post("/google-login", { idToken });
//     return response.data;
//   } catch (error: any) {
//     throw new Error(error.response?.data?.message || "Google login error");
//   }
// };
