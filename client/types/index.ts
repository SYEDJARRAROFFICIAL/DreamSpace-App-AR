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

export interface Review {
  _id: string;
  userId: {
    _id: string;
    username: string;
    avatar?: string;
    email: string;
  };
  productId: string;
  orderId: string;
  rating: number;
  title: string;
  comment: string;
  images: Array<{
    public_id: string;
    url: string;
  }>;
  isVerified: boolean;
  helpfulVotes: number;
  totalVotes: number;
  helpfulBy: string[];
  response?: {
    message: string;
    respondedBy: string;
    respondedAt: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ReviewStats {
  averageRating: number;
  totalReviews: number;
  totalHelpfulVotes: number;
}

export interface RatingDistribution {
  _id: number;
  count: number;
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
  rating?: number;
  ratings: {
    average: number;
    count: number;
  };
  model3d?: {
    url: string;
    public_id?: string;
  };
};
