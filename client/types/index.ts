export interface OtpInfo {
  code: string;
  expiresAt: Date;
}

export interface Customer {
  _id: string;
  username: string;
  email: string;
  phoneNumber: string;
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
  _id?: string; 
}

export type ThemeType = "light" | "dark";

export type Product = {
  id: any;
  _id: string;
  name: string;
  slug: string;
  stock: number;
  brand: string;
  price: number;
  description: string;
  categories: string;
  category?: string;
  images: Array<{url: string}>;
  image: string;
  isFeatured: boolean;
  isRecent: boolean;
  createdAt: string;
  updatedAt: string;
  isCarousel: boolean;
  isAR: boolean;
  model3d?: {
    url: string;
    public_id: string;
    filename: string;
  }; // 3D model file data for AR
  rating?: number;
  ratings: {
    average: number;
    count: number;
  };
};
