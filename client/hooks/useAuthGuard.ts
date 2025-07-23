import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/authStore';

export const useAuthGuard = () => {
  const router = useRouter();
  const { isAuthenticated, token, checkAuth } = useAuthStore();

  useEffect(() => {
    const initAuth = async () => {
      await checkAuth();
      
      // If user is not authenticated, redirect to login
      if (!isAuthenticated && !token) {
        router.replace('/(auth)/login');
      }
    };

    initAuth();
  }, []);

  // Watch for auth changes and redirect accordingly
  useEffect(() => {
    if (!isAuthenticated && !token) {
      router.replace('/(auth)/login');
    }
  }, [isAuthenticated, token]);

  return { isAuthenticated, token };
};
