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
  expiresAt?: Date;
  createdAt: string;
  updatedAt: string;
  password?: string;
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

export type Product = {
  _id: string;
  name: string;
  slug: string;
  price: number;
  description: string;
  category: string;
  images: { url: string; public_id: string }[];
  isFeatured: boolean;
  isNew: boolean;
  createdAt: string;
};
