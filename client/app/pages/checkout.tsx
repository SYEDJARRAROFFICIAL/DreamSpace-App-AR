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
import {
  ChevronLeft,
  CreditCard,
  MapPin,
  Truck,
  Shield,
  X,
  CheckCircle,
  AlertCircle,
} from "lucide-react-native";
import Animated, { FadeInRight, SlideInDown } from "react-native-reanimated";
import { useTheme } from "../../context/ThemeContext";
import { useCart } from "../../context/CartContext";
import Colors from "../../constants/Colors";
import Button from "../../components/ui/Button";

interface FormData {
  fullName: string;
  email: string;
  phone: string;
  address: string; // Street Address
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
  const { totalPrice, clearCart } = useCart();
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
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [focused, setFocused] = useState<Record<string, boolean>>({});

  // Revalidate whenever formData changes.
  useEffect(() => {
    if (step === 1) validateStep1(true);
    if (step === 2) validateStep2(true);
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
        else if (/^\d{1,10}$/.test(value))
          error = "Invalid phone number (Atleast 11 digits required)";
        break;
      case "address":
        if (!value) error = "Street address is required";
        break;
      case "city":
        if (!value) error = "City is required";
        break;
      case "zipCode":
        if (!value) error = "ZIP code is required";
        else if (/^\d{0,4}$/.test(value))
          error = "Invalid ZIP code (Atleast 5 digits required)";
        break;
      case "cardNumber":
        if (!value) {
          error = "Card number is required";
        } else if (!/^\d{16}$/.test(value.replace(/\s/g, ""))) {
          error = "Invalid card number";
        }
        break;
      case "cardExpiry":
        if (!value) {
          error = "Expiry date is required";
        } else if (!/^\d{2}\/\d{2}$/.test(value)) {
          error = "Invalid expiry date (MM/YY)";
        }
        break;
      case "cardCVV":
        if (!value) {
          error = "CVV is required";
        } else if (!/^\d{3,4}$/.test(value)) {
          error = "Invalid CVV";
        }
        break;
    }
    return error;
  };

  // Update state and errors for step 1 fields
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

  // Update state and errors for step 2 fields
  const validateStep2 = (realtime = false) => {
    const newErrors: FormErrors = {};
    const fields: (keyof FormData)[] = ["cardNumber", "cardExpiry", "cardCVV"];
    fields.forEach((field) => {
      const error = validateField(field, formData[field]);
      if (error && (realtime || touched[field])) newErrors[field] = error;
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Pure helper functions to check validity (without side effects)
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

  const isStep2Valid = () => {
    const fields: (keyof FormData)[] = ["cardNumber", "cardExpiry", "cardCVV"];
    return fields.every(
      (field) => validateField(field, formData[field]) === ""
    );
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) setStep(2);
  };

  const handleBack = () => {
    step === 2 ? setStep(1) : router.back();
  };

  const formatCardNumber = (text: string) => {
    const cleaned = text.replace(/\s/g, "");
    const chunks = cleaned.match(/.{1,4}/g);
    return chunks ? chunks.join(" ") : cleaned;
  };

  // const handlePlaceOrder = async () => {
  //   if (validateStep2()) {
  //     setLoading(true);
  //     setTimeout(() => {
  //       clearCart();
  //       router.push("/(tabs)/cart");
  //       setLoading(false);
  //     }, 2000);
  //   }
  // };

  const handlePlaceOrder = async () => {
    if (validateStep2()) {
      setLoading(true);
      await clearCart();
      setTimeout(() => {
        router.push("/(tabs)/cart");
        setLoading(false);
      }, 2000);
    }
  };

  const handleFocus = (name: keyof FormData) => {
    setFocused((prev) => ({ ...prev, [name]: true }));
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handleBlur = (name: keyof FormData) => {
    setFocused((prev) => ({ ...prev, [name]: false }));
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  // const handleFieldChange = (name: keyof FormData, text: string) => {
  //   setTouched((prev) => ({ ...prev, [name]: true }));
  //   setFormData((prev) => ({ ...prev, [name]: text }));
  //   setErrors((prev) => ({ ...prev, [name]: validateField(name, text) }));
  // };

  const handleFieldChange = (name: keyof FormData, text: string) => {
    let value = text;
  
    // Auto-insert slash for cardExpiry
    if (name === "cardExpiry") {
      // Remove all non-digits and slashes
      value = value.replace(/[^\d]/g, "");
      if (value.length > 2) {
        value = value.slice(0, 2) + "/" + value.slice(2, 4);
      } else if (value.length > 0 && value.length <= 2) {
        value = value;
        if (value.length === 2 && !text.includes("/")) {
          value += "/";
        }
      }
    }
  
    setTouched((prev) => ({ ...prev, [name]: true }));
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const getBorderColor = (name: keyof FormData) => {
    // When the field is focused, show red if not valid, else green.
    if (focused[name]) {
      return validateField(name, formData[name]) === ""
        ? Colors.common.success
        : Colors.common.error;
    }
    // When not focused: if empty, default grey; if filled, then show red if error, else green.
    if (formData[name] === "") return "#808080"; // Default grey
    return validateField(name, formData[name]) === ""
      ? Colors.common.success
      : Colors.common.error;
  };

  // Render an input field with an inline clear button.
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
        className={`text-sm font-medium mb-2 ${
          isDark ? "text-dark-text" : "text-light-text"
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
          borderWidth: 2,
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
        {value !== "" && (
          <View className="flex-row items-center space-x-2 ml-2">
            {errors[name] ? (
              <AlertCircle size={18} color={Colors.common.error} />
            ) : (
              <CheckCircle size={18} color={Colors.common.success} />
            )}
            <TouchableOpacity onPress={() => handleFieldChange(name, "")}>
              <X
                size={18}
                color={isDark ? Colors.dark.text : Colors.light.text}
              />
            </TouchableOpacity>
          </View>
        )}
      </View>
      {touched[name] && errors[name] && (
        <Text
          className="text-xs mt-1.5 ml-1"
          style={{ color: Colors.common.error }}
        >
          {errors[name]}
        </Text>
      )}
    </View>
  );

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
              Checkout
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
                      stepNum > step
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
                      step > index
                        ? "bg-primary"
                        : isDark
                        ? "bg-dark-card"
                        : "bg-light-card"
                    } ${
                      step === index + 1
                        ? "border-primary"
                        : "border-transparent"
                    }`}
                  >
                    {index === 0 ? (
                      <MapPin
                        size={20}
                        color={
                          step > index ? Colors.common.white : Colors.primary
                        }
                      />
                    ) : (
                      <CreditCard
                        size={20}
                        color={
                          step > index ? Colors.common.white : Colors.primary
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
          {step === 1 ? (
            <Animated.View entering={FadeInRight.duration(300)}>
              <Text
                className={`text-2xl font-bold mb-6 ${
                  isDark ? "text-dark-text" : "text-light-text"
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
                13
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
                    10
                  )}
                </View>
              </View>
            </Animated.View>
          ) : (
            <Animated.View entering={FadeInRight.duration(300)}>
              <Text
                className={`text-xl font-bold mb-6 ${
                  isDark ? "text-dark-text" : "text-light-text"
                }`}
              >
                Payment Information
              </Text>
              {renderInput(
                "Card Number",
                "cardNumber",
                formatCardNumber(formData.cardNumber),
                "numeric",
                19
              )}
              <View className="flex-row gap-4">
                <View className="flex-1">
                  {renderInput(
                    "Expiration (MM/YY)",
                    "cardExpiry",
                    formData.cardExpiry,
                    "numeric",
                    5
                  )}
                </View>
                <View className="flex-1">
                  {renderInput(
                    "CVV",
                    "cardCVV",
                    formData.cardCVV,
                    "numeric",
                    4
                  )}
                </View>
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
          )}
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
            title={step === 1 ? "Continue to Payment" : "Confirm Order"}
            onPress={step === 1 ? handleNext : handlePlaceOrder}
            loading={loading}
            disabled={step === 1 ? !isStep1Valid() : !isStep2Valid()}
            className="h-14 rounded-xl"
            textClassName="text-base font-medium"
          />
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
