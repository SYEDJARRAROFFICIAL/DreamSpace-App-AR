import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';

export const handleAuthenticationFailure = async () => {
  try {
    // Clear all stored authentication data
    await SecureStore.deleteItemAsync("token");
    await SecureStore.deleteItemAsync("refreshToken");
    await SecureStore.deleteItemAsync("customer");

    console.log("Authentication cleared - user redirected to login");
  } catch (error) {
    console.error("Error during auth cleanup:", error);
  }
};

export const isAuthenticationError = (error: any): boolean => {
  return (
    (error?.response?.status === 401) ||
    (error?.message?.includes("Session expired")) ||
    (error?.message?.includes("Token expired")) ||
    (error?.message?.includes("Invalid token")) ||
    (error?.message?.includes("Unauthorized"))
  );
};
