import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    FlatList,
    RefreshControl,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { Plus, Filter } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import Colors from '../../constants/Colors';
import { Review, ReviewStats, RatingDistribution } from '../../types';
import ReviewService, { ReviewsResponse } from '../../api/reviews';
import ReviewCard from './ReviewCard';
import ReviewForm from './ReviewForm';
import ReviewSummary from './ReviewSummary';
import Button from '../ui/Button';

interface ReviewsSectionProps {
    productId: string;
}

type SortOption = 'newest' | 'oldest' | 'highest' | 'lowest' | 'helpful';

const ReviewsSection: React.FC<ReviewsSectionProps> = ({ productId }) => {
    const { isDark } = useTheme();
    const [reviews, setReviews] = useState<Review[]>([]);
    const [stats, setStats] = useState<ReviewStats>({
        averageRating: 0,
        totalReviews: 0,
        totalHelpfulVotes: 0,
    });
    const [ratingDistribution, setRatingDistribution] = useState<RatingDistribution[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [page, setPage] = useState(1);
    const [canReview, setCanReview] = useState(false);
    const [orderId, setOrderId] = useState<string>('');
    const [showReviewForm, setShowReviewForm] = useState(false);

    // Filters
    const [selectedRating, setSelectedRating] = useState<number | null>(null);
    const [sortBy, setSortBy] = useState<SortOption>('newest');

    useEffect(() => {
        loadReviews(true);
        checkCanReview();
    }, [productId, selectedRating, sortBy]);

    const loadReviews = async (reset = false) => {
        try {
            if (reset) {
                setLoading(true);
                setPage(1);
            } else {
                setLoadingMore(true);
            }

            const currentPage = reset ? 1 : page;
            const response: ReviewsResponse = await ReviewService.getProductReviews(productId, {
                page: currentPage,
                limit: 10,
                sort: sortBy,
                rating: selectedRating || undefined,
            });

            if (reset) {
                setReviews(response.data.reviews);
            } else {
                setReviews(prev => [...prev, ...response.data.reviews]);
            }

            setStats(response.data.stats);
            setRatingDistribution(response.data.ratingDistribution);
            setHasMore(currentPage < response.data.pagination.pages);

            if (!reset) {
                setPage(currentPage + 1);
            }
        } catch (error) {
            console.error('Error loading reviews:', error);
            Alert.alert('Error', 'Failed to load reviews');
        } finally {
            setLoading(false);
            setRefreshing(false);
            setLoadingMore(false);
        }
    };

    const checkCanReview = async () => {
        try {
            const response = await ReviewService.canUserReview(productId);
            setCanReview(response.canReview);
            if (response.orderId) {
                setOrderId(response.orderId);
            }
        } catch (error) {
            console.error('Error checking review eligibility:', error);
        }
    };

    const handleRefresh = () => {
        setRefreshing(true);
        loadReviews(true);
    };

    const handleLoadMore = () => {
        if (!loadingMore && hasMore) {
            loadReviews(false);
        }
    };

    const handleFilterByRating = (rating: number | null) => {
        setSelectedRating(rating);
    };

    const handleSortChange = (sort: SortOption) => {
        setSortBy(sort);
    };

    const handleReviewSubmitted = () => {
        setCanReview(false);
        loadReviews(true);
    };

    const renderSortOptions = () => {
        const options: { label: string; value: SortOption }[] = [
            { label: 'Newest', value: 'newest' },
            { label: 'Oldest', value: 'oldest' },
            { label: 'Highest Rated', value: 'highest' },
            { label: 'Lowest Rated', value: 'lowest' },
            { label: 'Most Helpful', value: 'helpful' },
        ];

        return (
            <View className="flex-row flex-wrap mb-4">
                {options.map((option) => (
                    <TouchableOpacity
                        key={option.value}
                        onPress={() => handleSortChange(option.value)}
                        className={`px-3 py-2 rounded-full mr-2 mb-2 border ${sortBy === option.value
                                ? (isDark
                                    ? 'bg-primary border-primary'
                                    : 'bg-primary border-primary')
                                : (isDark
                                    ? 'bg-transparent border-dark-border'
                                    : 'bg-transparent border-light-border')
                            }`}
                    >
                        <Text
                            className={`text-xs font-medium ${sortBy === option.value
                                    ? 'text-white'
                                    : (isDark ? 'text-dark-text' : 'text-light-text')
                                }`}
                        >
                            {option.label}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
        );
    };

    const renderReviewItem = ({ item }: { item: Review }) => (
        <ReviewCard
            review={item}
            onReviewUpdate={() => loadReviews(true)}
        />
    );

    const renderHeader = () => (
        <View>
            {/* Review Summary */}
            <ReviewSummary
                stats={stats}
                ratingDistribution={ratingDistribution}
                onFilterByRating={handleFilterByRating}
                selectedRating={selectedRating}
            />

            {/* Write Review Button */}
            {canReview && (
                <View className="mb-6">
                    <TouchableOpacity
                        onPress={() => setShowReviewForm(true)}
                        className="bg-primary py-3 px-6 rounded-lg flex-row items-center justify-center"
                        activeOpacity={0.8}
                    >
                        <Plus size={20} color="white" style={{ marginRight: 8 }} />
                        <Text className="text-white font-semibold text-base">
                            Write a Review
                        </Text>
                    </TouchableOpacity>
                </View>
            )}

            {/* Section Header */}
            <View className="flex-row justify-between items-center mb-4">
                <Text
                    className={`text-xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'
                        }`}
                >
                    Customer Reviews
                </Text>
                <TouchableOpacity className="flex-row items-center">
                    <Filter
                        size={16}
                        color={isDark ? Colors.dark.text : Colors.light.text}
                    />
                </TouchableOpacity>
            </View>

            {/* Sort Options */}
            {renderSortOptions()}
        </View>
    );

    const renderFooter = () => {
        if (!loadingMore) return null;
        return (
            <View className="py-4">
                <ActivityIndicator
                    size="small"
                    color={isDark ? Colors.primaryDark : Colors.primary}
                />
            </View>
        );
    };

    const renderEmptyState = () => (
        <View className="items-center py-8">
            <Text
                className={`text-lg font-semibold mb-2 ${isDark ? 'text-dark-text' : 'text-light-text'
                    }`}
            >
                No Reviews Found
            </Text>
            <Text
                className={`text-center ${isDark ? 'text-dark-secondary-text' : 'text-light-secondary-text'
                    }`}
            >
                {selectedRating
                    ? `No ${selectedRating}-star reviews yet`
                    : 'Be the first to review this product!'
                }
            </Text>
        </View>
    );

    if (loading) {
        return (
            <View className="flex-1 justify-center items-center py-8">
                <ActivityIndicator
                    size="large"
                    color={isDark ? Colors.primaryDark : Colors.primary}
                />
                <Text
                    className={`mt-4 ${isDark ? 'text-dark-secondary-text' : 'text-light-secondary-text'
                        }`}
                >
                    Loading reviews...
                </Text>
            </View>
        );
    }

    return (
        <View className="flex-1">
            <FlatList
                data={reviews}
                renderItem={renderReviewItem}
                keyExtractor={(item) => item._id}
                ListHeaderComponent={renderHeader}
                ListFooterComponent={renderFooter}
                ListEmptyComponent={renderEmptyState}
                onEndReached={handleLoadMore}
                onEndReachedThreshold={0.1}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        colors={[isDark ? Colors.primaryDark : Colors.primary]}
                        tintColor={isDark ? Colors.primaryDark : Colors.primary}
                    />
                }
                showsVerticalScrollIndicator={false}
            />

            {/* Review Form Modal */}
            <ReviewForm
                visible={showReviewForm}
                onClose={() => setShowReviewForm(false)}
                productId={productId}
                orderId={orderId}
                onReviewSubmitted={handleReviewSubmitted}
            />
        </View>
    );
};

export default ReviewsSection;
