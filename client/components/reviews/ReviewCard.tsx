import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Image,
    Modal,
    TextInput,
    Alert,
    ScrollView,
    Dimensions,
} from 'react-native';
import { Star, ThumbsUp, ThumbsDown, Edit, Trash2, Camera, X } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import Colors from '../../constants/Colors';
import { Review } from '../../types';
import ReviewService from '../../api/reviews';
import Button from '../ui/Button';

const { width } = Dimensions.get('window');

interface ReviewCardProps {
    review: Review;
    onReviewUpdate?: () => void;
    canEdit?: boolean;
    showProduct?: boolean;
}

const ReviewCard: React.FC<ReviewCardProps> = ({
    review,
    onReviewUpdate,
    canEdit = false,
    showProduct = false,
}) => {
    const { isDark } = useTheme();
    const [isEditModalVisible, setIsEditModalVisible] = useState(false);
    const [editForm, setEditForm] = useState({
        rating: review.rating,
        title: review.title,
        comment: review.comment,
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    const handleVoteHelpful = async (helpful: boolean) => {
        try {
            await ReviewService.voteReviewHelpful(review._id, helpful);
            onReviewUpdate?.();
        } catch (error) {
            Alert.alert('Error', 'Failed to vote on review');
        }
    };

    const handleEdit = async () => {
        if (!editForm.title.trim() || !editForm.comment.trim()) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setIsSubmitting(true);
        try {
            await ReviewService.updateReview(review._id, editForm);
            setIsEditModalVisible(false);
            onReviewUpdate?.();
            Alert.alert('Success', 'Review updated successfully');
        } catch (error) {
            Alert.alert('Error', 'Failed to update review');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = () => {
        Alert.alert(
            'Delete Review',
            'Are you sure you want to delete this review?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await ReviewService.deleteReview(review._id);
                            onReviewUpdate?.();
                            Alert.alert('Success', 'Review deleted successfully');
                        } catch (error) {
                            Alert.alert('Error', 'Failed to delete review');
                        }
                    },
                },
            ]
        );
    };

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

    return (
        <>
            <View
                className={`p-4 mb-4 rounded-xl border ${isDark
                    ? 'bg-dark-card border-dark-border'
                    : 'bg-light-card border-light-border'
                    }`}
            >
                {/* Header */}
                <View className="flex-row justify-between items-start mb-3">
                    <View className="flex-1">
                        <View className="flex-row items-center mb-2">
                            {review.userId.avatar ? (
                                <Image
                                    source={{ uri: review.userId.avatar }}
                                    className="w-8 h-8 rounded-full mr-3"
                                />
                            ) : (
                                <View
                                    className={`w-8 h-8 rounded-full mr-3 items-center justify-center ${isDark ? 'bg-dark-border' : 'bg-light-border'
                                        }`}
                                >
                                    <Text
                                        className={`font-bold ${isDark ? 'text-dark-text' : 'text-light-text'
                                            }`}
                                    >
                                        {review.userId.username.charAt(0).toUpperCase()}
                                    </Text>
                                </View>
                            )}
                            <View className="flex-1">
                                <Text
                                    className={`font-semibold ${isDark ? 'text-dark-text' : 'text-light-text'
                                        }`}
                                >
                                    {review.userId.username}
                                    {review.isVerified && (
                                        <Text className="text-green-500 text-xs"> ✓ Verified Purchase</Text>
                                    )}
                                </Text>
                                <Text
                                    className={`text-xs ${isDark ? 'text-dark-secondary-text' : 'text-light-secondary-text'
                                        }`}
                                >
                                    {formatDate(review.createdAt)}
                                </Text>
                            </View>
                        </View>
                        {renderStars(review.rating, 18)}
                    </View>

                    {canEdit && (
                        <View className="flex-row">
                            <TouchableOpacity
                                onPress={() => setIsEditModalVisible(true)}
                                className="p-2 mr-2"
                            >
                                <Edit
                                    size={16}
                                    color={isDark ? Colors.dark.secondaryText : Colors.light.secondaryText}
                                />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={handleDelete} className="p-2">
                                <Trash2
                                    size={16}
                                    color={Colors.common.error}
                                />
                            </TouchableOpacity>
                        </View>
                    )}
                </View>

                {/* Review Content */}
                <Text
                    className={`font-bold text-lg mb-2 ${isDark ? 'text-dark-text' : 'text-light-text'
                        }`}
                >
                    {review.title}
                </Text>
                <Text
                    className={`mb-3 leading-5 ${isDark ? 'text-dark-secondary-text' : 'text-light-secondary-text'
                        }`}
                >
                    {review.comment}
                </Text>

                {/* Review Images */}
                {review.images && review.images.length > 0 && (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
                        {review.images.map((image, index) => (
                            <Image
                                key={index}
                                source={{ uri: image.url }}
                                className="w-20 h-20 rounded-lg mr-2"
                                resizeMode="cover"
                            />
                        ))}
                    </ScrollView>
                )}

                {/* Helpful Votes */}
                <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center">
                        <TouchableOpacity
                            onPress={() => handleVoteHelpful(true)}
                            className="flex-row items-center mr-4 p-2 rounded-lg"
                            style={{
                                backgroundColor: isDark
                                    ? 'rgba(255,255,255,0.1)'
                                    : 'rgba(0,0,0,0.05)',
                            }}
                        >
                            <ThumbsUp
                                size={14}
                                color={isDark ? Colors.dark.text : Colors.light.text}
                            />
                            <Text
                                className={`ml-1 text-xs ${isDark ? 'text-dark-text' : 'text-light-text'
                                    }`}
                            >
                                {review.helpfulVotes}
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => handleVoteHelpful(false)}
                            className="flex-row items-center p-2 rounded-lg"
                            style={{
                                backgroundColor: isDark
                                    ? 'rgba(255,255,255,0.1)'
                                    : 'rgba(0,0,0,0.05)',
                            }}
                        >
                            <ThumbsDown
                                size={14}
                                color={isDark ? Colors.dark.text : Colors.light.text}
                            />
                        </TouchableOpacity>
                    </View>

                    {review.totalVotes > 0 && (
                        <Text
                            className={`text-xs ${isDark ? 'text-dark-secondary-text' : 'text-light-secondary-text'
                                }`}
                        >
                            {Math.round((review.helpfulVotes / review.totalVotes) * 100)}% found helpful
                        </Text>
                    )}
                </View>

                {/* Admin Response */}
                {review.response && (
                    <View
                        className={`mt-3 p-3 rounded-lg border-l-4 ${isDark
                            ? 'bg-dark-inputBackground border-blue-500'
                            : 'bg-blue-50 border-blue-500'
                            }`}
                    >
                        <Text
                            className={`font-semibold mb-1 ${isDark ? 'text-dark-text' : 'text-light-text'
                                }`}
                        >
                            Response from Seller
                        </Text>
                        <Text
                            className={`${isDark ? 'text-dark-secondary-text' : 'text-light-secondary-text'
                                }`}
                        >
                            {review.response.message}
                        </Text>
                    </View>
                )}
            </View>

            {/* Edit Modal */}
            <Modal
                visible={isEditModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setIsEditModalVisible(false)}
            >
                <View className="flex-1 justify-end">
                    <View
                        className={`p-6 rounded-t-3xl ${isDark ? 'bg-dark-background' : 'bg-light-background'
                            }`}
                        style={{ maxHeight: '80%' }}
                    >
                        <View className="flex-row justify-between items-center mb-6">
                            <Text
                                className={`text-xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'
                                    }`}
                            >
                                Edit Review
                            </Text>
                            <TouchableOpacity onPress={() => setIsEditModalVisible(false)}>
                                <X
                                    size={24}
                                    color={isDark ? Colors.dark.text : Colors.light.text}
                                />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            {/* Rating */}
                            <Text
                                className={`font-semibold mb-3 ${isDark ? 'text-dark-text' : 'text-light-text'
                                    }`}
                            >
                                Rating
                            </Text>
                            <View className="flex-row mb-6">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <TouchableOpacity
                                        key={star}
                                        onPress={() => setEditForm({ ...editForm, rating: star })}
                                        className="mr-2"
                                    >
                                        <Star
                                            size={32}
                                            color={Colors.common.warning}
                                            fill={star <= editForm.rating ? Colors.common.warning : 'none'}
                                        />
                                    </TouchableOpacity>
                                ))}
                            </View>

                            {/* Title */}
                            <Text
                                className={`font-semibold mb-3 ${isDark ? 'text-dark-text' : 'text-light-text'
                                    }`}
                            >
                                Title
                            </Text>
                            <TextInput
                                value={editForm.title}
                                onChangeText={(text) => setEditForm({ ...editForm, title: text })}
                                placeholder="Review title"
                                placeholderTextColor={
                                    isDark ? Colors.dark.secondaryText : Colors.light.secondaryText
                                }
                                className={`p-4 rounded-xl mb-4 border ${isDark
                                    ? 'bg-dark-inputBackground border-dark-border text-dark-text'
                                    : 'bg-light-inputBackground border-light-border text-light-text'
                                    }`}
                                maxLength={100}
                            />

                            {/* Comment */}
                            <Text
                                className={`font-semibold mb-3 ${isDark ? 'text-dark-text' : 'text-light-text'
                                    }`}
                            >
                                Comment
                            </Text>
                            <TextInput
                                value={editForm.comment}
                                onChangeText={(text) => setEditForm({ ...editForm, comment: text })}
                                placeholder="Write your review"
                                placeholderTextColor={
                                    isDark ? Colors.dark.secondaryText : Colors.light.secondaryText
                                }
                                className={`p-4 rounded-xl mb-6 border ${isDark
                                    ? 'bg-dark-inputBackground border-dark-border text-dark-text'
                                    : 'bg-light-inputBackground border-light-border text-light-text'
                                    }`}
                                multiline
                                numberOfLines={4}
                                textAlignVertical="top"
                                maxLength={1000}
                            />

                            <Button
                                title="Update Review"
                                onPress={handleEdit}
                                disabled={isSubmitting}
                                className="mb-4"
                            />
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </>
    );
};

export default ReviewCard;
