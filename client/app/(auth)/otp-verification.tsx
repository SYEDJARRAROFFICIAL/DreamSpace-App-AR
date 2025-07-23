import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Pressable,
  ScrollView,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { ArrowLeft, Lock, MailCheck } from "lucide-react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  interpolateColor,
  FadeIn,
  FadeInDown,
  FadeInUp,
} from "react-native-reanimated";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import { useAuthStore } from "@/store/authStore";

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function ResetPasswordOTPScreen() {
  const { isDark } = useTheme();
  const [otp, setOtp] = useState<string[]>(new Array(6).fill(""));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const inputs = useRef<(TextInput | null)[]>([]);
  const buttonScale = useSharedValue(1);
  const { customer, verifyOTP, resendOTP } = useAuthStore();

  // Animation values
  const otpFocus = useSharedValue(new Array(6).fill(0));
  const errorShake = useSharedValue(0);

  // Declare each animated style hook at the top level (never in a loop or array initializer)
  const inputFocusStyle0 = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      otpFocus.value[0],
      [0, 1],
      [isDark ? Colors.dark.border : Colors.light.border, Colors.primary]
    ),
    transform: [{ translateX: errorShake.value * 5 }],
  }));
  const inputFocusStyle1 = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      otpFocus.value[1],
      [0, 1],
      [isDark ? Colors.dark.border : Colors.light.border, Colors.primary]
    ),
    transform: [{ translateX: errorShake.value * 5 }],
  }));
  const inputFocusStyle2 = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      otpFocus.value[2],
      [0, 1],
      [isDark ? Colors.dark.border : Colors.light.border, Colors.primary]
    ),
    transform: [{ translateX: errorShake.value * 5 }],
  }));
  const inputFocusStyle3 = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      otpFocus.value[3],
      [0, 1],
      [isDark ? Colors.dark.border : Colors.light.border, Colors.primary]
    ),
    transform: [{ translateX: errorShake.value * 5 }],
  }));
  const inputFocusStyle4 = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      otpFocus.value[4],
      [0, 1],
      [isDark ? Colors.dark.border : Colors.light.border, Colors.primary]
    ),
    transform: [{ translateX: errorShake.value * 5 }],
  }));
  const inputFocusStyle5 = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      otpFocus.value[5],
      [0, 1],
      [isDark ? Colors.dark.border : Colors.light.border, Colors.primary]
    ),
    transform: [{ translateX: errorShake.value * 5 }],
  }));

  const inputFocusStyles = [
    inputFocusStyle0,
    inputFocusStyle1,
    inputFocusStyle2,
    inputFocusStyle3,
    inputFocusStyle4,
    inputFocusStyle5,
  ];

  //   useEffect(() => {
  //     if (error) {
  //       errorShake.value = withSequence(
  //         withTiming(1, { duration: 50 }),
  //         withTiming(-1, { duration: 50 }),
  //         withTiming(1, { duration: 50 }),
  //         withTiming(0, { duration: 50 })
  //       );
  //     }
  //   }, [error]);

  const handleChange = (text: string, index: number) => {
    if (/^\d+$/.test(text) || text === "") {
      const newOtp = [...otp];
      newOtp[index] = text;
      setOtp(newOtp);
      setError("");

      // Auto-focus next input
      if (text !== "" && index < 5) {
        inputs.current[index + 1]?.focus();
      }

      // Auto-submit when all fields filled
      if (index === 5 && text !== "") {
        Keyboard.dismiss();
      }
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === "Backspace" && otp[index] === "" && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const validateOTP = () => {
    if (otp.some((digit) => digit === "")) {
      setError("Please enter complete verification code");
      return false;
    }
    return true;
  };

  const handleResendCode = async () => {

    const res = await resendOTP(customer?.email || "");
    if (!res.success) {
      setError(res.error || "Failed to resend OTP. Please try again.");
      return;
    }
    Alert.alert("Success", "OTP resent successfully! Please check your email.");
  }



  const handleSubmit = async () => {
    if (!validateOTP()) {
      buttonScale.value = withSequence(
        withTiming(1.05, { duration: 100 }),
        withTiming(0.95, { duration: 100 }),
        withTiming(1.05, { duration: 100 }),
        withTiming(0.95, { duration: 100 }),
        withTiming(1, { duration: 100 })
      );
      return;
    }

    if (!customer?.email) {
      setError("Email address is missing. Please try again.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await verifyOTP(customer.email, otp.join(""));
      if (!result.success) {
        setError("Invalid verification code. Please try again.");
        setIsSubmitting(false);
        return;
      }
      if (result.success) {
        Alert.alert("Success", "OTP verified successfully!");
        router.replace("/(auth)/login");
      }
    } catch (err) {
      setError("Invalid verification code. Please try again.");
      setIsSubmitting(false);
    } finally {
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 w-[95%] mx-auto"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 10 : 0}
    >
      <ScrollView
        className="flex-1 w-[95%] mx-auto py-6 pb-10"
        showsVerticalScrollIndicator={false}
      >
        {/* Back Button */}
        <Animated.View entering={FadeIn.delay(200).duration(500)}>
          <TouchableOpacity
            className={`w-12 h-12 rounded-2xl items-center justify-center ${isDark ? "bg-dark-card" : "bg-light-card"
              }`}
            onPress={() => router.back()}
          >
            <ArrowLeft
              size={20}
              color={isDark ? Colors.dark.text : Colors.light.text}
            />
          </TouchableOpacity>
        </Animated.View>

        {/* Logo */}
        <Animated.View
          className="items-center my-8"
          entering={FadeInDown.delay(200).duration(800).springify()}
        >
          <View className="w-20 h-20 rounded-3xl bg-primary/10 items-center justify-center mb-3">
            <View className="w-16 h-16 rounded-2xl bg-primary-dark items-center justify-center"
              style={{
                shadowColor: Colors.primary,
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.15,
                shadowRadius: 4,
                elevation: 4,
              }}
            >
              <MailCheck size={32} color="white" />
            </View>
          </View>
          <Text className="text-2xl font-bold text-white">Verify OTP</Text>
        </Animated.View>

        {/* Form */}
        <Animated.View
          className="px-6"
          entering={FadeInUp.delay(400).duration(1000).springify()}
        >
          <Text
            className={`text-center text-lg mb-8 ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
              }`}
          >
            Enter 6-digit code sent to your email
          </Text>

          {/* OTP Inputs */}
          <View className="flex-row justify-between mb-6">
            {otp.map((_, index) => (
              <Animated.View
                key={index}
                style={inputFocusStyles[index]}
                className={`w-14 h-14 rounded-xl border items-center justify-center ${isDark ? "bg-dark-background" : "bg-light-background"
                  }`}
              >
                <TextInput
                  ref={(ref) => { inputs.current[index] = ref; }}
                  className={`text-3xl text-center ${isDark ? "text-dark-text" : "text-light-text"
                    }`}
                  keyboardType="number-pad"
                  maxLength={1}
                  value={otp[index]}
                  onChangeText={(text) => handleChange(text, index)}
                  onKeyPress={(e) => handleKeyPress(e, index)}
                  onFocus={() => {
                    otpFocus.value = otpFocus.value.map((_, i) =>
                      i === index ? 1 : 0
                    );
                  }}
                  onBlur={() => {
                    otpFocus.value = otpFocus.value.map(() => 0);
                  }}
                  selectTextOnFocus
                />
              </Animated.View>
            ))}
          </View>

          {error && (
            <Animated.Text
              className="text-center text-common-error text-sm mb-4"
              style={useAnimatedStyle(() => ({
                transform: [{ translateX: errorShake.value * 5 }],
              }))}
            >
              {error}
            </Animated.Text>
          )}

          {/* Submit Button */}
          <AnimatedPressable
            className={`h-16 rounded-xl items-center justify-center bg-primary ${isSubmitting ? "opacity-80" : "opacity-100"
              }`}
            style={useAnimatedStyle(() => ({
              transform: [{ scale: buttonScale.value }],
            }))}
            onPress={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <Text className="text-white text-lg font-semibold">Verifying...</Text>
            ) : (
              <Text className="text-white text-lg font-semibold">Verify Code</Text>
            )}
          </AnimatedPressable>

          <TouchableOpacity className="mt-6 items-center" onPress={handleResendCode}>
            <Text className={`text-primary text-md font-semibold`}>
              Resend Code
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}