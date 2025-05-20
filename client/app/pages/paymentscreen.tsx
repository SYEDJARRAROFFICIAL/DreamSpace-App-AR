import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Platform,
  KeyboardAvoidingView,
  Alert,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ChevronLeft, CreditCard, Truck, Shield, MapPin } from "lucide-react-native";
import Animated, { FadeInRight, SlideInDown } from "react-native-reanimated";
import { useTheme } from "../../context/ThemeContext";
import { useCart } from "../../context/CartContext";
import Colors from "../../constants/Colors";
import Button from "../../components/ui/Button";
import { useStripe } from "@stripe/stripe-react-native";
import axios from "axios";

interface ShippingData {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  zipCode: string;
}

export default function PaymentScreen() {
  const { isDark } = useTheme();
  const { totalPrice, clearCart } = useCart();
  const { shippingData } = useLocalSearchParams();
  const [loading, setLoading] = useState(false);
  const [paymentSheetLoaded, setPaymentSheetLoaded] = useState(false);
  const { presentPaymentSheet, initPaymentSheet } = useStripe();

  // Parse shipping data from route params
  const parsedShippingData: ShippingData = shippingData 
    ? JSON.parse(shippingData as string)
    : {
        fullName: "",
        email: "",
        phone: "",
        address: "",
        city: "",
        zipCode: "",
      };

  // Prepare PaymentSheet when component mounts
  useEffect(() => {
    preparePaymentSheet();
  }, []);

  const preparePaymentSheet = async () => {
    try {
      setPaymentSheetLoaded(false);
      const res = await axios.post("http://192.168.10.5:3000/api/v1/payment/create-intent", {
        amount: Math.round(totalPrice * 100),
          currency: "usd",
          shippingData: parsedShippingData,
      });
      const { clientSecret } = res.data;

      const { error } = await initPaymentSheet({
        paymentIntentClientSecret: clientSecret,
        merchantDisplayName: "DreamSpace",
      });

      if (!error) setPaymentSheetLoaded(true);
      else Alert.alert("Error", error.message);
    } catch (err: any) {
      Alert.alert("Error", err.message || "PaymentSheet error");
    }
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      const { error } = await presentPaymentSheet();
      if (error) {
        Alert.alert("Payment failed", error.message);
      } else {
        await clearCart();
        router.push("/(tabs)/cart");
        Alert.alert("Success", "Payment complete!");
      }
    } catch (err: any) {
      Alert.alert("Error", err.message || "Payment error");
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
    >
      <ScrollView
        className={`flex-1 ${
          isDark ? "bg-dark-background" : "bg-light-background"
        }`}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View
          entering={SlideInDown.duration(300)}
          className={`px-4 pb-4 ${
            isDark ? "bg-dark-background" : "bg-light-background"
          }`}
        >
          <View className="flex-row items-center pt-4">
            <TouchableOpacity
              className={`w-10 h-10 rounded-full items-center justify-center mr-3 ${
                isDark ? "bg-dark-card" : "bg-light-card"
              }`}
              onPress={handleBack}
            >
              <ChevronLeft
                size={24}
                color={isDark ? Colors.dark.text : Colors.light.text}
              />
            </TouchableOpacity>
            <Text
              className={`text-2xl font-bold ${
                isDark ? "text-dark-text" : "text-light-text"
              }`}
            >
              Payment
            </Text>
          </View>

          {/* Progress Steps */}
          <View className="mt-6 px-8">
            <View className="flex-row justify-between px-4 items-center mb-4">
              {[1, 2].map((stepNum) => (
                <View
                  key={stepNum}
                  className="flex-1 h-1"
                  style={{
                    marginRight: stepNum === 1 ? 8 : 0,
                    backgroundColor:
                      stepNum > 2
                        ? isDark
                          ? Colors.dark.border
                          : Colors.light.border
                        : Colors.primary,
                  }}
                />
              ))}
            </View>
            <View className="flex-row justify-between -mt-7">
              {["Shipping", "Payment"].map((label, index) => (
                <View key={label} className="items-center">
                  <Animated.View
                    entering={FadeInRight.duration(300)}
                    className={`w-12 h-12 rounded-full items-center justify-center shadow-sm border-2 top-[-10px]  ${
                      index < 2
                        ? "bg-primary"
                        : isDark
                        ? "bg-dark-card"
                        : "bg-light-card"
                    } ${
                      index === 1
                        ? "border-primary"
                        : "border-transparent"
                    }`}
                  >
                    {index === 0 ? (
                      <MapPin
                        size={20}
                        color={
                          index < 2 ? Colors.common.white : Colors.primary
                        }
                      />
                    ) : (
                      <CreditCard
                        size={20}
                        color={
                          index < 2 ? Colors.common.white : Colors.primary
                        }
                      />
                    )}
                  </Animated.View>
                  <Text
                    className={`mt-2 text-sm font-medium ${
                      isDark ? "text-dark-text" : "text-light-text"
                    }`}
                  >
                    {label}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </Animated.View>

        {/* Form Content */}
        <View className="flex-1 p-4">
          <Animated.View entering={FadeInRight.duration(300)}>
            <Text
              className={`text-xl font-bold mb-6 ${
                isDark ? "text-dark-text" : "text-light-text"
              }`}
            >
              Payment Information
            </Text>
            <View className="mb-5">
              <Text
                className={`text-sm font-medium mb-2 ${
                  isDark ? "text-dark-text" : "text-light-text"
                }`}
              >
                Pay securely with Stripe
              </Text>
              <Text
                className={`text-xs ${
                  isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
                }`}
              >
                Tap "Confirm Order" to open the secure payment form.
              </Text>
            </View>
            <View className="mt-8 space-y-4">
              <View
                className={`p-4 rounded-xl ${
                  isDark ? "bg-dark-card" : "bg-light-card"
                }`}
              >
                <View className="flex-row items-center space-x-3">
                  <Shield size={24} color={Colors.primary} />
                  <Text
                    className={`font-medium ${
                      isDark ? "text-dark-text" : "text-light-text"
                    }`}
                  >
                    Secure SSL Encryption
                  </Text>
                </View>
              </View>
              <View
                className={`p-4 rounded-xl ${
                  isDark ? "bg-dark-card" : "bg-light-card"
                }`}
              >
                <View className="flex-row items-center space-x-3">
                  <Truck size={24} color={Colors.primary} />
                  <Text
                    className={`font-medium ${
                      isDark ? "text-dark-text" : "text-light-text"
                    }`}
                  >
                    Free Standard Shipping (3-5 Days)
                  </Text>
                </View>
              </View>
            </View>
          </Animated.View>
        </View>

        {/* Sticky Footer */}
        <Animated.View
          entering={SlideInDown.duration(500)}
          className={`p-4 border-t ${
            isDark
              ? "bg-dark-card border-dark-border"
              : "bg-light-card border-light-border"
          }`}
        >
          <View className="flex-row justify-between items-center mb-4">
            <Text
              className={`text-base ${
                isDark
                  ? "text-dark-secondary-text"
                  : "text-light-secondary-text"
              }`}
            >
              Total Amount
            </Text>
            <Text
              className={`text-2xl font-bold ${
                isDark ? "text-dark-text" : "text-light-text"
              }`}
            >
              ${totalPrice.toFixed(2)}
            </Text>
          </View>
          <Button
            title="Confirm Order"
            onPress={handlePlaceOrder}
            loading={loading}
            disabled={!paymentSheetLoaded}
            className="h-14 rounded-xl"
            textClassName="text-base font-medium"
          />
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}