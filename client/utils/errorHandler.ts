import { isAuthenticationError, handleAuthenticationFailure } from './authUtils';

export interface ErrorResult {
  success: false;
  error: string;
  isAuthError?: boolean;
}

export interface SuccessResult<T = any> {
  success: true;
  data?: T;
}

export type ApiResult<T = any> = SuccessResult<T> | ErrorResult;

/**
 * Centralized error handler for API calls
 * Automatically handles authentication errors and provides consistent error responses
 */
export const handleError = async (
  error: any,
  context?: string,
  customErrorMessage?: string
): Promise<ErrorResult> => {
  const errorContext = context ? ` in ${context}` : '';
  console.error(`API Error${errorContext}:`, error);

  if (isAuthenticationError(error)) {
    console.warn(`Authentication error${errorContext} - will be handled by interceptor`);
    return {
      success: false,
      error: customErrorMessage || "Session expired. Please login again.",
      isAuthError: true
    };
  }

  // Extract meaningful error message
  const errorMessage = 
    error?.response?.data?.message || 
    error?.message || 
    customErrorMessage ||
    `An error occurred${errorContext}`;

  return {
    success: false,
    error: errorMessage
  };
};

/**
 * Wrapper for API calls that provides consistent error handling
 */
export const withErrorHandling = async <T>(
  apiCall: () => Promise<T>,
  context?: string,
  customErrorMessage?: string
): Promise<ApiResult<T>> => {
  try {
    const result = await apiCall();
    return { success: true, data: result };
  } catch (error) {
    return await handleError(error, context, customErrorMessage);
  }
};
