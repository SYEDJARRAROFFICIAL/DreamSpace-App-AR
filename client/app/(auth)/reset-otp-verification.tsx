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
import { ArrowLeft, MailCheck } from "lucide-react-native";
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
import DialogBox from "../../components/ui/DialogBox";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function ResetOtpVerificationScreen() {
  const { isDark } = useTheme();
  const [otp, setOtp] = useState<string[]>(new Array(6).fill(""));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [resendTimer, setResendTimer] = useState(0);
  const [remainingRequests, setRemainingRequests] = useState(2); // Start with 2 remaining (3 total - 1 initial)
  const [showLimitDialog, setShowLimitDialog] = useState(false);
  const inputs = useRef<(TextInput | null)[]>([]);
  const buttonScale = useSharedValue(1);
  const { resetEmail, verifyResetOTP, resendResetOTP } = useAuthStore();
  const [showDialog, setShowDialog] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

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

  const errorShakeStyle = useAnimatedStyle(() => ({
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

  useEffect(() => {
    if (!resetEmail) {
      Alert.alert("Error", "No email associated with this reset request");
      router.back();
    }
  }, [resetEmail]);

  // Start initial timer when component mounts
  useEffect(() => {
    console.log('🎯 Reset OTP Screen mounted, starting initial 60-second timer');
    setResendTimer(60);
  }, []); // Empty dependency array means this runs once on mount

  // Timer effect for resend cooldown
  useEffect(() => {
    let interval: any;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [resendTimer]);

  const handleChange = (text: string, index: number) => {
    if (/^\d+$/.test(text) || text === "") {
      const newOtp = [...otp];
      newOtp[index] = text;
      setOtp(newOtp);
      setError("");

      if (text !== "" && index < 5) {
        inputs.current[index + 1]?.focus();
      }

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

    console.log("Resending OTP for email:", resetEmail);

    const res = await resendResetOTP(resetEmail || "");
    if (!res.success) {
      setError(res.error || "Failed to resend OTP. Please try again.");
      return;
    }

    // Update remaining requests count
    const remaining = res.remainingRequests ?? 0;
    setRemainingRequests(remaining);

    // Start the 60-second timer
    setResendTimer(60);

    // Show success dialog with remaining requests info
    setShowLimitDialog(true);
    setShowDialog(false); // Hide the old dialog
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

    if (!resetEmail) {
      setError("Reset process not initialized properly");
      return;
    }

    try {
      setIsSubmitting(true);
      const result = await verifyResetOTP(resetEmail, otp.join(""));

      if (result.success) {
        Alert.alert("Success", "OTP verified successfully!");
        router.replace("/(auth)/reset-password");
      } else {
        setError(result.error || "Invalid verification code");
      }
    } catch (err) {
      setError("Invalid verification code. Please try again.");
    } finally {
      setIsSubmitting(false);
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
          <Text className="text-2xl font-bold text-white">
            Verify Reset Code
          </Text>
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
            Enter 6-digit code sent to {resetEmail}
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

          {/* Error message */}
          {error && (
            <Animated.Text
              className="text-center text-common-error text-sm mb-4"
              style={errorShakeStyle}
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
            <Text className="text-white text-lg font-semibold">
              {isSubmitting ? "Verifying..." : "Verify Code"}
            </Text>
          </AnimatedPressable>

          <TouchableOpacity
            className={`mt-6 items-center ${(resendTimer > 0 || remainingRequests <= 0) ? 'opacity-50' : ''}`}
            onPress={() => { setShowConfirm(true); }}
            disabled={resendTimer > 0 || remainingRequests <= 0}
          >
            <Text className={`text-primary text-md font-semibold`}>
              {resendTimer > 0
                ? `Resend Code (${resendTimer}s)`
                : remainingRequests <= 0
                  ? "No More Resends Available"
                  : "Resend Code"
              }
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
      {/* DialogBox for OTP resent success */}
      <DialogBox
        visible={showDialog}
        title="OTP Resent"
        description="OTP resent successfully! Please check your email."
        onClose={() => setShowDialog(false)}
        actions={[{ label: "Close", onPress: () => setShowDialog(false), variant: "primary" }]}
      />
      {/* ConfirmDialog for resend confirmation */}
      <ConfirmDialog
        visible={showConfirm}
        title="Resend OTP Code?"
        description={`Are you sure you want to resend the OTP to ${resetEmail}?`}
        iconType="default"
        confirmLabel="Resend"
        cancelLabel="Cancel"
        onConfirm={async () => {
          setShowConfirm(false);
          await handleResendCode();
        }}
        onCancel={() => setShowConfirm(false)}
        loading={false}
      />

      {/* OTP Limit Dialog */}
      <DialogBox
        visible={showLimitDialog}
        title="Reset OTP Sent Successfully!"
        description={
          remainingRequests > 0
            ? `Reset verification code sent to your email. You have ${remainingRequests} more resend request${remainingRequests === 1 ? '' : 's'} remaining.`
            : "Reset verification code sent to your email. This was your final resend request. Please use the code carefully."
        }
        onClose={() => setShowLimitDialog(false)}
        actions={[
          {
            label: "Got it",
            onPress: () => setShowLimitDialog(false),
            variant: "primary"
          }
        ]}
      />
    </KeyboardAvoidingView>
  );
}
