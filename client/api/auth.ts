
import * as SecureStore from "expo-secure-store";
import api from "./apiClient";
import { API_ENDPOINTS } from "../config/api";

export const refreshTokenApi = async (refreshToken: string) => {
  try {
    const response = await api.post(API_ENDPOINTS.AUTH.REFRESH_TOKEN, { refreshToken });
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
    const response = await api.post(API_ENDPOINTS.AUTH.SIGNUP, { username, email, password });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Signup error");
  }
};

export const loginApi = async (email: string, password: string) => {
  try {
    // console.log("Login API called with:", email, password);
    const response = await api.post(API_ENDPOINTS.AUTH.LOGIN, { email, password });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Login error");
  }
};

export const verifyOTPApi = async (email: string, otp: string) => {
  try {
    const response = await api.post(API_ENDPOINTS.AUTH.VERIFY_OTP, { email, otp });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Verify OTP error");
  }
};

export const forgotPasswordApi = async (email: string) => {
  try {
    const response = await api.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, { email });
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
    const response = await api.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, {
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
    const response = await api.post(API_ENDPOINTS.AUTH.RESEND_OTP, { email });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Resend OTP error");
  }
};

export const resendResetOTPApi = async (email: string) => {
  try {
    const response = await api.post(API_ENDPOINTS.AUTH.RESEND_RESET_OTP, { email });
    console.log("Resend reset OTP response:", response);
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Resend reset OTP error");
  }
};

export const logoutApi = async () => {
  try {
    const refreshToken = await SecureStore.getItemAsync("refreshToken");
    const response = await api.post(API_ENDPOINTS.AUTH.LOGOUT, { refreshToken });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Logout error");
  }
};

export const deleteAccountApi = async (id:any) => {
  try {
    const response = await api.delete(`${API_ENDPOINTS.AUTH.DELETE_ACCOUNT}/${id}`);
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

      const response = await api.put(API_ENDPOINTS.AUTH.UPDATE_PROFILE, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } else {
      // Use regular JSON for text updates
      const response = await api.put(API_ENDPOINTS.AUTH.UPDATE_PROFILE, {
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
    const response = await api.patch(API_ENDPOINTS.AUTH.CHANGE_PASSWORD, {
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
    const response = await api.get(API_ENDPOINTS.ADDRESSES.BASE);
    return response.data.addresses;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Failed to fetch addresses");
  }
};

export const addAddressApi = async (address: any) => {
  try {
    const response = await api.post(API_ENDPOINTS.ADDRESSES.BASE, address);
    return response.data.addresses;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Failed to add address");
  }
};

export const updateAddressApi = async (id: string, updatedData: any) => {
  try {
    const response = await api.put(API_ENDPOINTS.ADDRESSES.BY_ID(id), updatedData);
    return response.data.addresses;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Failed to update address");
  }
};

export const deleteAddressApi = async (id: string) => {
  try {
    const response = await api.delete(API_ENDPOINTS.ADDRESSES.BY_ID(id));
    return response.data.addresses;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Failed to delete address");
  }
};

export const setDefaultAddressApi = async (id: string) => {
  try {
    const response = await api.patch(API_ENDPOINTS.ADDRESSES.SET_DEFAULT(id));
    return response.data.addresses;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Failed to set default address");
  }
};

export const googleLoginApi = async (idToken: string) => {
  try {
    const response = await api.post(API_ENDPOINTS.AUTH.GOOGLE_LOGIN, { idToken });
    return response.data;
  } catch (error: any) {
    throw new Error(error.response?.data?.message || "Google login error");
  }
};
