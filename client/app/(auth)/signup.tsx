import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { router } from "expo-router";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  ArrowLeft,
  Check,
  CircleAlert as AlertCircle,
} from "lucide-react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  interpolateColor,
  Easing,
  FadeIn,
  FadeInDown,
  FadeInUp,
} from "react-native-reanimated";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import SocialAuthButton from "@/components/ui/SocialAuthButton";
import OrDivider from "@/components/ui/OrDivider";
import { useAuthStore } from "@/store/authStore";

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const AnimatedTouchableOpacity =
  Animated.createAnimatedComponent(TouchableOpacity);

export default function SignupScreen() {
  const { isDark } = useTheme();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [usernameFocused, setUsernameFocused] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [confirmPasswordFocused, setConfirmPasswordFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { customer, signup } = useAuthStore();

  // Validation errors
  const [usernameError, setUsernameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");

  // Animation values
  const usernameFocus = useSharedValue(0);
  const emailFocus = useSharedValue(0);
  const passwordFocus = useSharedValue(0);
  const confirmPasswordFocus = useSharedValue(0);
  const buttonScale = useSharedValue(1);
  const logoScale = useSharedValue(1);
  const logoRotate = useSharedValue(0);

  // Logo animation on mount
  useEffect(() => {
    logoScale.value = withSequence(
      withTiming(1.3, { duration: 400, easing: Easing.out(Easing.exp) }),
      withTiming(1, { duration: 300, easing: Easing.inOut(Easing.quad) })
    );

    logoRotate.value = withSequence(
      withTiming(0.05, { duration: 200 }),
      withTiming(-0.05, { duration: 200 }),
      withTiming(0, { duration: 200 })
    );

    // Start a subtle pulse animation for the logo
    const intervalId = setInterval(() => {
      logoScale.value = withSequence(
        withTiming(1.05, { duration: 1500, easing: Easing.inOut(Easing.sin) }),
        withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.sin) })
      );
    }, 3000);

    return () => clearInterval(intervalId);
  }, []);

  const isUsernameAvailable = true; // This would be checked with an API call in a real app

  // Password validation
  const hasMinLength = password.length >= 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const passwordsMatch = password === confirmPassword && password.length > 0;

  // Validation functions
  const validateUsername = (text: string) => {
    setUsername(text);

    if (!text.trim()) {
      setUsernameError("Username is required");
      return false;
    } else if (text.length < 4) {
      setUsernameError("Username must be at least 4 characters");
      return false;
    } else if (!/^[a-zA-Z0-9_]+$/.test(text)) {
      setUsernameError(
        "Username can only contain letters, numbers, and underscores"
      );
      return false;
    } else if (
      ["admin", "root", "system", "unknown", "user", "master"].includes(
        text.toLowerCase()
      )
    ) {
      setUsernameError("This username is reserved");
      return false;
    } else {
      setUsernameError("");
      return true;
    }
  };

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

  const validatePassword = (text: string) => {
    setPassword(text);

    if (!text.trim()) {
      setPasswordError("Password is required");
      return false;
    } else if (text.length < 8) {
      setPasswordError("Password must be at least 8 characters");
      return false;
    } else if (!/[A-Z]/.test(text)) {
      setPasswordError("Password must contain at least one uppercase letter");
      return false;
    } else if (!/[0-9]/.test(text)) {
      setPasswordError("Password must contain at least one number");
      return false;
    } else {
      setPasswordError("");
      return true;
    }
  };

  const validateConfirmPassword = (text: string) => {
    setConfirmPassword(text);

    if (!text.trim()) {
      setConfirmPasswordError("Please confirm your password");
      return false;
    } else if (text !== password) {
      setConfirmPasswordError("Passwords do not match");
      return false;
    } else {
      setConfirmPasswordError("");
      return true;
    }
  };

  const handleSocialSignup = (provider: "google" | "facebook" | "apple") => {
    setIsLoading(true);

    // Simulate social authentication
    setTimeout(() => {
      setIsLoading(false);
      router.replace("/(tabs)");
    }, 1500);
  };

  const handleSignup = async () => {
    const isUsernameValid = validateUsername(username);
    const isEmailValid = validateEmail(email);
    const isPasswordValid = validatePassword(password);
    const isConfirmPasswordValid = validateConfirmPassword(confirmPassword);

    if (
      !isUsernameValid ||
      !isEmailValid ||
      !isPasswordValid ||
      !isConfirmPasswordValid
    ) {
      // Shake animation for the button to indicate error
      buttonScale.value = withSequence(
        withTiming(1.05, { duration: 100 }),
        withTiming(0.95, { duration: 100 }),
        withTiming(1.05, { duration: 100 }),
        withTiming(0.95, { duration: 100 }),
        withTiming(1, { duration: 100 })
      );
      return;
    }

    setIsLoading(true);

    const result = await signup(username, email, password);

    if (!result.success) {
      setIsLoading(false);
      Alert.alert(
        "Signup Failed",
        result.error || "An unknown error occurred."
      );
    }
  };

  const navigateToLogin = () => {
    router.push("/(auth)/login");
  };

  const goBack = () => {
    router.back();
  };

  // Animated styles
  const usernameContainerStyle = useAnimatedStyle(() => {
    return {
      borderColor: interpolateColor(
        usernameFocus.value,
        [0, 1],
        [isDark ? Colors.dark.border : Colors.light.border, Colors.primary]
      ),
      borderWidth: 1,
      backgroundColor: isDark
        ? Colors.dark.inputBackground
        : Colors.light.inputBackground,
      transform: [
        {
          scale: withTiming(usernameError ? 1.02 : 1, { duration: 200 }),
        },
      ],
    };
  });

  const emailContainerStyle = useAnimatedStyle(() => {
    return {
      borderColor: interpolateColor(
        emailFocus.value,
        [0, 1],
        [isDark ? Colors.dark.border : Colors.light.border, Colors.primary]
      ),
      borderWidth: 1,
      backgroundColor: isDark
        ? Colors.dark.inputBackground
        : Colors.light.inputBackground,
      transform: [
        {
          scale: withTiming(emailError ? 1.02 : 1, { duration: 200 }),
        },
      ],
    };
  });

  const passwordContainerStyle = useAnimatedStyle(() => {
    return {
      borderColor: interpolateColor(
        passwordFocus.value,
        [0, 1],
        [isDark ? Colors.dark.border : Colors.light.border, Colors.primary]
      ),
      borderWidth: 1,
      backgroundColor: isDark
        ? Colors.dark.inputBackground
        : Colors.light.inputBackground,
      transform: [
        {
          scale: withTiming(passwordError ? 1.02 : 1, { duration: 200 }),
        },
      ],
    };
  });

  const confirmPasswordContainerStyle = useAnimatedStyle(() => {
    return {
      borderColor: interpolateColor(
        confirmPasswordFocus.value,
        [0, 1],
        [isDark ? Colors.dark.border : Colors.light.border, Colors.primary]
      ),
      borderWidth: 1,
      backgroundColor: isDark
        ? Colors.dark.inputBackground
        : Colors.light.inputBackground,
      transform: [
        {
          scale: withTiming(confirmPasswordError ? 1.02 : 1, { duration: 200 }),
        },
      ],
    };
  });

  const buttonStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: buttonScale.value }],
      backgroundColor: isLoading ? Colors.primaryDark : Colors.primary,
    };
  });

  const logoStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: logoScale.value },
        { rotate: `${logoRotate.value}rad` },
      ],
    };
  });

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
          entering={FadeIn.delay(100).duration(500)}
        >
          <TouchableOpacity
            className={`w-12 h-12 rounded-3xl flex items-center justify-center ${
              isDark ? "bg-dark-card" : "bg-light-card"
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
          className="items-center mb-8 "
          style={logoStyle}
          entering={FadeInDown.delay(200).duration(800).springify()}
        >
          <View className="w-20 h-20 rounded-3xl bg-primary/10 items-center justify-center mb-3">
            <View className="w-16 h-16 rounded-2xl bg-primary-dark items-center justify-center shadow-lg shadow-primary">
              <View className="w-12 h-12 rounded-xl bg-primary items-center justify-center">
                <Text className="text-4xl font-extrabold text-white">D</Text>
              </View>
            </View>
          </View>
          <View className="flex-row">
            <Text
              className={`text-2xl font-bold ${
                isDark ? "text-white" : "text-black"
              }`}
            >
              Dream
            </Text>
            <Text className="text-2xl font-bold text-primary">Space</Text>
          </View>
        </Animated.View>

        <Animated.Text
          className={`text-3xl font-bold text-center ${
            isDark ? "text-dark-text" : "text-light-text"
          }`}
          entering={FadeInUp.delay(300).duration(800).springify()}
        >
          Create Account!
        </Animated.Text>
        <Animated.Text
          className={`text-lg mt-2 text-center ${
            isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
          }`}
          entering={FadeInUp.delay(400).duration(800).springify()}
        >
          Sign up to get started with DreamSpace
        </Animated.Text>

        <Animated.View
          className="px-6 mt-8"
          entering={FadeInUp.delay(500).duration(1000).springify()}
        >
          <View className="mb-5">
            <Text
              className={`text-lg font-semibold mb-2 ${
                isDark ? "text-dark-text" : "text-light-text"
              }`}
            >
              Username
            </Text>
            <Animated.View
              className={`flex-row items-center rounded-xl px-4 h-16 `}
              style={[
                usernameContainerStyle,
                {
                  borderColor: isDark
                    ? Colors.dark.border
                    : Colors.light.border,
                },
              ]}
            >
              <User
                size={20}
                color={
                  usernameFocused
                    ? Colors.primary
                    : isDark
                    ? Colors.dark.secondaryText
                    : Colors.light.secondaryText
                }
                className="mr-3"
              />

              <AnimatedTextInput
                className={`flex-1 text-lg h-full placeholder:ml-3 placeholder:mb-1.5 ${
                  isDark ? "text-dark-text" : "text-light-text"
                }`}
                placeholder="Enter your Username"
                placeholderTextColor={
                  isDark
                    ? Colors.dark.secondaryText
                    : Colors.light.secondaryText
                }
                value={username}
                onChangeText={validateUsername}
                autoCapitalize="none"
                onFocus={() => {
                  setUsernameFocused(true);
                  usernameFocus.value = withTiming(1, { duration: 200 });
                }}
                onBlur={() => {
                  setUsernameFocused(false);
                  usernameFocus.value = withTiming(0, { duration: 200 });
                  validateUsername(username);
                }}
              />
              {username.length > 0 && (
                <TouchableOpacity
                  onPress={() => {
                    setUsername("");
                    setUsernameError("");
                  }}
                  className="p-1"
                >
                  <View className="w-6 h-6 rounded-full bg-gray-700 items-center justify-center">
                    <Text className="text-sm font-bold text-center text-white">
                      X
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
            </Animated.View>
            {usernameError ? (
              <Animated.Text
                className={`text-xs text-common-error mt-1 ml-1`}
                entering={FadeIn.duration(300)}
              >
                {usernameError}
              </Animated.Text>
            ) : null}
            {username.length > 0 && !usernameError && (
              <Animated.View
                className={`mb-1 mt-2`}
                entering={FadeIn.duration(300)}
              >
                <View className="flex-row items-center mt-2">
                  <View
                    className={`w-4 h-4 rounded-lg items-center justify-center mr-2 border border-dark-border ${
                      isUsernameAvailable && [
                        "!border-common-success bg-common-success ",
                      ]
                    }`}
                  >
                    {isUsernameAvailable ? (
                      <Check size={12} color={Colors.common.white} />
                    ) : (
                      <AlertCircle
                        size={12}
                        color={
                          isDark ? Colors.dark.border : Colors.light.border
                        }
                      />
                    )}
                  </View>
                  <Text
                    className={`text-sm ${
                      isUsernameAvailable && "text-common-success"
                    } ${
                      isDark
                        ? "text-dark-secondary-text"
                        : "text-light-secondary-text"
                    }`}
                  >
                    Username is available
                  </Text>
                </View>
              </Animated.View>
            )}
          </View>
          <View className="mb-5">
            <Text
              className={`text-lg font-semibold mb-2 ${
                isDark ? "text-dark-text" : "text-light-text"
              }`}
            >
              Email
            </Text>
            <Animated.View
              className={`flex-row items-center rounded-xl px-4 h-16 `}
              style={[
                emailContainerStyle,
                {
                  borderColor: isDark
                    ? Colors.dark.border
                    : Colors.light.border,
                },
              ]}
            >
              <Mail
                size={20}
                color={
                  emailFocused
                    ? Colors.primary
                    : isDark
                    ? Colors.dark.secondaryText
                    : Colors.light.secondaryText
                }
                className="mr-3"
              />

              <AnimatedTextInput
                className={`flex-1 text-lg h-full placeholder:ml-3 placeholder:mb-1.5 ${
                  isDark ? "text-dark-text" : "text-light-text"
                }`}
                placeholder="Enter your Email address"
                placeholderTextColor={
                  isDark
                    ? Colors.dark.secondaryText
                    : Colors.light.secondaryText
                }
                value={email}
                onChangeText={validateEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                onFocus={() => {
                  setEmailFocused(true);
                  emailFocus.value = withTiming(1, { duration: 200 });
                }}
                onBlur={() => {
                  setEmailFocused(false);
                  emailFocus.value = withTiming(0, { duration: 200 });
                  validateEmail(email);
                }}
              />
              {email.length > 0 && (
                <TouchableOpacity
                  onPress={() => {
                    setEmail("");
                    setEmailError("");
                  }}
                  className="p-1"
                >
                  <View className="w-6 h-6 rounded-full bg-gray-700 items-center justify-center">
                    <Text className="text-sm font-bold text-center text-white">
                      X
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
            </Animated.View>
            {emailError ? (
              <Animated.Text
                className={`text-xs text-common-error mt-1 ml-1`}
                entering={FadeIn.duration(300)}
              >
                {emailError}
              </Animated.Text>
            ) : null}
          </View>
          <View className="mb-5">
            <Text
              className={`text-lg font-semibold mb-2 ${
                isDark ? "text-dark-text" : "text-light-text"
              }`}
            >
              Password
            </Text>
            <Animated.View
              className=" flex-row items-center rounded-xl px-4 h-16"
              style={[
                passwordContainerStyle,
                {
                  borderColor: isDark
                    ? Colors.dark.border
                    : Colors.light.border,
                },
              ]}
            >
              <Lock
                size={20}
                color={
                  passwordFocused
                    ? Colors.primary
                    : isDark
                    ? Colors.dark.secondaryText
                    : Colors.light.secondaryText
                }
                className="mr-3"
              />
              <AnimatedTextInput
                className={`flex-1 text-lg h-full placeholder:ml-3 placeholder:mb-1.5 ${
                  isDark ? "text-dark-text" : "text-light-text"
                }`}
                placeholder="Create a password"
                placeholderTextColor={
                  isDark
                    ? Colors.dark.secondaryText
                    : Colors.light.secondaryText
                }
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (confirmPassword) {
                    validateConfirmPassword(confirmPassword);
                  }
                }}
                secureTextEntry={!showPassword}
                onFocus={() => {
                  setPasswordFocused(true);
                  passwordFocus.value = withTiming(1, { duration: 200 });
                }}
                onBlur={() => {
                  setPasswordFocused(false);
                  passwordFocus.value = withTiming(0, { duration: 200 });
                  validatePassword(password);
                }}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                className="p-1"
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
            {passwordError ? (
              <Animated.Text
                className={`text-xs text-common-error mt-1 ml-1`}
                entering={FadeIn.duration(300)}
              >
                {passwordError}
              </Animated.Text>
            ) : null}
          </View>
          <View className="mb-5">
            <Text
              className={`text-lg font-semibold mb-2 ${
                isDark ? "text-dark-text" : "text-light-text"
              }`}
            >
              Confirm Password
            </Text>
            <Animated.View
              className=" flex-row items-center rounded-xl px-4 h-16"
              style={[
                passwordContainerStyle,
                {
                  borderColor: isDark
                    ? Colors.dark.border
                    : Colors.light.border,
                },
              ]}
            >
              <Lock
                size={20}
                color={
                  passwordFocused
                    ? Colors.primary
                    : isDark
                    ? Colors.dark.secondaryText
                    : Colors.light.secondaryText
                }
                className="mr-3"
              />
              <AnimatedTextInput
                className={`flex-1 text-lg h-full placeholder:ml-3 placeholder:mb-1.5 ${
                  isDark ? "text-dark-text" : "text-light-text"
                }`}
                placeholder="Confirm your password"
                placeholderTextColor={
                  isDark
                    ? Colors.dark.secondaryText
                    : Colors.light.secondaryText
                }
                value={confirmPassword}
                onChangeText={validateConfirmPassword}
                secureTextEntry={!showConfirmPassword}
                onFocus={() => {
                  setConfirmPasswordFocused(true);
                  confirmPasswordFocus.value = withTiming(1, { duration: 200 });
                }}
                onBlur={() => {
                  setConfirmPasswordFocused(false);
                  confirmPasswordFocus.value = withTiming(0, { duration: 200 });
                  validateConfirmPassword(confirmPassword);
                }}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                className="p-1"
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
            {confirmPasswordError ? (
              <Animated.Text
                className={`text-xs text-common-error mt-1 ml-1`}
                entering={FadeIn.duration(300)}
              >
                {confirmPasswordError}
              </Animated.Text>
            ) : null}
          </View>
          <Animated.View
            className={"mb-6"}
            entering={FadeInUp.delay(600).duration(800)}
          >
            <Text
              className={`text-sm font-semibold mb-2 ${
                isDark ? "text-dark-text" : "text-light-text"
              }`}
            >
              Password Requirements:
            </Text>
            <Animated.View
              className={`flex-row items-center mb-2`}
              entering={FadeIn.delay(650).duration(500)}
            >
              <View
                className={`w-4 h-4 rounded-lg items-center justify-center mr-2 border border-dark-border ${
                  hasMinLength && ["!border-common-success bg-common-success "]
                }`}
              >
                {hasMinLength ? (
                  <Check size={12} color={Colors.common.white} />
                ) : (
                  <AlertCircle
                    size={12}
                    color={isDark ? Colors.dark.border : Colors.light.border}
                  />
                )}
              </View>
              <Text
                className={`text-sm ${hasMinLength && "text-common-success"} ${
                  isDark
                    ? "text-dark-secondary-text"
                    : "text-light-secondary-text"
                }`}
              >
                Minimum 8 characters
              </Text>
            </Animated.View>
            <Animated.View
              className={`flex-row items-center mb-2`}
              entering={FadeIn.delay(700).duration(500)}
            >
              <View
                className={`w-4 h-4 rounded-lg items-center justify-center mr-2 border border-dark-border ${
                  hasUpperCase && ["!border-common-success bg-common-success "]
                }`}
              >
                {hasUpperCase ? (
                  <Check size={12} color={Colors.common.white} />
                ) : (
                  <AlertCircle
                    size={12}
                    color={isDark ? Colors.dark.border : Colors.light.border}
                  />
                )}
              </View>
              <Text
                className={`text-sm ${hasUpperCase && "text-common-success"} ${
                  isDark
                    ? "text-dark-secondary-text"
                    : "text-light-secondary-text"
                }`}
              >
                At least one uppercase letter
              </Text>
            </Animated.View>
            <Animated.View
              className={`flex-row items-center mb-2`}
              entering={FadeIn.delay(750).duration(500)}
            >
              <View
                className={`w-4 h-4 rounded-lg items-center justify-center mr-2 border border-dark-border ${
                  hasNumber && ["!border-common-success bg-common-success "]
                }`}
              >
                {hasNumber ? (
                  <Check size={12} color={Colors.common.white} />
                ) : (
                  <AlertCircle
                    size={12}
                    color={isDark ? Colors.dark.border : Colors.light.border}
                  />
                )}
              </View>
              <Text
                className={`text-sm ${hasNumber && "text-common-success"} ${
                  isDark
                    ? "text-dark-secondary-text"
                    : "text-light-secondary-text"
                }`}
              >
                At least one number
              </Text>
            </Animated.View>
            <Animated.View
              className={`flex-row items-center mb-2`}
              entering={FadeIn.delay(800).duration(500)}
            >
              <View
                className={`w-4 h-4 rounded-lg items-center justify-center mr-2 border border-dark-border ${
                  passwordsMatch && [
                    "!border-common-success bg-common-success ",
                  ]
                }`}
              >
                {passwordsMatch ? (
                  <Check size={12} color={Colors.common.white} />
                ) : (
                  <AlertCircle
                    size={12}
                    color={isDark ? Colors.dark.border : Colors.light.border}
                  />
                )}
              </View>
              <Text
                className={`text-sm ${
                  passwordsMatch && "text-common-success"
                } ${
                  isDark
                    ? "text-dark-secondary-text"
                    : "text-light-secondary-text"
                }`}
              >
                Passwords match
              </Text>
            </Animated.View>
          </Animated.View>
          <Animated.View
            entering={FadeInUp.delay(850).duration(800).springify()}
          >
            <AnimatedPressable
              className={`h-16 rounded-xl items-center justify-center mb-6 `}
              style={buttonStyle}
              onPress={handleSignup}
              disabled={isLoading}
              entering={FadeInUp.delay(850).duration(800).springify()}
              onPressIn={() => {
                buttonScale.value = withTiming(0.95, { duration: 100 });
              }}
              onPressOut={() => {
                buttonScale.value = withTiming(1, { duration: 100 });
              }}
            >
              <Text className="text-common-white text-lg font-semibold">
                {isLoading ? "Creating Account..." : "Create Account"}
              </Text>
            </AnimatedPressable>
          </Animated.View>

          <OrDivider delay={900} />

          <Animated.View
            className={`w-full mb-6`}
            entering={FadeInUp.delay(950).duration(800).springify()}
          >
            <SocialAuthButton
              provider="google"
              onPress={() => handleSocialSignup("google")}
              delay={850}
            />
            <SocialAuthButton
              provider="facebook"
              onPress={() => handleSocialSignup("facebook")}
              delay={900}
            />
            {Platform.OS === "ios" && (
              <SocialAuthButton
                provider="apple"
                onPress={() => handleSocialSignup("apple")}
                delay={950}
              />
            )}
          </Animated.View>
          <Animated.View
            className={`flex-row items-center justify-center mb-20`}
            entering={FadeInUp.delay(1150).duration(800).springify()}
          >
            <Text
              className={`text-base mr-1 ${
                isDark
                  ? "text-dark-secondary-text"
                  : "text-light-secondary-text"
              }`}
            >
              Already have an account?
            </Text>
            <TouchableOpacity onPress={navigateToLogin}>
              <Text className={`text-base text-primary font-semibold`}>
                Sign in
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
