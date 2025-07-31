import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    TextInput,
    Modal,
    Alert,
    ScrollView,
} from 'react-native';
import { Star, X } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import Colors from '../../constants/Colors';
import Button from '../ui/Button';
import ReviewService, { CreateReviewData } from '../../api/reviews';

interface ReviewFormProps {
    visible: boolean;
    onClose: () => void;
    productId: string;
    orderId: string;
    onReviewSubmitted: () => void;
}

const ReviewForm: React.FC<ReviewFormProps> = ({
    visible,
    onClose,
    productId,
    orderId,
    onReviewSubmitted,
}) => {
    const { isDark } = useTheme();
    const [form, setForm] = useState({
        rating: 0,
        title: '',
        comment: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async () => {
        if (form.rating === 0) {
            Alert.alert('Error', 'Please select a rating');
            return;
        }

        if (!form.title.trim()) {
            Alert.alert('Error', 'Please enter a review title');
            return;
        }

        if (!form.comment.trim()) {
            Alert.alert('Error', 'Please write your review');
            return;
        }

        setIsSubmitting(true);
        try {
            const reviewData: CreateReviewData = {
                rating: form.rating,
                title: form.title.trim(),
                comment: form.comment.trim(),
                orderId,
            };

            await ReviewService.createReview(productId, reviewData);

            // Reset form
            setForm({ rating: 0, title: '', comment: '' });
            onClose();
            onReviewSubmitted();
            Alert.alert('Success', 'Review submitted successfully!');
        } catch (error: any) {
            Alert.alert('Error', error.response?.data?.message || 'Failed to submit review');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleClose = () => {
        setForm({ rating: 0, title: '', comment: '' });
        onClose();
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={handleClose}
        >
            <View className="flex-1 justify-end">
                <View
                    className={`p-6 rounded-t-3xl ${isDark ? 'bg-dark-background' : 'bg-light-background'
                        }`}
                    style={{ maxHeight: '85%' }}
                >
                    <View className="flex-row justify-between items-center mb-6">
                        <Text
                            className={`text-xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'
                                }`}
                        >
                            Write a Review
                        </Text>
                        <TouchableOpacity onPress={handleClose}>
                            <X
                                size={24}
                                color={isDark ? Colors.dark.text : Colors.light.text}
                            />
                        </TouchableOpacity>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false}>
                        {/* Rating Section */}
                        <View className="mb-6">
                            <Text
                                className={`font-semibold mb-3 text-base ${isDark ? 'text-dark-text' : 'text-light-text'
                                    }`}
                            >
                                Overall Rating
                            </Text>
                            <View className="flex-row items-center">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <TouchableOpacity
                                        key={star}
                                        onPress={() => setForm({ ...form, rating: star })}
                                        className="mr-2 p-1"
                                        activeOpacity={0.7}
                                    >
                                        <Star
                                            size={36}
                                            color={Colors.common.warning}
                                            fill={star <= form.rating ? Colors.common.warning : 'none'}
                                        />
                                    </TouchableOpacity>
                                ))}
                                {form.rating > 0 && (
                                    <Text
                                        className={`ml-3 font-semibold ${isDark ? 'text-dark-text' : 'text-light-text'
                                            }`}
                                    >
                                        {form.rating}/5
                                    </Text>
                                )}
                            </View>
                            {form.rating > 0 && (
                                <Text
                                    className={`mt-2 text-sm ${isDark ? 'text-dark-secondary-text' : 'text-light-secondary-text'
                                        }`}
                                >
                                    {form.rating === 1 && 'Poor'}
                                    {form.rating === 2 && 'Fair'}
                                    {form.rating === 3 && 'Good'}
                                    {form.rating === 4 && 'Very Good'}
                                    {form.rating === 5 && 'Excellent'}
                                </Text>
                            )}
                        </View>

                        {/* Title Section */}
                        <View className="mb-6">
                            <Text
                                className={`font-semibold mb-3 text-base ${isDark ? 'text-dark-text' : 'text-light-text'
                                    }`}
                            >
                                Review Title
                            </Text>
                            <TextInput
                                value={form.title}
                                onChangeText={(text) => setForm({ ...form, title: text })}
                                placeholder="Summarize your experience"
                                placeholderTextColor={
                                    isDark ? Colors.dark.secondaryText : Colors.light.secondaryText
                                }
                                className={`p-4 rounded-xl border text-base ${isDark
                                        ? 'bg-dark-inputBackground border-dark-border text-dark-text'
                                        : 'bg-light-inputBackground border-light-border text-light-text'
                                    }`}
                                maxLength={100}
                            />
                            <Text
                                className={`text-xs mt-1 text-right ${isDark ? 'text-dark-secondary-text' : 'text-light-secondary-text'
                                    }`}
                            >
                                {form.title.length}/100
                            </Text>
                        </View>

                        {/* Comment Section */}
                        <View className="mb-6">
                            <Text
                                className={`font-semibold mb-3 text-base ${isDark ? 'text-dark-text' : 'text-light-text'
                                    }`}
                            >
                                Detailed Review
                            </Text>
                            <TextInput
                                value={form.comment}
                                onChangeText={(text) => setForm({ ...form, comment: text })}
                                placeholder="Tell others about your experience with this product..."
                                placeholderTextColor={
                                    isDark ? Colors.dark.secondaryText : Colors.light.secondaryText
                                }
                                className={`p-4 rounded-xl border text-base ${isDark
                                        ? 'bg-dark-inputBackground border-dark-border text-dark-text'
                                        : 'bg-light-inputBackground border-light-border text-light-text'
                                    }`}
                                multiline
                                numberOfLines={6}
                                textAlignVertical="top"
                                maxLength={1000}
                            />
                            <Text
                                className={`text-xs mt-1 text-right ${isDark ? 'text-dark-secondary-text' : 'text-light-secondary-text'
                                    }`}
                            >
                                {form.comment.length}/1000
                            </Text>
                        </View>

                        {/* Tips */}
                        <View
                            className={`p-4 rounded-xl mb-6 ${isDark ? 'bg-dark-card' : 'bg-blue-50'
                                }`}
                        >
                            <Text
                                className={`font-semibold mb-2 ${isDark ? 'text-dark-text' : 'text-blue-900'
                                    }`}
                            >
                                Writing Tips:
                            </Text>
                            <Text
                                className={`text-sm leading-5 ${isDark ? 'text-dark-secondary-text' : 'text-blue-700'
                                    }`}
                            >
                                • Mention specific features you liked or disliked{'\n'}
                                • Talk about quality, comfort, and durability{'\n'}
                                • Share how the product compares to your expectations{'\n'}
                                • Include details about delivery and packaging
                            </Text>
                        </View>

                        {/* Submit Button */}
                        <Button
                            title={isSubmitting ? 'Submitting...' : 'Submit Review'}
                            onPress={handleSubmit}
                            disabled={isSubmitting || form.rating === 0}
                            className="mb-4"
                        />
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
};

export default ReviewForm;
