export interface OtpInfo {
  code: string;
  expiresAt: Date;
}

export interface Customer {
  _id: string;
  username: string;
  email: string;
  avatar: string;
  isVerified: boolean;
  otp?: OtpInfo;
  otpVerified: boolean;
  expiresAt?: Date;
  createdAt: string;
  updatedAt: string;
  password?: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  description: string;
  rating: number;
  isNew?: boolean;
}

export interface Category {
  id: string;
  name: string;
  image: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type ThemeType = "light" | "dark";
