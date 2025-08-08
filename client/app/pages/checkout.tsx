import React, { useEffect, useState } from "react";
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
import { ChevronLeft, MapPin, CreditCard, CheckCircle, AlertCircle } from "lucide-react-native";
import Animated, { FadeInRight, SlideInDown } from "react-native-reanimated";
import { useTheme } from "../../context/ThemeContext";
import { useCart } from "../../context/CartContext";
import Colors from "../../constants/Colors";
import Button from "../../components/ui/Button";
import { useAddressStore } from "@/store/addressStore";
import { useAuthStore } from "@/store/authStore";
import { getKeyboardAvoidingProps, createPlatformShadow } from "@/utils/platformStyles";

interface FormData {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  zipCode: string;
}

interface FormErrors {
  [key: string]: string;
}

export default function CheckoutScreen() {
  const { isDark } = useTheme();
  const { totalPrice } = useCart();
  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    zipCode: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [focused, setFocused] = useState<Record<string, boolean>>({});
  const { addresses, fetchAddresses } = useAddressStore();
  const { customer } = useAuthStore();

  useEffect(() => {
    fetchAddresses();
  }, []);

  useEffect(() => {
    if (customer) {
      setFormData((prev) => ({
        ...prev,
        fullName: customer.username || "",
        email: customer.email || "",
        phone: customer.phoneNumber
          ? customer.phoneNumber.replace(/^\+92/, "0")
          : "",
      }));
    }
  }, [customer]);

  useEffect(() => {
    const def = addresses.find(a => a.isDefault);
    if (def) {
      setFormData(prev => ({
        ...prev,
        fullName: def.fullName,
        address: def.street,
        city: def.city,
        zipCode: def.zipCode,
      }));
    }
  }, [addresses]);

  useEffect(() => {
    validateStep1(true);
  }, [formData]);

  const validateField = (name: keyof FormData, value: string) => {
    let error = "";
    switch (name) {
      case "fullName":
        if (!value) error = "Full name is required";
        break;
      case "email":
        if (!value) {
          error = "Email is required";
        } else if (!/\S+@\S+\.\S+/.test(value)) {
          error = "Invalid email format";
        }
        break;
      case "phone":
        if (!value) error = "Phone number is required";
        else if (!/^\d{11}$/.test(value))
          error = "Invalid phone number (11 digits required)";
        break;
      case "address":
        if (!value) error = "Street address is required";
        break;
      case "city":
        if (!value) error = "City is required";
        break;
      case "zipCode":
        if (!value) error = "ZIP code is required";
        else if (!/^\d{5}$/.test(value))
          error = "Invalid ZIP code (5 digits required)";
        break;
    }
    return error;
  };

  const validateStep1 = (realtime = false) => {
    const newErrors: FormErrors = {};
    const fields: (keyof FormData)[] = [
      "fullName",
      "email",
      "phone",
      "address",
      "city",
      "zipCode",
    ];
    fields.forEach((field) => {
      const error = validateField(field, formData[field]);
      if (error && (realtime || touched[field])) newErrors[field] = error;
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isStep1Valid = () => {
    const fields: (keyof FormData)[] = [
      "fullName",
      "email",
      "phone",
      "address",
      "city",
      "zipCode",
    ];
    return fields.every(
      (field) => validateField(field, formData[field]) === ""
    );
  };

  const handleBack = () => {
    router.back();
  };

  const handleFocus = (name: keyof FormData) => {
    setFocused((prev) => ({ ...prev, [name]: true }));
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handleBlur = (name: keyof FormData) => {
    setFocused((prev) => ({ ...prev, [name]: false }));
  };

  const handleFieldChange = (name: keyof FormData, text: string) => {
    setFormData((prev) => ({ ...prev, [name]: text }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, text) }));
  };

  const getBorderColor = (name: keyof FormData) => {
    if (focused[name]) {
      return validateField(name, formData[name]) === ""
        ? Colors.common.success
        : Colors.common.error;
    }
    return validateField(name, formData[name]) === ""
      ? isDark ? Colors.dark.border : Colors.light.border
      : Colors.common.error;
  };

  const renderInput = (
    label: string,
    name: keyof FormData,
    value: string,
    keyboardType:
      | "default"
      | "email-address"
      | "numeric"
      | "phone-pad" = "default",
    maxLength?: number
  ) => (
    <View className="mb-5">
      <Text
        className={`text-sm font-medium mb-2 ${isDark ? "text-dark-text" : "text-light-text"
          }`}
      >
        {label}
      </Text>
      <View
        className="flex-row items-center rounded-xl px-4 h-14"
        style={{
          backgroundColor: isDark
            ? Colors.dark.inputBackground
            : Colors.light.inputBackground,
          borderColor: getBorderColor(name),
          borderWidth: 1,
        }}
      >
        <TextInput
          className="flex-1 text-base"
          value={value}
          onChangeText={(text) => handleFieldChange(name, text)}
          onFocus={() => handleFocus(name)}
          onBlur={() => handleBlur(name)}
          placeholderTextColor={
            isDark ? Colors.dark.secondaryText : Colors.light.secondaryText
          }
          keyboardType={keyboardType}
          maxLength={maxLength}
          style={{
            color: isDark ? Colors.dark.text : Colors.light.text,
          }}
        />

      </View>
      {errors[name] && (
        <Text
          className="text-xs mt-1.5 ml-1"
          style={{ color: Colors.common.error }}
        >
          {errors[name]}
        </Text>
      )}
    </View>
  );

  const handleContinueToPayment = () => {
    if (validateStep1()) {
      router.push({
        pathname: "/pages/paymentscreen",
        params: {
          shippingData: JSON.stringify(formData),
        },
      });
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1"
      {...getKeyboardAvoidingProps()}
    >
      <ScrollView
        className={`flex-1 ${isDark ? "bg-dark-background" : "bg-light-background"
          }`}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View
          entering={SlideInDown.duration(300)}
          className={`px-4 pb-4 ${isDark ? "bg-dark-background" : "bg-light-background"
            }`}
        >
          <View className="flex-row items-center pt-4">
            <TouchableOpacity
              className={`w-10 h-10 rounded-full items-center justify-center mr-3 ${isDark ? "bg-dark-card" : "bg-light-card"
                }`}
              onPress={handleBack}
            >
              <ChevronLeft
                size={24}
                color={isDark ? Colors.dark.text : Colors.light.text}
              />
            </TouchableOpacity>
            <Text
              className={`text-2xl font-bold ${isDark ? "text-dark-text" : "text-light-text"
                }`}
            >
              Checkout
            </Text>
          </View>

          {/* Progress Steps */}
          <View className="mt-6 px-8">
            <View className="flex-row justify-between items-center mb-4">
              {[1, 2].map((stepNum) => (
                <View
                  key={stepNum}
                  className="flex-1 h-1.5 rounded-full"
                  style={{
                    marginRight: stepNum === 1 ? 8 : 0,
                    backgroundColor:
                      stepNum > 1
                        ? isDark
                          ? Colors.dark.border
                          : Colors.light.border
                        : Colors.primary,
                  }}
                />
              ))}
            </View>
            <View className="flex-row justify-between -mt-10 -mx-7">
              {["Shipping", "Payment"].map((label, index) => (
                <View key={label} className="items-center">
                  <Animated.View
                    entering={FadeInRight.duration(300)}
                    className={`w-12 h-12 rounded-full items-center justify-center shadow-sm border-2 ${index === 0
                      ? "bg-primary border-primary"
                      : isDark
                        ? "bg-dark-card border-dark-border"
                        : "bg-light-card border-light-border"
                      }`}
                  >
                    {index === 0 ? (
                      <MapPin
                        size={20}
                        color={
                          index === 0 ? Colors.common.white : Colors.primary
                        }
                      />
                    ) : (
                      <CreditCard
                        size={20}
                        color={
                          index === 0 ? Colors.common.white : Colors.primary
                        }
                      />
                    )}
                  </Animated.View>
                  <Text
                    className={`mt-2 text-sm font-medium ${isDark ? "text-dark-text" : "text-light-text"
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
              className={`text-2xl font-bold mb-6 ${isDark ? "text-dark-text" : "text-light-text"
                }`}
            >
              Shipping Details
            </Text>
            {renderInput("Full Name", "fullName", formData.fullName)}
            {renderInput(
              "Email Address",
              "email",
              formData.email,
              "email-address"
            )}
            {renderInput(
              "Phone Number",
              "phone",
              formData.phone,
              "phone-pad",
              11
            )}
            {renderInput("Street Address", "address", formData.address)}

            <View className="flex-row gap-4">
              <View className="flex-1">
                {renderInput("City", "city", formData.city)}
              </View>
              <View className="flex-1">
                {renderInput(
                  "ZIP Code",
                  "zipCode",
                  formData.zipCode,
                  "numeric",
                  5
                )}
              </View>
            </View>

            {/* Country Field */}
            <View className="mb-5">
              <Text
                className={`text-sm font-medium mb-2 ${isDark ? "text-dark-text" : "text-light-text"
                  }`}
              >
                Country
              </Text>
              <View
                className={`rounded-xl px-4 h-14 justify-center ${isDark
                  ? "bg-dark-inputBackground border-dark-border"
                  : "bg-light-inputBackground border-light-border"
                  } border`}
              >
                <Text
                  className={`text-base ${isDark ? "text-dark-text" : "text-light-text"}`}
                >
                  Pakistan
                </Text>
              </View>
            </View>
          </Animated.View>
        </View>

        {/* Sticky Footer */}
        <Animated.View
          entering={SlideInDown.duration(500)}
          className={`p-4 border-t ${isDark
            ? "bg-dark-card border-dark-border"
            : "bg-light-card border-light-border"
            }`}
        >
          <View className="flex-row justify-between items-center mb-4">
            <Text
              className={`text-base ${isDark
                ? "text-dark-secondary-text"
                : "text-light-secondary-text"
                }`}
            >
              Total Amount
            </Text>
            <Text
              className={`text-2xl font-bold ${isDark ? "text-dark-text" : "text-light-text"
                }`}
            >
              Rs {totalPrice.toFixed(2)}
            </Text>
          </View>
          <Button
            title="Continue to Payment"
            onPress={handleContinueToPayment}
            disabled={!isStep1Valid()}
            className={`h-14 rounded-xl ${!isStep1Valid() ? "opacity-70" : ""} ${isStep1Valid() ? "bg-primary" : isDark ? "bg-dark-border" : "bg-light-border"}`}
            textClassName="text-base font-medium"
          />
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}