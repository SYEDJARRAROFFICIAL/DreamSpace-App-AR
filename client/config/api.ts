const API_CONFIG = {

  LIVE_BASE_URL: "https://dream-space-app-be.vercel.app/api/v1",
  LOCAL_BASE_URL: "https://dream-space-app-be.vercel.app/api/v1",

  // LOCAL_BASE_URL: "http://192.168.100.7:3000/api/v1",

  get ENVIRONMENT(): 'live' | 'local' {

    if (typeof __DEV__ !== 'undefined' && __DEV__) {
      return 'local';
    }

    return 'live';
  },
  
};

export const getBaseURL = (): string => {

  const environment = API_CONFIG.ENVIRONMENT;
  const baseUrl = environment === 'live' 
    ? API_CONFIG.LIVE_BASE_URL 
    : API_CONFIG.LOCAL_BASE_URL;
    
  console.log(`🌐 API Environment: ${environment}`);
  console.log(`🔗 Base URL: ${baseUrl}`);
  console.log(`🛠️ __DEV__: ${typeof __DEV__ !== 'undefined' ? __DEV__ : 'undefined'}`);
  
  return baseUrl;
};


export const API_ENDPOINTS = {

  AUTH: {
    LOGIN: '/auth/login',
    SIGNUP: '/auth/signup',
    LOGOUT: '/auth/logout',
    REFRESH_TOKEN: '/auth/refresh-token',
    VERIFY_OTP: '/auth/verify-otp',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    RESEND_OTP: '/auth/resend-otp',
    RESEND_RESET_OTP: '/auth/resend-reset-otp',
    UPDATE_PROFILE: '/auth/update-profile',
    CHANGE_PASSWORD: '/auth/change-password',
    DELETE_ACCOUNT: '/auth',
    GOOGLE_LOGIN: '/google-login',
  },

  PRODUCTS: {
    BASE: '/products',
    BY_ID: (id: string) => `/products/${id}`,
  },
  
  CART: {
    BASE: '/cart',
    ADD: '/cart/add',
    UPDATE: '/cart/update',
    REMOVE: (productId: string) => `/cart/remove/${productId}`,
    CLEAR: '/cart/clear',
  },
  
  ORDERS: {
    BASE: '/order',
    MY_ORDERS: '/order/my',
    BY_ID: (orderId: string) => `/order/${orderId}`,
    CANCEL: (orderId: string) => `/order/${orderId}/cancel`,
  },
  
  WISHLIST: {
    BASE: '/wishlist',
    ADD: '/wishlist/add',
    REMOVE: (productId: string) => `/wishlist/remove/${productId}`,
  },
  
  ADDRESSES: {
    BASE: '/addresses',
    BY_ID: (id: string) => `/addresses/${id}`,
    SET_DEFAULT: (id: string) => `/addresses/${id}/default`,
  },

  PAYMENT: {
    CREATE_INTENT: '/payment/create-intent',
  },
  

  CONTACT: '/contact',
};

export const buildURL = (endpoint: string): string => {
  return `${getBaseURL()}${endpoint}`;
};

export { API_CONFIG };
