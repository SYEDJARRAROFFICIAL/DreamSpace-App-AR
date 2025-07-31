import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Star } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import Colors from '../../constants/Colors';
import { ReviewStats, RatingDistribution } from '../../types';

interface ReviewSummaryProps {
    stats: ReviewStats;
    ratingDistribution: RatingDistribution[];
    onFilterByRating: (rating: number | null) => void;
    selectedRating: number | null;
}

const ReviewSummary: React.FC<ReviewSummaryProps> = ({
    stats,
    ratingDistribution,
    onFilterByRating,
    selectedRating,
}) => {
    const { isDark } = useTheme();

    const renderStars = (rating: number, size: number = 16) => {
        return (
            <View className="flex-row">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        size={size}
                        color={Colors.common.warning}
                        fill={star <= rating ? Colors.common.warning : 'none'}
                        style={{ marginRight: 2 }}
                    />
                ))}
            </View>
        );
    };

    const getRatingDistributionData = () => {
        const distribution = [5, 4, 3, 2, 1].map((rating) => {
            const found = ratingDistribution.find((item) => item._id === rating);
            return {
                rating,
                count: found ? found.count : 0,
                percentage: stats.totalReviews > 0
                    ? Math.round(((found ? found.count : 0) / stats.totalReviews) * 100)
                    : 0,
            };
        });
        return distribution;
    };

    const distributionData = getRatingDistributionData();

    if (stats.totalReviews === 0) {
        return (
            <View
                className={`p-6 rounded-xl mb-4 border ${isDark
                        ? 'bg-dark-card border-dark-border'
                        : 'bg-light-card border-light-border'
                    }`}
            >
                <Text
                    className={`text-center text-lg font-bold ${isDark ? 'text-dark-text' : 'text-light-text'
                        }`}
                >
                    No Reviews Yet
                </Text>
                <Text
                    className={`text-center mt-2 ${isDark ? 'text-dark-secondary-text' : 'text-light-secondary-text'
                        }`}
                >
                    Be the first to review this product!
                </Text>
            </View>
        );
    }

    return (
        <View
            className={`p-6 rounded-xl mb-4 border ${isDark
                    ? 'bg-dark-card border-dark-border'
                    : 'bg-light-card border-light-border'
                }`}
        >
            {/* Overall Rating */}
            <View className="flex-row items-center mb-6">
                <View className="items-center mr-8">
                    <Text
                        className={`text-4xl font-black ${isDark ? 'text-dark-text' : 'text-light-text'
                            }`}
                    >
                        {stats.averageRating.toFixed(1)}
                    </Text>
                    {renderStars(Math.round(stats.averageRating), 20)}
                    <Text
                        className={`text-sm mt-1 ${isDark ? 'text-dark-secondary-text' : 'text-light-secondary-text'
                            }`}
                    >
                        {stats.totalReviews} review{stats.totalReviews !== 1 ? 's' : ''}
                    </Text>
                </View>

                {/* Rating Distribution */}
                <View className="flex-1">
                    {distributionData.map((item) => (
                        <TouchableOpacity
                            key={item.rating}
                            onPress={() =>
                                onFilterByRating(selectedRating === item.rating ? null : item.rating)
                            }
                            className={`flex-row items-center mb-2 p-2 rounded-lg ${selectedRating === item.rating
                                    ? (isDark ? 'bg-dark-border' : 'bg-light-border')
                                    : 'bg-transparent'
                                }`}
                            activeOpacity={0.7}
                        >
                            <View className="flex-row items-center w-12">
                                <Text
                                    className={`text-sm font-medium ${isDark ? 'text-dark-text' : 'text-light-text'
                                        }`}
                                >
                                    {item.rating}
                                </Text>
                                <Star
                                    size={12}
                                    color={Colors.common.warning}
                                    fill={Colors.common.warning}
                                    style={{ marginLeft: 4 }}
                                />
                            </View>

                            <View className="flex-1 mx-3">
                                <View
                                    className={`h-2 rounded-full ${isDark ? 'bg-dark-border' : 'bg-light-border'
                                        }`}
                                >
                                    <View
                                        className="h-2 rounded-full bg-yellow-400"
                                        style={{ width: `${item.percentage}%` }}
                                    />
                                </View>
                            </View>

                            <View className="w-12 items-end">
                                <Text
                                    className={`text-xs ${isDark ? 'text-dark-secondary-text' : 'text-light-secondary-text'
                                        }`}
                                >
                                    {item.count}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* Filter Options */}
            <View className="flex-row justify-between items-center">
                <TouchableOpacity
                    onPress={() => onFilterByRating(null)}
                    className={`px-4 py-2 rounded-full border ${selectedRating === null
                            ? (isDark
                                ? 'bg-primary border-primary'
                                : 'bg-primary border-primary')
                            : (isDark
                                ? 'bg-transparent border-dark-border'
                                : 'bg-transparent border-light-border')
                        }`}
                >
                    <Text
                        className={`font-medium ${selectedRating === null
                                ? 'text-white'
                                : (isDark ? 'text-dark-text' : 'text-light-text')
                            }`}
                    >
                        All Reviews
                    </Text>
                </TouchableOpacity>

                <Text
                    className={`text-sm ${isDark ? 'text-dark-secondary-text' : 'text-light-secondary-text'
                        }`}
                >
                    {selectedRating
                        ? `Showing ${selectedRating}-star reviews`
                        : `Showing all ${stats.totalReviews} reviews`
                    }
                </Text>
            </View>
        </View>
    );
};

export default ReviewSummary;
