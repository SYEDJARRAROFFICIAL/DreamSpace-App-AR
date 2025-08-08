import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import Colors from '../../constants/Colors';
import { router } from 'expo-router';
import { ChevronLeft, CreditCard, Truck } from 'lucide-react-native';

const TestCODPage = () => {
    const { isDark } = useTheme();
    const [selectedPayment, setSelectedPayment] = useState<'Card' | 'COD'>('Card');
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        fullName: 'John Doe',
        email: 'john@example.com',
        phone: '+92 300 1234567',
        address: '123 Main Street, Block A',
        city: 'Karachi',
        zipCode: '75500'
    });

    // Sample cart items for testing
    const sampleCartItems = [
        {
            productId: '60f0f4e5a1b2c3d4e5f6g7h8', // Replace with actual product ID
            quantity: 2
        },
        {
            productId: '60f0f4e5a1b2c3d4e5f6g7h9', // Replace with actual product ID
            quantity: 1
        }
    ];

    const handlePlaceOrder = async () => {
        if (!formData.fullName || !formData.email || !formData.phone || !formData.address) {
            Alert.alert('Error', 'Please fill in all required fields');
            return;
        }

        setLoading(true);

        try {
            const apiUrl = 'http://localhost:5000'; // Update with your server URL
            const endpoint = selectedPayment === 'COD'
                ? '/api/v1/payment/create-cod-order'
                : '/api/v1/payment/create-intent';

            const requestBody = {
                userId: 'test-user-id', // Replace with actual user ID
                shippingData: formData,
                items: sampleCartItems,
                ...(selectedPayment === 'Card' && { currency: 'pkr' })
            };

            const response = await fetch(`${apiUrl}${endpoint}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody),
            });

            const result = await response.json();

            if (response.ok) {
                if (selectedPayment === 'COD') {
                    Alert.alert(
                        'Order Placed Successfully!',
                        `Your COD order has been confirmed.\nOrder ID: ${result.orderId}\nTotal: Rs. ${result.orderDetails.total}`,
                        [
                            {
                                text: 'OK',
                                onPress: () => router.back()
                            }
                        ]
                    );
                } else {
                    Alert.alert(
                        'Payment Intent Created',
                        `Payment Intent ID: ${result.paymentIntentId}\nOrder ID: ${result.orderId}`,
                        [
                            {
                                text: 'OK',
                                onPress: () => router.back()
                            }
                        ]
                    );
                }
            } else {
                Alert.alert('Error', result.error || 'Failed to process order');
            }
        } catch (error) {
            console.error('Order error:', error);
            Alert.alert('Error', 'Failed to place order. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView
            className={`flex-1 ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}
            contentContainerStyle={{ padding: 16 }}
        >
            {/* Header */}
            <View className="flex-row items-center mb-6">
                <TouchableOpacity
                    onPress={() => router.back()}
                    className={`w-10 h-10 rounded-full items-center justify-center mr-3 ${isDark ? 'bg-dark-card' : 'bg-light-card'
                        }`}
                >
                    <ChevronLeft
                        size={24}
                        color={isDark ? Colors.dark.text : Colors.light.text}
                    />
                </TouchableOpacity>
                <Text
                    className={`text-2xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'
                        }`}
                >
                    Test COD & Card Payment
                </Text>
            </View>

            {/* Payment Method Selection */}
            <View className={`rounded-xl p-4 mb-6 ${isDark ? 'bg-dark-card' : 'bg-light-card'}`}>
                <Text className={`text-lg font-semibold mb-4 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                    Payment Method
                </Text>

                <View className="flex-row space-x-4">
                    <TouchableOpacity
                        onPress={() => setSelectedPayment('Card')}
                        className={`flex-1 flex-row items-center p-4 rounded-lg border-2 ${selectedPayment === 'Card'
                                ? 'border-primary bg-primary/10'
                                : isDark ? 'border-dark-border bg-dark-background' : 'border-light-border bg-light-background'
                            }`}
                    >
                        <CreditCard
                            size={20}
                            color={selectedPayment === 'Card' ? Colors.primary : (isDark ? Colors.dark.text : Colors.light.text)}
                        />
                        <Text
                            className={`ml-2 font-medium ${selectedPayment === 'Card'
                                    ? 'text-primary'
                                    : isDark ? 'text-dark-text' : 'text-light-text'
                                }`}
                        >
                            Card Payment
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => setSelectedPayment('COD')}
                        className={`flex-1 flex-row items-center p-4 rounded-lg border-2 ${selectedPayment === 'COD'
                                ? 'border-primary bg-primary/10'
                                : isDark ? 'border-dark-border bg-dark-background' : 'border-light-border bg-light-background'
                            }`}
                    >
                        <Truck
                            size={20}
                            color={selectedPayment === 'COD' ? Colors.primary : (isDark ? Colors.dark.text : Colors.light.text)}
                        />
                        <Text
                            className={`ml-2 font-medium ${selectedPayment === 'COD'
                                    ? 'text-primary'
                                    : isDark ? 'text-dark-text' : 'text-light-text'
                                }`}
                        >
                            Cash on Delivery
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Shipping Information */}
            <View className={`rounded-xl p-4 mb-6 ${isDark ? 'bg-dark-card' : 'bg-light-card'}`}>
                <Text className={`text-lg font-semibold mb-4 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                    Shipping Information
                </Text>

                <View className="space-y-4">
                    <View>
                        <Text className={`text-sm font-medium mb-2 ${isDark ? 'text-dark-secondary-text' : 'text-light-secondary-text'}`}>
                            Full Name *
                        </Text>
                        <TextInput
                            value={formData.fullName}
                            onChangeText={(text) => setFormData(prev => ({ ...prev, fullName: text }))}
                            className={`p-3 rounded-lg border ${isDark
                                    ? 'bg-dark-background border-dark-border text-dark-text'
                                    : 'bg-light-background border-light-border text-light-text'
                                }`}
                            placeholder="Enter your full name"
                            placeholderTextColor={isDark ? Colors.dark.secondaryText : Colors.light.secondaryText}
                        />
                    </View>

                    <View>
                        <Text className={`text-sm font-medium mb-2 ${isDark ? 'text-dark-secondary-text' : 'text-light-secondary-text'}`}>
                            Email *
                        </Text>
                        <TextInput
                            value={formData.email}
                            onChangeText={(text) => setFormData(prev => ({ ...prev, email: text }))}
                            className={`p-3 rounded-lg border ${isDark
                                    ? 'bg-dark-background border-dark-border text-dark-text'
                                    : 'bg-light-background border-light-border text-light-text'
                                }`}
                            placeholder="Enter your email"
                            placeholderTextColor={isDark ? Colors.dark.secondaryText : Colors.light.secondaryText}
                            keyboardType="email-address"
                        />
                    </View>

                    <View>
                        <Text className={`text-sm font-medium mb-2 ${isDark ? 'text-dark-secondary-text' : 'text-light-secondary-text'}`}>
                            Phone *
                        </Text>
                        <TextInput
                            value={formData.phone}
                            onChangeText={(text) => setFormData(prev => ({ ...prev, phone: text }))}
                            className={`p-3 rounded-lg border ${isDark
                                    ? 'bg-dark-background border-dark-border text-dark-text'
                                    : 'bg-light-background border-light-border text-light-text'
                                }`}
                            placeholder="Enter your phone number"
                            placeholderTextColor={isDark ? Colors.dark.secondaryText : Colors.light.secondaryText}
                            keyboardType="phone-pad"
                        />
                    </View>

                    <View>
                        <Text className={`text-sm font-medium mb-2 ${isDark ? 'text-dark-secondary-text' : 'text-light-secondary-text'}`}>
                            Address *
                        </Text>
                        <TextInput
                            value={formData.address}
                            onChangeText={(text) => setFormData(prev => ({ ...prev, address: text }))}
                            className={`p-3 rounded-lg border ${isDark
                                    ? 'bg-dark-background border-dark-border text-dark-text'
                                    : 'bg-light-background border-light-border text-light-text'
                                }`}
                            placeholder="Enter your address"
                            placeholderTextColor={isDark ? Colors.dark.secondaryText : Colors.light.secondaryText}
                            multiline
                            numberOfLines={2}
                        />
                    </View>

                    <View className="flex-row space-x-4">
                        <View className="flex-1">
                            <Text className={`text-sm font-medium mb-2 ${isDark ? 'text-dark-secondary-text' : 'text-light-secondary-text'}`}>
                                City *
                            </Text>
                            <TextInput
                                value={formData.city}
                                onChangeText={(text) => setFormData(prev => ({ ...prev, city: text }))}
                                className={`p-3 rounded-lg border ${isDark
                                        ? 'bg-dark-background border-dark-border text-dark-text'
                                        : 'bg-light-background border-light-border text-light-text'
                                    }`}
                                placeholder="City"
                                placeholderTextColor={isDark ? Colors.dark.secondaryText : Colors.light.secondaryText}
                            />
                        </View>

                        <View className="flex-1">
                            <Text className={`text-sm font-medium mb-2 ${isDark ? 'text-dark-secondary-text' : 'text-light-secondary-text'}`}>
                                ZIP Code *
                            </Text>
                            <TextInput
                                value={formData.zipCode}
                                onChangeText={(text) => setFormData(prev => ({ ...prev, zipCode: text }))}
                                className={`p-3 rounded-lg border ${isDark
                                        ? 'bg-dark-background border-dark-border text-dark-text'
                                        : 'bg-light-background border-light-border text-light-text'
                                    }`}
                                placeholder="ZIP"
                                placeholderTextColor={isDark ? Colors.dark.secondaryText : Colors.light.secondaryText}
                                keyboardType="numeric"
                            />
                        </View>
                    </View>
                </View>
            </View>

            {/* Payment Info */}
            <View className={`rounded-xl p-4 mb-6 ${isDark ? 'bg-dark-card' : 'bg-light-card'}`}>
                <Text className={`text-lg font-semibold mb-2 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                    Payment Information
                </Text>
                <Text className={`text-sm ${isDark ? 'text-dark-secondary-text' : 'text-light-secondary-text'}`}>
                    {selectedPayment === 'COD'
                        ? 'Payment will be collected when your order is delivered. No advance payment required.'
                        : 'Your payment will be processed securely using Stripe payment gateway.'
                    }
                </Text>
            </View>

            {/* Place Order Button */}
            <TouchableOpacity
                onPress={handlePlaceOrder}
                disabled={loading}
                className={`p-4 rounded-xl ${loading ? 'opacity-50' : ''}`}
                style={{ backgroundColor: Colors.primary }}
            >
                <Text className="text-white text-center font-semibold text-lg">
                    {loading
                        ? 'Processing...'
                        : selectedPayment === 'COD'
                            ? 'Place COD Order'
                            : 'Create Payment Intent'
                    }
                </Text>
            </TouchableOpacity>
        </ScrollView>
    );
};

export default TestCODPage;
