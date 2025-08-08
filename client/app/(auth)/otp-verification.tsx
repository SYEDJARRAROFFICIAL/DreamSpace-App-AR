import React, { useState, useRef, useEffect, useCallback } from "react";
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
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import DialogBox from "../../components/ui/DialogBox";

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// OTP Input Component - extracted to avoid hooks in loops
interface OTPInputProps {
  value: string;
  index: number;
  isDark: boolean;
  onChangeText: (text: string, index: number) => void;
  onKeyPress: (e: any, index: number) => void;
  inputRef: (ref: TextInput | null) => void;
  errorShake: any;
}

const OTPInput = React.memo(({ value, index, isDark, onChangeText, onKeyPress, inputRef, errorShake }: OTPInputProps) => {
  const [isFocused, setIsFocused] = useState(false);

  const animatedStyle = useAnimatedStyle(() => ({
    borderColor: isFocused ? Colors.primary : (isDark ? Colors.dark.border : Colors.light.border),
    borderWidth: isFocused ? 2 : 1,
    transform: [{ translateX: errorShake.value * 5 }],
  }));

  return (
    <Animated.View
      style={animatedStyle}
      className={`w-14 h-14 rounded-xl border items-center justify-center ${isDark ? "bg-dark-background" : "bg-light-background"}`}
    >
      <TextInput
        ref={inputRef}
        className={`text-3xl text-center ${isDark ? "text-dark-text" : "text-light-text"}`}
        keyboardType="number-pad"
        maxLength={1}
        value={value}
        onChangeText={(text) => onChangeText(text, index)}
        onKeyPress={(e) => onKeyPress(e, index)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        selectTextOnFocus
      />
    </Animated.View>
  );
});

export default function ResetPasswordOTPScreen() {
  const { isDark } = useTheme();
  const [otp, setOtp] = useState<string[]>(new Array(6).fill(""));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState("");
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [confirmDialogType, setConfirmDialogType] = useState<"back" | "resend">("back");
  const [resendTimer, setResendTimer] = useState(0);
  const [remainingRequests, setRemainingRequests] = useState(2); // Start with 2 remaining (3 total - 1 initial)
  const [showLimitDialog, setShowLimitDialog] = useState(false);
  const inputs = useRef<(TextInput | null)[]>([]);
  const buttonScale = useSharedValue(1);
  const { customer, verifyOTP, resendOTP } = useAuthStore();

  // Animation values
  const otpFocus = useSharedValue(new Array(6).fill(0));
  const errorShake = useSharedValue(0);

  // Animated styles - moved to component level to avoid hooks in render
  const errorTextStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: errorShake.value * 5 }],
  }));

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  useEffect(() => {
    if (error) {
      errorShake.value = withSequence(
        withTiming(1, { duration: 50 }),
        withTiming(-1, { duration: 50 }),
        withTiming(1, { duration: 50 }),
        withTiming(0, { duration: 50 })
      );
    }
  }, [error]);

  // Start initial timer when component mounts
  useEffect(() => {
    console.log('🎯 OTP Screen mounted, starting initial 60-second timer');
    setResendTimer(60);
  }, []); // Empty dependency array means this runs once on mount

  // Timer effect for resend cooldown
  useEffect(() => {
    console.log('🕐 Timer effect triggered, resendTimer:', resendTimer);
    let interval: any;
    if (resendTimer > 0) {
      console.log('⏰ Starting timer countdown from:', resendTimer);
      interval = setInterval(() => {
        setResendTimer((prev) => {
          console.log('⏳ Timer tick, previous:', prev, 'new:', prev - 1);
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) {
        console.log('🛑 Clearing timer interval');
        clearInterval(interval);
      }
    };
  }, [resendTimer]);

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

  const handleResendCode = () => {
    setConfirmDialogType("resend");
    setShowConfirmDialog(true);
  };

  const confirmResendCode = async () => {
    setShowConfirmDialog(false);
    setError(""); // Clear any existing errors
    setIsResending(true);

    // Check if customer email is available
    if (!customer?.email) {
      console.error("Customer email not found:", customer);
      setError("Email address is missing. Please try logging in again.");
      setIsResending(false);
      return;
    }

    try {
      console.log("Attempting to resend OTP for:", customer.email);
      const res = await resendOTP(customer.email);
      console.log("Resend OTP result:", res);

      if (!res.success) {
        console.error("Resend OTP failed:", res.error);
        setError(res.error || "Failed to resend OTP. Please try again.");
        setIsResending(false);
        return;
      }

      // Update remaining requests count
      const remaining = res.remainingRequests ?? 0;
      setRemainingRequests(remaining);

      // Clear any existing OTP entries for fresh start
      setOtp(new Array(6).fill(""));

      // Start the 60-second timer
      setResendTimer(60);

      setIsResending(false);

      // Show success dialog with remaining requests info
      setShowLimitDialog(true);
    } catch (error) {
      console.error("Exception during resend OTP:", error);
      setError("Failed to resend OTP. Please try again.");
      setIsResending(false);
    }
  };

  const handleBackPress = () => {
    if (otp.some(digit => digit !== "")) {
      setConfirmDialogType("back");
      setShowConfirmDialog(true);
    } else {
      router.back();
    }
  };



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
            onPress={handleBackPress}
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
            {otp.map((value, index) => (
              <OTPInput
                key={index}
                value={value}
                index={index}
                isDark={isDark}
                onChangeText={handleChange}
                onKeyPress={handleKeyPress}
                inputRef={(ref) => { inputs.current[index] = ref; }}
                errorShake={errorShake}
              />
            ))}
          </View>

          {error && (
            <Animated.Text
              className="text-center text-common-error text-sm mb-4"
              style={errorTextStyle}
            >
              {error}
            </Animated.Text>
          )}

          {/* Submit Button */}
          <AnimatedPressable
            className={`h-16 rounded-xl items-center justify-center bg-primary ${isSubmitting ? "opacity-80" : "opacity-100"
              }`}
            style={buttonAnimatedStyle}
            onPress={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <Text className="text-white text-lg font-semibold">Verifying...</Text>
            ) : (
              <Text className="text-white text-lg font-semibold">Verify Code</Text>
            )}
          </AnimatedPressable>

          <TouchableOpacity
            className={`mt-6 items-center ${(isResending || resendTimer > 0 || remainingRequests <= 0) ? 'opacity-50' : ''}`}
            onPress={handleResendCode}
            disabled={isResending || resendTimer > 0 || remainingRequests <= 0}
          >
            <Text className={`text-primary text-md font-semibold`}>
              {isResending
                ? "Sending..."
                : resendTimer > 0
                  ? `Resend Code (${resendTimer}s)`
                  : remainingRequests <= 0
                    ? "No More Resends Available"
                    : "Resend Code"
              }
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>

      {/* Confirm Dialog */}
      <ConfirmDialog
        visible={showConfirmDialog}
        title={confirmDialogType === "back" ? "Discard Progress?" : "Resend Verification Code?"}
        description={
          confirmDialogType === "back"
            ? "You have entered some verification digits. Are you sure you want to go back and lose your progress?"
            : "This will send a new verification code to your email address. The current code will be invalidated."
        }
        iconType={confirmDialogType === "back" ? "danger" : "default"}
        confirmLabel={confirmDialogType === "back" ? "Yes, Go Back" : "Yes, Resend"}
        cancelLabel="Cancel"
        onConfirm={confirmDialogType === "back" ? () => { setShowConfirmDialog(false); router.back(); } : confirmResendCode}
        onCancel={() => setShowConfirmDialog(false)}
        loading={isResending}
        dismissOnBackdropPress={!isResending}
      />

      {/* OTP Limit Dialog */}
      <DialogBox
        visible={showLimitDialog}
        title="OTP Sent Successfully!"
        description={
          remainingRequests > 0
            ? `Verification code sent to your email. You have ${remainingRequests} more resend request${remainingRequests === 1 ? '' : 's'} remaining.`
            : "Verification code sent to your email. This was your final resend request. Please use the code carefully."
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