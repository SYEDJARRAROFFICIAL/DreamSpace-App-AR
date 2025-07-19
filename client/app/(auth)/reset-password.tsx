import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Pressable,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { router } from "expo-router";
import { Lock, Eye, EyeOff, ArrowLeft, CheckCircle } from "lucide-react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  FadeIn,
  FadeInDown,
  FadeInUp,
  interpolateColor,
} from "react-native-reanimated";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import { useAuthStore } from "@/store/authStore";

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function ResetPasswordScreen() {
  const { isDark } = useTheme();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const [passwordStrength, setPasswordStrength] = useState(0);
  const { resetPassword, customer, isLoading, resetEmail } = useAuthStore();
  const email = customer?.email || resetEmail;
  // Animation values
  const newPassFocus = useSharedValue(0);
  const confirmPassFocus = useSharedValue(0);
  const buttonScale = useSharedValue(1);
  const strengthMeterWidth = useSharedValue(0);

  const passwordRequirements = [
    { regex: /.{8,}/, text: "At least 8 characters" },
    { regex: /[A-Z]/, text: "1 uppercase letter" },
    { regex: /[a-z]/, text: "1 lowercase letter" },
    { regex: /[0-9]/, text: "1 number" },
    { regex: /[^A-Za-z0-9]/, text: "1 special character" },
  ];

  const calculatePasswordStrength = (password: string) => {
    let strength = 0;
    if (password.length >= 8) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[a-z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password)) strength += 1;
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;
    return strength;
  };

  useEffect(() => {
    const strength = calculatePasswordStrength(newPassword);
    setPasswordStrength(strength);
    strengthMeterWidth.value = withTiming((strength / 5) * 100, {
      duration: 300,
    });
  }, [newPassword]);

  const validatePassword = (password: string, isConfirmation = false) => {
    if (isConfirmation) {
      if (password !== newPassword) {
        setConfirmError("Passwords do not match");
        return false;
      }
      setConfirmError("");
      return true;
    }

    let error = "";
    if (password.length < 8) error = "Password must be at least 8 characters";
    else if (passwordStrength < 3) error = "Password is too weak";

    setPasswordError(error);
    return error === "";
  };

  const handleSubmit = async () => {
    const isPasswordValid = validatePassword(newPassword);
    const isConfirmValid = validatePassword(confirmPassword, true);

    if (!isPasswordValid || !isConfirmValid) {
      buttonScale.value = withSequence(
        withTiming(1.05, { duration: 100 }),
        withTiming(0.95, { duration: 100 }),
        withTiming(1.05, { duration: 100 }),
        withTiming(0.95, { duration: 100 }),
        withTiming(1, { duration: 100 })
      );
      return;
    }

    try {
      // console.log("Resetting password for email:", email);

      if (!email) {
        Alert.alert("Error", "Reset process not initialized properly");
        return;
      }

      const result = await resetPassword(email, newPassword, confirmPassword);
      if (result.success) {
        Alert.alert("Success", "Password has been reset successfully!");
        router.back();
      } else {
        Alert.alert(
          "Error",
          result.error || "Failed to reset password. Please try again."
        );
      }
    } catch (error) {
      Alert.alert("Error", "Failed to reset password. Please try again.");
    }
  };

  // Animated styles
  const newPassContainerStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      newPassFocus.value,
      [0, 1],
      [
        passwordError || passwordStrength < 3
          ? Colors.common.error
          : isDark
            ? Colors.dark.border
            : Colors.light.border,
        passwordError || passwordStrength < 3
          ? Colors.common.error
          : Colors.primary,
      ]
    ),
    borderWidth: 1.5,
    backgroundColor: isDark
      ? Colors.dark.inputBackground
      : Colors.light.inputBackground,
  }));

  const confirmPassContainerStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      confirmPassFocus.value,
      [0, 1],
      [
        confirmError
          ? Colors.common.error
          : isDark
            ? Colors.dark.border
            : Colors.light.border,
        confirmError ? Colors.common.error : Colors.primary,
      ]
    ),
    borderWidth: 1.5,
    backgroundColor: isDark
      ? Colors.dark.inputBackground
      : Colors.light.inputBackground,
  }));

  const strengthMeterStyle = useAnimatedStyle(() => ({
    width: `${strengthMeterWidth.value}%`,
    backgroundColor: interpolateColor(
      strengthMeterWidth.value,
      [0, 33, 66, 100],
      [
        Colors.common.error,
        Colors.common.warning,
        Colors.common.success,
        Colors.primary,
      ]
    ),
  }));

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
              <Lock size={32} color="white" />
            </View>
          </View>
          <Text className="text-2xl font-bold text-common-white">
            Reset Password
          </Text>
        </Animated.View>

        {/* Form */}
        <Animated.View
          className="px-6"
          entering={FadeInUp.delay(400).duration(1000).springify()}
        >
          {/* New Password Input */}
          <View className="mb-5">
            <Text
              className={`text-lg font-semibold mb-2 ${isDark ? "text-dark-text" : "text-light-text"
                }`}
            >
              New Password
            </Text>
            <Animated.View
              className="flex-row items-center rounded-xl px-4 h-16"
              style={newPassContainerStyle}
            >
              <Lock
                size={20}
                color={
                  newPassFocus.value
                    ? passwordError || passwordStrength < 3
                      ? Colors.common.error
                      : Colors.primary
                    : passwordError || passwordStrength < 3
                      ? Colors.common.error
                      : isDark
                        ? Colors.dark.secondaryText
                        : Colors.light.secondaryText
                }
                className="mr-3"
              />
              <AnimatedTextInput
                className={`flex-1 text-lg placeholder:ml-3 placeholder:mb-1.5  ${isDark ? "text-dark-text" : "text-light-text"
                  }`}
                placeholder="Enter new password"
                placeholderTextColor={
                  isDark
                    ? Colors.dark.secondaryText
                    : Colors.light.secondaryText
                }
                style={{ paddingVertical: 0, lineHeight: 24 }}
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry={!showPassword}
                onFocus={() => (newPassFocus.value = withTiming(1))}
                onBlur={() => {
                  newPassFocus.value = withTiming(0);
                  validatePassword(newPassword);
                }}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                className="ml-3"
              >
                {showPassword ? (
                  <EyeOff
                    size={20}
                    color={
                      isDark
                        ? Colors.dark.secondaryText
                        : Colors.light.secondaryText
                    }
                  />
                ) : (
                  <Eye
                    size={20}
                    color={
                      isDark
                        ? Colors.dark.secondaryText
                        : Colors.light.secondaryText
                    }
                  />
                )}
              </TouchableOpacity>
            </Animated.View>

            {/* Password Requirements */}
            <View className="mt-4">
              <Text
                className={`text-sm mb-2 ${isDark
                    ? "text-dark-secondary-text"
                    : "text-light-secondary-text"
                  }`}
              >
                Password must contain:
              </Text>
              <View className="flex-row flex-wrap justify-between">
                {passwordRequirements.map((req) => (
                  <View
                    key={req.text}
                    className="flex-row items-center w-1/2 mb-3"
                  >
                    <View
                      className={`w-5 h-5 rounded-full items-center justify-center 
                    ${req.regex.test(newPassword) ? "bg-primary" : "bg-gray-300"
                        }`}
                    >
                      {req.regex.test(newPassword) ? (
                        <CheckCircle size={14} color="white" />
                      ) : (
                        <View className="w-2 h-2 rounded-full bg-gray-400" />
                      )}
                    </View>
                    <Text
                      className={`text-sm ml-2 ${req.regex.test(newPassword)
                          ? isDark
                            ? "text-dark-text"
                            : "text-light-text"
                          : isDark
                            ? "text-dark-secondary-text"
                            : "text-light-secondary-text"
                        }`}
                    >
                      {req.text}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Strength Meter */}
            <View className="mt-4">
              <View className="flex-row justify-between mb-1">
                <Text
                  className={`text-sm ${isDark
                      ? "text-dark-secondary-text"
                      : "text-light-secondary-text"
                    }`}
                >
                  Password Strength:
                </Text>
                <Text
                  className={`text-sm font-medium ${passwordStrength < 2
                      ? "text-common-error"
                      : passwordStrength < 4
                        ? "text-common-warning"
                        : "text-common-success"
                    }`}
                >
                  {passwordStrength < 2
                    ? "Weak"
                    : passwordStrength < 4
                      ? "Good"
                      : "Strong"}
                </Text>
              </View>
              <View className="w-full h-2 bg-gray-300 rounded-full overflow-hidden">
                <Animated.View
                  className="h-full rounded-full"
                  style={strengthMeterStyle}
                />
              </View>
            </View>

            {passwordError && (
              <Text className="text-xs text-common-error mt-2">
                ⚠️ {passwordError}
              </Text>
            )}
          </View>

          {/* Confirm Password Input */}
          <View className="mb-6">
            <Text
              className={`text-lg font-semibold mb-2 ${isDark ? "text-dark-text" : "text-light-text"
                }`}
            >
              Confirm Password
            </Text>
            <Animated.View
              className="flex-row items-center rounded-xl px-4 h-16"
              style={confirmPassContainerStyle}
            >
              <Lock
                size={20}
                color={
                  confirmPassFocus.value
                    ? confirmError
                      ? Colors.common.error
                      : Colors.primary
                    : confirmError
                      ? Colors.common.error
                      : isDark
                        ? Colors.dark.secondaryText
                        : Colors.light.secondaryText
                }
                className="mr-3"
              />
              <AnimatedTextInput
                className={`flex-1 text-lg placeholder:ml-3 placeholder:mb-1.5  ${isDark ? "text-dark-text" : "text-light-text"
                  }`}
                placeholder="Confirm new password"
                placeholderTextColor={
                  isDark
                    ? Colors.dark.secondaryText
                    : Colors.light.secondaryText
                }
                style={{ paddingVertical: 0, lineHeight: 24 }}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
                onFocus={() => (confirmPassFocus.value = withTiming(1))}
                onBlur={() => {
                  confirmPassFocus.value = withTiming(0);
                  validatePassword(confirmPassword, true);
                }}
              />
              <TouchableOpacity
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                className="ml-3"
              >
                {showConfirmPassword ? (
                  <EyeOff
                    size={20}
                    color={
                      isDark
                        ? Colors.dark.secondaryText
                        : Colors.light.secondaryText
                    }
                  />
                ) : (
                  <Eye
                    size={20}
                    color={
                      isDark
                        ? Colors.dark.secondaryText
                        : Colors.light.secondaryText
                    }
                  />
                )}
              </TouchableOpacity>
            </Animated.View>
            {confirmError && (
              <Text className="text-xs text-common-error mt-2">
                ⚠️ {confirmError}
              </Text>
            )}
          </View>

          {/* Submit Button */}
          <AnimatedPressable
            className={`h-16 rounded-xl items-center justify-center bg-primary ${isLoading ? "opacity-80" : "opacity-100"
              }`}
            style={useAnimatedStyle(() => ({
              transform: [{ scale: buttonScale.value }],
            }))}
            onPress={handleSubmit}
            disabled={isLoading}
          >
            <Text className="text-white text-lg font-semibold">
              {isLoading ? "Resetting..." : "Reset Password"}
            </Text>
          </AnimatedPressable>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
