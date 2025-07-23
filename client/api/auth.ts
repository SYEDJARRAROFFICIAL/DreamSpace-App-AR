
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

export const resendOTPApi = async (email: string) => {
  try {
    const response = await api.post("/auth/resend-otp", { email });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Resend OTP error");
  }
};

export const resendResetOTPApi = async (email: string) => {
  try {
    const response = await api.post("/auth/resend-reset-otp", { email });
    console.log("Resend reset OTP response:", response);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Resend reset OTP error");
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
    // Check if avatar is a file that needs to be uploaded
    const needsFileUpload = avatar && (
      (typeof avatar === 'string' && avatar.startsWith('file://')) ||
      (typeof avatar === 'object')
    );

    if (needsFileUpload) {
      // Use FormData for file uploads
      const formData = new FormData();
      formData.append('username', username);
      formData.append('email', email);
      if (phoneNumber) {
        formData.append('phoneNumber', phoneNumber);
      }
      
      // Handle file upload
      if (avatar) {
        if (typeof avatar === 'string' && avatar.startsWith('file://')) {
          // It's a local file URI (from image picker)
          const uriParts = avatar.split('.');
          const fileType = uriParts[uriParts.length - 1];
          
          formData.append('avatar', {
            uri: avatar,
            name: `avatar.${fileType}`,
            type: `image/${fileType}`,
          } as any);
        } else if (typeof avatar === 'string') {
          // It's a base64 string or URL
          formData.append('avatar', avatar);
        } else {
          // It's already a file object
          formData.append('avatar', avatar);
        }
      }

      const response = await api.put("/auth/update-profile", formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } else {
      // Use regular JSON for text updates
      const response = await api.put("/auth/update-profile", {
        username,
        email,
        avatar,
        phoneNumber,
      });
      return response.data;
    }
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Update profile error");
  }
}

export const getProfileApi = async () => {
  try {
    const response = await api.get("/auth/profile");
    
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Get profile error");
  }
}

export const changePasswordApi = async (
  currentPassword: string,
  newPassword: string,
) => {
  try {
    const response = await api.patch("/auth/change-password", {
      currentPassword,
      newPassword,
    });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Change password error");
  }
};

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

export const googleLoginApi = async (idToken: string) => {
  try {
    const response = await api.post("/google-login", { idToken });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Google login error");
  }
};
