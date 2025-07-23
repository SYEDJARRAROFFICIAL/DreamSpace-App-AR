import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Pressable,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { Mail, ArrowLeft } from "lucide-react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  Easing,
  FadeIn,
  FadeInDown,
  FadeInUp,
  interpolateColor,
} from "react-native-reanimated";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import { useAuthStore } from "@/store/authStore";
import DialogBox from "../../components/ui/DialogBox";
import type { DialogAction } from "../../components/ui/DialogBox";

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function ForgotPasswordScreen() {
  const { isDark } = useTheme();
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const { isLoading, forgotPassword } = useAuthStore();
  const [showDialog, setShowDialog] = useState(false);
  const [dialogContent, setDialogContent] = useState<{
    title: string;
    description: string;
    onClose: () => void;
    actions: DialogAction[];
  }>({
    title: '',
    description: '',
    onClose: () => setShowDialog(false),
    actions: [{ label: 'Close', onPress: () => setShowDialog(false), variant: 'primary' }],
  });

  // Animation values
  const emailFocus = useSharedValue(0);
  const buttonScale = useSharedValue(1);
  const logoScale = useSharedValue(1);

  const validateEmail = (text: string) => {
    setEmail(text);
    if (!text.trim()) {
      setEmailError("Email is required");
      return false;
    } else if (!/^\S+@\S+\.\S+$/.test(text)) {
      setEmailError("Please enter a valid email address");
      return false;
    } else {
      setEmailError("");
      return true;
    }
  };

  const handleSubmit = async () => {
    const isValid = validateEmail(email);
    if (!isValid) {
      buttonScale.value = withSequence(
        withTiming(1.05, { duration: 100 }),
        withTiming(0.95, { duration: 100 }),
        withTiming(1.05, { duration: 100 }),
        withTiming(0.95, { duration: 100 }),
        withTiming(1, { duration: 100 })
      );
      return;
    }
    const result = await forgotPassword(email);
    if (result.error) {
      setDialogContent({
        title: 'Error',
        description: result.error,
        onClose: () => setShowDialog(false),
        actions: [{ label: 'Close', onPress: () => setShowDialog(false), variant: 'primary' }],
      });
      setShowDialog(true);
      return;
    }
    useAuthStore.setState({ resetEmail: email });
    setDialogContent({
      title: 'Reset Email Sent',
      description: "Check your inbox for further instructions",
      onClose: () => {
        setShowDialog(false);
        router.push("/(auth)/reset-otp-verification");
      },
      actions: [{
        label: 'Continue', onPress: () => {
          setShowDialog(false);
          router.push("/(auth)/reset-otp-verification");
        }, variant: 'primary'
      }],
    });
    setShowDialog(true);
  };

  const goBack = () => router.back();

  // Animated styles
  const emailContainerStyle = useAnimatedStyle(() => ({
    borderColor: emailError
      ? Colors.common.error
      : interpolateColor(
        emailFocus.value,
        [0, 1],
        [isDark ? Colors.dark.border : Colors.light.border, Colors.primary]
      ),
    borderWidth: 1,
    backgroundColor: isDark
      ? Colors.dark.inputBackground
      : Colors.light.inputBackground,
    transform: [{ scale: withTiming(emailError ? 1.02 : 1, { duration: 200 }) }],
  }));

  const buttonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
    backgroundColor: isLoading ? Colors.primaryDark : Colors.primary,
  }));

  return (
    <KeyboardAvoidingView
      className="flex-1 w-[95%] mx-auto"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 10 : 0}
    >
      <ScrollView
        className="flex-grow py-6 pb-10"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          className="flex-row items-center mb-6"
          entering={FadeIn.delay(200).duration(500)}
        >
          <TouchableOpacity
            className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isDark ? "bg-dark-card" : "bg-light-card"
              }`}
            onPress={goBack}
          >
            <ArrowLeft
              size={20}
              color={isDark ? Colors.dark.text : Colors.light.text}
            />
          </TouchableOpacity>
        </Animated.View>

        <Animated.View
          className="items-center mb-8"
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
              <View className="w-12 h-12 rounded-xl bg-primary items-center justify-center">
                <Text className="text-4xl font-extrabold text-white">D</Text>
              </View>
            </View>
          </View>
          <View className="flex-row">
            <Text className="text-2xl font-bold text-white">
              Forgot Password
            </Text>
          </View>
        </Animated.View>

        <Animated.Text
          className={`text-xl mt-2 text-center px-6 ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
            }`}
          entering={FadeInUp.delay(400).duration(800).springify()}
        >
          Enter your email address to reset your password
        </Animated.Text>

        <Animated.View
          className="px-6 mt-8"
          entering={FadeInUp.delay(600).duration(1000).springify()}
        >
          <View className="mb-5">
            <Text
              className={`text-lg font-semibold mb-2 ${isDark ? "text-dark-text" : "text-light-text"
                }`}
            >
              Email
            </Text>
            <Animated.View
              className={`flex-row items-center rounded-xl px-4 h-16`}
              style={emailContainerStyle}
            >
              <Mail
                size={20}
                color={emailError ? Colors.common.error : Colors.primary}
                className="mr-3"
              />
              <AnimatedTextInput
                className={`flex-1 text-lg h-full placeholder:ml-3 placeholder:mb-1.5 ${isDark ? "text-dark-text" : "text-light-text"
                  }`}
                placeholder="Enter your registered email"
                placeholderTextColor={
                  isDark
                    ? Colors.dark.secondaryText
                    : Colors.light.secondaryText
                }
                value={email}
                onChangeText={validateEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                onFocus={() => (emailFocus.value = withTiming(1))}
                onBlur={() => (emailFocus.value = withTiming(0))}
              />
            </Animated.View>
            {emailError && (
              <Animated.Text
                className="text-xs text-common-error mt-1 ml-1"
                entering={FadeIn.duration(300)}
              >
                {emailError}
              </Animated.Text>
            )}
          </View>

          <Animated.View
            entering={FadeInUp.delay(700).duration(800).springify()}
          >
            <AnimatedPressable
              className={`h-16 rounded-xl items-center justify-center mb-6`}
              style={buttonStyle}
              onPress={handleSubmit}
              disabled={isLoading}
              onPressIn={() => (buttonScale.value = withTiming(0.95))}
              onPressOut={() => (buttonScale.value = withTiming(1))}
            >
              <Text className="text-common-white text-lg font-semibold">
                {isLoading ? "Sending..." : "Send Reset Link"}
              </Text>
            </AnimatedPressable>
          </Animated.View>

          <Animated.Text
            className={`text-sm text-center mt-4 px-4 ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
              }`}
            entering={FadeInUp.delay(800).duration(800).springify()}
          >
            We'll send you a link to reset your password. Please check your spam
            folder if you don't see it in your inbox.
          </Animated.Text>
        </Animated.View>
      </ScrollView>
      {/* DialogBox for success/error */}
      <DialogBox
        visible={showDialog}
        title={dialogContent.title}
        description={dialogContent.description}
        onClose={dialogContent.onClose}
        actions={dialogContent.actions}
      />
    </KeyboardAvoidingView>
  );
}
