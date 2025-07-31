import apiClient from './apiClient';
import { Review, ReviewStats, RatingDistribution } from '../types';

export interface ReviewsResponse {
  success: boolean;
  data: {
    reviews: Review[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
    stats: ReviewStats;
    ratingDistribution: RatingDistribution[];
  };
}

export interface CanReviewResponse {
  success: boolean;
  canReview: boolean;
  reason?: string;
  orderId?: string;
}

export interface CreateReviewData {
  rating: number;
  title: string;
  comment: string;
  orderId: string;
  images?: Array<{
    public_id: string;
    url: string;
  }>;
}

export interface UserReviewsResponse {
  success: boolean;
  data: {
    reviews: Review[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

class ReviewService {
  // Get all reviews for a product
  async getProductReviews(
    productId: string,
    params?: {
      page?: number;
      limit?: number;
      sort?: 'newest' | 'oldest' | 'highest' | 'lowest' | 'helpful';
      rating?: number;
    }
  ): Promise<ReviewsResponse> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.sort) queryParams.append('sort', params.sort);
    if (params?.rating) queryParams.append('rating', params.rating.toString());

    const url = `/reviews/product/${productId}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get(url);
    return response.data;
  }

  // Check if user can review a product
  async canUserReview(productId: string): Promise<CanReviewResponse> {
    const response = await apiClient.get(`/reviews/product/${productId}/can-review`);
    return response.data;
  }

  // Create a new review
  async createReview(productId: string, reviewData: CreateReviewData): Promise<{ success: boolean; message: string; data: Review }> {
    const response = await apiClient.post(`/reviews/product/${productId}`, reviewData);
    return response.data;
  }

  // Update a review
  async updateReview(
    reviewId: string,
    reviewData: Partial<CreateReviewData>
  ): Promise<{ success: boolean; message: string; data: Review }> {
    const response = await apiClient.put(`/reviews/${reviewId}`, reviewData);
    return response.data;
  }

  // Delete a review
  async deleteReview(reviewId: string): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.delete(`/reviews/${reviewId}`);
    return response.data;
  }

  // Vote on review helpfulness
  async voteReviewHelpful(
    reviewId: string,
    helpful: boolean
  ): Promise<{
    success: boolean;
    message: string;
    data: {
      helpfulVotes: number;
      totalVotes: number;
      userVoted: boolean;
    };
  }> {
    const response = await apiClient.post(`/reviews/${reviewId}/vote`, { helpful });
    return response.data;
  }

  // Get user's reviews
  async getUserReviews(params?: {
    page?: number;
    limit?: number;
  }): Promise<UserReviewsResponse> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const url = `/reviews/my-reviews${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await apiClient.get(url);
    return response.data;
  }
}

export default new ReviewService();
