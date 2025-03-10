import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import { router } from "expo-router";
import {
  ChevronLeft,
  CreditCard,
  MapPin,
  Truck,
  Shield,
  CircleCheck as CheckCircle,
} from "lucide-react-native";
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInRight,
} from "react-native-reanimated";
import { useTheme } from "../../context/ThemeContext";
import { useCart } from "../../context/CartContext";
import Colors from "../../constants/Colors";
import Button from "../../components/ui/Button";

interface FormData {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  zipCode: string;
  cardNumber: string;
  cardExpiry: string;
  cardCVV: string;
}

interface FormErrors {
  [key: string]: string;
}

export default function CheckoutScreen() {
  const { isDark } = useTheme();
  const { items, totalPrice, clearCart } = useCart();
  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    zipCode: "",
    cardNumber: "",
    cardExpiry: "",
    cardCVV: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Use dynamic padding for web vs. native
  const ptClass = Platform.OS === "web" ? "pt-6" : "pt-12";

  const validateStep1 = () => {
    const newErrors: FormErrors = {};
    if (!formData.fullName) newErrors.fullName = "Full name is required";
    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Invalid email format";
    }
    if (!formData.phone) newErrors.phone = "Phone number is required";
    if (!formData.address) newErrors.address = "Address is required";
    if (!formData.city) newErrors.city = "City is required";
    if (!formData.zipCode) newErrors.zipCode = "ZIP code is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors: FormErrors = {};
    if (!formData.cardNumber) {
      newErrors.cardNumber = "Card number is required";
    } else if (!/^\d{16}$/.test(formData.cardNumber.replace(/\s/g, ""))) {
      newErrors.cardNumber = "Invalid card number";
    }
    if (!formData.cardExpiry) {
      newErrors.cardExpiry = "Expiry date is required";
    } else if (!/^\d{2}\/\d{2}$/.test(formData.cardExpiry)) {
      newErrors.cardExpiry = "Invalid expiry date (MM/YY)";
    }
    if (!formData.cardCVV) {
      newErrors.cardCVV = "CVV is required";
    } else if (!/^\d{3,4}$/.test(formData.cardCVV)) {
      newErrors.cardCVV = "Invalid CVV";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    }
  };

  const handleBack = () => {
    if (step === 2) {
      setStep(1);
    } else {
      router.back();
    }
  };

  const formatCardNumber = (text: string) => {
    const cleaned = text.replace(/\s/g, "");
    const chunks = cleaned.match(/.{1,4}/g);
    return chunks ? chunks.join(" ") : cleaned;
  };

  const handlePlaceOrder = async () => {
    if (validateStep2()) {
      setLoading(true);
      // Simulate API call
      setTimeout(() => {
        clearCart();
        router.push("/(tabs)/cart");
        setLoading(false);
      }, 2000);
    }
  };

  const renderInput = (
    label: string,
    value: string,
    onChangeText: (text: string) => void,
    error?: string,
    keyboardType:
      | "default"
      | "email-address"
      | "numeric"
      | "phone-pad" = "default",
    maxLength?: number
  ) => (
    <View className="mb-4">
      <Text
        className={`text-base font-semibold mb-2 ${
          isDark ? "text-dark-text" : "text-light-text"
        }`}
      >
        {label}
      </Text>
      <TextInput
        className="h-14 rounded-[12px] px-4 text-base border"
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={
          isDark ? Colors.dark.secondaryText : Colors.light.secondaryText
        }
        keyboardType={keyboardType}
        maxLength={maxLength}
        style={{
          backgroundColor: isDark
            ? Colors.dark.inputBackground
            : Colors.light.inputBackground,
          color: isDark ? Colors.dark.text : Colors.light.text,
          borderColor: error
            ? Colors.common.error
            : isDark
            ? Colors.dark.border
            : Colors.light.border,
        }}
      />
      {error && (
        <Text className="text-xs mt-1" style={{ color: Colors.common.error }}>
          {error}
        </Text>
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView
      className="flex-1 w-full mx-auto"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 10 : 0}
    >
      <ScrollView
        className={`flex-1 ${
          isDark ? "bg-dark-background" : "bg-light-background"
        }`}
        showsVerticalScrollIndicator={false}
      >
        <View
          className={`${
            isDark ? "bg-dark-background" : "bg-light-background"
          } flex-1`}
        >
          <View className={`flex-row items-center px-4 ${ptClass} pb-4`}>
            <TouchableOpacity
              className={`${
                isDark ? "bg-dark-card" : "bg-light-card"
              } w-10 h-10 rounded-full items-center justify-center mr-4`}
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
              Checkout
            </Text>
          </View>

          {/* Steps Indicator */}
          <View className="px-10 mb-6 relative">
            <View
              className={`h-[2px] rounded-[1px] mt-8 mb-4 ${
                isDark ? "bg-dark-border" : "bg-light-border"
              }`}
            >
              <Animated.View
                className="h-full rounded-[1px] bg-primary"
                style={{ width: step === 1 ? "0%" : "50%" }}
              />
            </View>
            <View className="flex-row justify-between absolute left-10 right-10 top-[10px]">
              <View className="w-10 h-10 rounded-full items-center justify-center bg-primary">
                <MapPin size={16} color={Colors.common.white} />
              </View>
              <View
                className={`w-10 h-10 rounded-full items-center justify-center ${
                  step == 2
                    ? "bg-primary"
                    : isDark
                    ? "bg-dark-border"
                    : "bg-light-border"
                }`}
              >
                <CreditCard
                  size={16}
                  color={
                    step >= 2 ? Colors.common.white : Colors.dark.secondaryText
                  }
                />
              </View>
              <View
                className={`w-10 h-10 rounded-full items-center justify-center ${
                  step == 3
                    ? "bg-primary"
                    : isDark
                    ? "bg-dark-border"
                    : "bg-light-border"
                }`}
              >
                <Truck
                  size={16}
                  color={
                    step >= 2 ? Colors.common.white : Colors.dark.secondaryText
                  }
                />
              </View>
            </View>
          </View>

          {/* Form Content */}
          <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
            {step === 1 ? (
              <Animated.View
                entering={FadeInRight.duration(300)}
                className="p-4"
              >
                <Text
                  className={`text-2xl font-bold mb-6 ${
                    isDark ? "text-dark-text" : "text-light-text"
                  }`}
                >
                  Shipping Information
                </Text>
                {renderInput(
                  "Full Name",
                  formData.fullName,
                  (text) => setFormData({ ...formData, fullName: text }),
                  errors.fullName
                )}
                {renderInput(
                  "Email",
                  formData.email,
                  (text) => setFormData({ ...formData, email: text }),
                  errors.email,
                  "email-address"
                )}
                {renderInput(
                  "Phone",
                  formData.phone,
                  (text) => setFormData({ ...formData, phone: text }),
                  errors.phone,
                  "phone-pad"
                )}
                {renderInput(
                  "Address",
                  formData.address,
                  (text) => setFormData({ ...formData, address: text }),
                  errors.address
                )}
                {renderInput(
                  "City",
                  formData.city,
                  (text) => setFormData({ ...formData, city: text }),
                  errors.city
                )}
                {renderInput(
                  "ZIP Code",
                  formData.zipCode,
                  (text) => setFormData({ ...formData, zipCode: text }),
                  errors.zipCode
                )}
              </Animated.View>
            ) : (
              <Animated.View
                entering={FadeInRight.duration(300)}
                className="p-4"
              >
                <Text
                  className={`text-xl font-bold mb-6 ${
                    isDark ? "text-dark-text" : "text-light-text"
                  }`}
                >
                  Payment Information
                </Text>
                {renderInput(
                  "Card Number",
                  formData.cardNumber,
                  (text) =>
                    setFormData({
                      ...formData,
                      cardNumber: formatCardNumber(text),
                    }),
                  errors.cardNumber,
                  "numeric",
                  19
                )}
                <View className="flex-row gap-4">
                  <View className="flex-1">
                    {renderInput(
                      "Expiry Date",
                      formData.cardExpiry,
                      (text) => {
                        let formatted = text.replace(/\D/g, "");
                        if (formatted.length >= 2) {
                          formatted = `${formatted.slice(
                            0,
                            2
                          )}/${formatted.slice(2, 4)}`;
                        }
                        setFormData({ ...formData, cardExpiry: formatted });
                      },
                      errors.cardExpiry,
                      "numeric",
                      5
                    )}
                  </View>
                  <View className="flex-1">
                    {renderInput(
                      "CVV",
                      formData.cardCVV,
                      (text) => setFormData({ ...formData, cardCVV: text }),
                      errors.cardCVV,
                      "numeric",
                      4
                    )}
                  </View>
                </View>
                <View className="flex-row gap-4 mt-6">
                  <View
                    className={`flex-1 p-4 rounded-lg items-center justify-center ${
                      isDark ? "bg-dark-card" : "bg-light-card"
                    }`}
                  >
                    <Shield size={24} color={Colors.primary} />
                    <Text
                      className={`text-sm font-semibold mt-2 text-center ${
                        isDark ? "text-dark-text" : "text-light-text"
                      }`}
                    >
                      Secure Payment
                    </Text>
                  </View>
                  <View
                    className={`flex-1 p-4 rounded-lg items-center justify-center ${
                      isDark ? "bg-dark-card" : "bg-light-card"
                    }`}
                  >
                    <Truck size={24} color={Colors.primary} />
                    <Text
                      className={`text-sm font-semibold mt-2 text-center ${
                        isDark ? "text-dark-text" : "text-light-text"
                      }`}
                    >
                      Free Shipping
                    </Text>
                  </View>
                </View>
              </Animated.View>
            )}
          </ScrollView>

          {/* Footer */}
          <View
            className={`p-4 border-t ${
              isDark ? "bg-dark-card" : "bg-light-card"
            } border-t-gray-200`}
          >
            <View className="flex-row justify-between items-center mb-4">
              <Text
                className={`text-base ${
                  isDark
                    ? "text-dark-secondary-text"
                    : "text-light-secondary-text"
                }`}
              >
                Total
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
              title={step === 1 ? "Next" : "Place Order"}
              onPress={step === 1 ? handleNext : handlePlaceOrder}
              loading={loading}
              className="h-14"
            />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
