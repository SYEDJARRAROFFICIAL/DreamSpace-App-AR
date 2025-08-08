import React, { useState, useEffect, useRef } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Animated,
    Alert,
    KeyboardAvoidingView,
    Platform,
    Keyboard,
    StyleSheet,
    Dimensions,
    Easing,
} from "react-native";
import { Eye, EyeOff, Lock, CheckCircle, XCircle, ArrowLeft, Shield, Heart } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import Button from "../../components/ui/Button";
import Loader from "../../components/ui/Loader";
import { router } from "expo-router";
import { useAuthStore } from "@/store/authStore";
import { getKeyboardAvoidingProps } from "@/utils/platformStyles";

export default function ChangePasswordScreen() {
    const { isDark } = useTheme();
    const { width } = Dimensions.get('window');

    const [formData, setFormData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });
    const [passwordVisible, setPasswordVisible] = useState({
        current: false,
        new: false,
        confirm: false
    });
    const [passwordStrength, setPasswordStrength] = useState(0);
    const [validation, setValidation] = useState({
        length: false,
        uppercase: false,
        lowercase: false,
        number: false,
        special: false,
        match: false
    });
    const [isKeyboardVisible, setKeyboardVisible] = useState(false);
    const [focusedField, setFocusedField] = useState<string | null>(null);
    const [errors, setErrors] = useState({
        currentPassword: false,
        newPassword: false,
        confirmPassword: false
    });
    const [showSuccess, setShowSuccess] = useState(false);

    const { changePassword, isLoading } = useAuthStore();

    // Animation refs
    const strengthAnim = useRef(new Animated.Value(0)).current;
    const fadeAnim = useRef(new Animated.Value(1)).current;
    const slideAnim = useRef(new Animated.Value(0)).current;
    const successCheckAnim = useRef(new Animated.Value(0)).current;
    const successHeartAnim = useRef(new Animated.Value(0)).current;
    const shieldAnim = useRef(new Animated.Value(0)).current;

    // Theme colors
    const textColor = isDark ? Colors.dark.text : Colors.light.text;
    const secondaryTextColor = isDark ? Colors.dark.secondaryText : Colors.light.secondaryText;
    const cardBgColor = isDark ? Colors.dark.card : Colors.light.card;
    const borderColor = isDark ? Colors.dark.border : Colors.light.border;
    const inputBgColor = isDark ? Colors.dark.inputBackground : Colors.light.inputBackground;
    const strengthMeterBg = isDark ? Colors.dark.skeleton : Colors.light.skeleton;

    useEffect(() => {
        const keyboardDidShowListener = Keyboard.addListener(
            'keyboardDidShow',
            () => setKeyboardVisible(true)
        );
        const keyboardDidHideListener = Keyboard.addListener(
            'keyboardDidHide',
            () => setKeyboardVisible(false)
        );

        return () => {
            keyboardDidShowListener.remove();
            keyboardDidHideListener.remove();
        };
    }, []);

    useEffect(() => {
        // Validate new password
        const newPassword = formData.newPassword;
        const validations = {
            length: newPassword.length >= 8,
            uppercase: /[A-Z]/.test(newPassword),
            lowercase: /[a-z]/.test(newPassword),
            number: /\d/.test(newPassword),
            special: /[!@#$%^&*(),.?":{}|<>]/.test(newPassword),
            match: newPassword === formData.confirmPassword && newPassword.length > 0
        };

        setValidation(validations);

        // Calculate password strength (0-100)
        let strength = 0;
        Object.values(validations).forEach((valid, index) => {
            if (index < 5 && valid) strength += 20;
        });
        setPasswordStrength(strength);

        // Animate strength meter
        Animated.timing(strengthAnim, {
            toValue: strength,
            duration: 300,
            useNativeDriver: false
        }).start();
    }, [formData.newPassword, formData.confirmPassword]);

    const togglePasswordVisibility = (field: keyof typeof passwordVisible) => {
        setPasswordVisible({
            ...passwordVisible,
            [field]: !passwordVisible[field]
        });
    };

    const handleChange = (field: keyof typeof formData, value: string) => {
        setFormData({
            ...formData,
            [field]: value
        });

        // Clear error when user starts typing
        if (errors[field as keyof typeof errors]) {
            setErrors({
                ...errors,
                [field]: false
            });
        }
    };

    const validateForm = () => {
        const newErrors = {
            currentPassword: formData.currentPassword.length === 0,
            newPassword: !Object.values(validation).slice(0, 5).every(valid => valid),
            confirmPassword: !validation.match
        };

        setErrors(newErrors);
        return !Object.values(newErrors).some(error => error);
    };

    const showSuccessAnimation = () => {
        setShowSuccess(true);

        // Form slide out animation
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            }),
            Animated.timing(slideAnim, {
                toValue: -width,
                duration: 300,
                easing: Easing.out(Easing.quad),
                useNativeDriver: true,
            }),
        ]).start(() => {
            // Success page animations
            Animated.sequence([
                Animated.timing(successCheckAnim, {
                    toValue: 1,
                    duration: 600,
                    easing: Easing.elastic(1.2),
                    useNativeDriver: true,
                }),
                Animated.timing(shieldAnim, {
                    toValue: 1,
                    duration: 500,
                    easing: Easing.elastic(1),
                    useNativeDriver: true,
                }),
                Animated.timing(successHeartAnim, {
                    toValue: 1,
                    duration: 800,
                    easing: Easing.elastic(1),
                    useNativeDriver: true,
                }),
            ]).start();
        });

        // Auto navigate back after 4 seconds
        setTimeout(() => {
            router.back();
        }, 4000);
    };

    const handleSubmit = async () => {
        if (!validateForm()) {
            Alert.alert(
                "Please Fix Errors",
                "Please fill in all fields correctly before proceeding."
            );
            return;
        }

        // Debug logging to check the values
        console.log("Form data before submit:", {
            currentPassword: formData.currentPassword,
            newPassword: formData.newPassword,
            confirmPassword: formData.confirmPassword
        });

        // Additional validation to ensure we have both passwords
        if (!formData.currentPassword || !formData.newPassword) {
            Alert.alert("Error", "Please fill in both current and new passwords.");
            return;
        }

        try {
            const response = await changePassword(
                formData.currentPassword,
                formData.newPassword
            );

            console.log("Password change response:", response);

            if (response.success) {
                setFormData({ currentPassword: "", newPassword: "", confirmPassword: "" });
                showSuccessAnimation();
            } else {
                // Handle specific error messages from the API
                const errorMessage = response.error || "Failed to change password. Please try again.";
                Alert.alert("Error", errorMessage);
            }
        } catch (error: any) {
            console.error("Password change error:", error);
            const errorMessage = error?.message || "Failed to change password. Please try again.";
            Alert.alert("Error", errorMessage);
        }
    };

    const getBorderColor = (field: keyof typeof errors) => {
        if (errors[field]) return Colors.common.error;
        if (focusedField === field) return Colors.primary;
        return borderColor;
    };

    const strengthColor = passwordStrength < 40 ? Colors.common.error :
        passwordStrength < 80 ? Colors.common.warning :
            Colors.common.success;

    // Password requirements array for improved UI
    const passwordRequirements = [
        { key: 'length', text: 'At least 8 characters', valid: validation.length },
        { key: 'uppercase', text: 'One uppercase letter (A-Z)', valid: validation.uppercase },
        { key: 'lowercase', text: 'One lowercase letter (a-z)', valid: validation.lowercase },
        { key: 'number', text: 'One number (0-9)', valid: validation.number },
        { key: 'special', text: 'One special character', valid: validation.special },
    ];

    const renderSuccessPage = () => (
        <View style={{
            flex: 1,
            backgroundColor: isDark ? Colors.dark.background : Colors.light.background,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 40,
        }}>
            <Animated.View style={{
                alignItems: 'center',
                transform: [{
                    scale: successCheckAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, 1],
                    }),
                }],
            }}>
                <View style={{
                    width: 130,
                    height: 130,
                    borderRadius: 65,
                    backgroundColor: Colors.primary,
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginBottom: 20,
                    shadowColor: Colors.primary,
                    shadowOffset: { width: 0, height: 8 },
                    shadowOpacity: 0.3,
                    shadowRadius: 15,
                    elevation: 8,
                }}>
                    <CheckCircle size={70} color={Colors.common.white} />
                </View>
            </Animated.View>

            <Animated.View style={{
                alignItems: 'center',
                transform: [{
                    scale: shieldAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, 1],
                    }),
                }],
                marginBottom: 30,
            }}>
                <View style={{
                    width: 60,
                    height: 60,
                    borderRadius: 30,
                    backgroundColor: `${Colors.common.success}20`,
                    justifyContent: 'center',
                    alignItems: 'center',
                }}>
                    <Shield size={30} color={Colors.common.success} />
                </View>
            </Animated.View>

            <Animated.View style={{
                alignItems: 'center',
                opacity: successCheckAnim,
            }}>
                <Text style={{
                    fontSize: 32,
                    fontWeight: 'bold',
                    color: isDark ? Colors.dark.text : Colors.light.text,
                    textAlign: 'center',
                    marginBottom: 15,
                }}>
                    Password Updated!
                </Text>
                <Text style={{
                    fontSize: 18,
                    color: isDark ? Colors.dark.secondaryText : Colors.light.secondaryText,
                    textAlign: 'center',
                    lineHeight: 26,
                    marginBottom: 25,
                }}>
                    Your password has been changed successfully.
                </Text>
                <Text style={{
                    fontSize: 16,
                    color: isDark ? Colors.dark.secondaryText : Colors.light.secondaryText,
                    textAlign: 'center',
                    lineHeight: 24,
                    marginBottom: 30,
                }}>
                    Your account is now more secure with your new password.
                </Text>
            </Animated.View>

            <Animated.View style={{
                transform: [{
                    scale: successHeartAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, 1],
                    }),
                }],
                marginBottom: 40,
            }}>
                <Heart size={45} color={Colors.common.error} fill={Colors.common.error} />
            </Animated.View>

            <Animated.View style={{
                opacity: successHeartAnim,
                alignItems: 'center',
            }}>
                <View style={{
                    backgroundColor: isDark ? Colors.dark.card : Colors.light.card,
                    paddingHorizontal: 20,
                    paddingVertical: 12,
                    borderRadius: 25,
                    borderWidth: 1,
                    borderColor: `${Colors.primary}30`,
                }}>
                    <Text style={{
                        fontSize: 14,
                        color: Colors.primary,
                        fontWeight: '600',
                        textAlign: 'center',
                    }}>
                        🔒 Account Security Enhanced
                    </Text>
                </View>

                <Text style={{
                    fontSize: 14,
                    color: isDark ? Colors.dark.secondaryText : Colors.light.secondaryText,
                    textAlign: 'center',
                    marginTop: 20,
                }}>
                    Redirecting you back...
                </Text>
            </Animated.View>
        </View>
    );

    if (showSuccess) {
        return renderSuccessPage();
    }

    return (
        <Animated.View style={{
            flex: 1,
            opacity: fadeAnim,
            transform: [{ translateX: slideAnim }],
        }}>
            <KeyboardAvoidingView
                {...getKeyboardAvoidingProps()}
                className="flex-1"
            >
                {/* Enhanced Header */}
                <View className="px-6 pt-12 pb-6 border-b" style={{
                    backgroundColor: cardBgColor,
                    borderBottomColor: borderColor,
                    shadowColor: isDark ? Colors.dark.text : Colors.light.text,
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.1,
                    shadowRadius: 3,
                    elevation: 2
                }}>
                    <View className="flex-row items-center mb-2">
                        <TouchableOpacity
                            onPress={() => router.back()}
                            className="w-12 h-12 rounded-2xl justify-center items-center mr-4"
                            style={{
                                backgroundColor: inputBgColor,
                                borderWidth: 1,
                                borderColor: borderColor
                            }}
                            activeOpacity={0.7}
                        >
                            <ArrowLeft
                                size={24}
                                color={textColor}
                            />
                        </TouchableOpacity>
                        <View className="flex-1">
                            <Text className="text-2xl font-bold" style={{
                                color: textColor,
                                fontFamily: 'Poppins-Bold'
                            }}>
                                Change Password
                            </Text>
                            <Text className="text-sm mt-1" style={{ color: secondaryTextColor }}>
                                Update your account password
                            </Text>
                        </View>
                    </View>
                </View>

                <ScrollView
                    className="flex-1"
                    contentContainerStyle={{ paddingBottom: 100 }}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                    style={{ backgroundColor: isDark ? Colors.dark.background : Colors.light.background }}
                >
                    <View className="px-6 py-6">
                        {/* Info Card */}
                        <View className="mb-8 p-5 rounded-2xl" style={{
                            backgroundColor: isDark ? Colors.dark.card : Colors.light.card,
                            borderWidth: 1,
                            borderColor: isDark ? Colors.dark.border : Colors.light.border
                        }}>
                            <Text className="text-sm font-medium mb-2" style={{ color: Colors.primary }}>
                                Security Notice
                            </Text>
                            <Text className="text-sm leading-5" style={{ color: secondaryTextColor }}>
                                Choose a strong password that you haven't used elsewhere. For your security, we'll log you out of all devices after changing your password.
                            </Text>
                        </View>
                        {/* Current Password */}
                        <View className="mb-6">
                            <Text className="text-base font-semibold mb-3" style={{ color: textColor }}>
                                Current Password
                            </Text>
                            <View className="flex-row items-center rounded-2xl px-4 border-2 transition-all duration-200" style={{
                                backgroundColor: inputBgColor,
                                borderColor: getBorderColor('currentPassword'),
                                height: 58,
                                shadowColor: focusedField === 'currentPassword' ? Colors.primary : 'transparent',
                                shadowOffset: { width: 0, height: 0 },
                                shadowOpacity: 0.1,
                                shadowRadius: 8,
                                elevation: focusedField === 'currentPassword' ? 3 : 0
                            }}>
                                <TextInput
                                    className="flex-1 text-base"
                                    placeholder="Enter your current password"
                                    placeholderTextColor={secondaryTextColor}
                                    secureTextEntry={!passwordVisible.current}
                                    value={formData.currentPassword}
                                    onChangeText={(text) => handleChange("currentPassword", text)}
                                    onFocus={() => setFocusedField('currentPassword')}
                                    onBlur={() => setFocusedField(null)}
                                    autoCapitalize="none"
                                    style={{ color: textColor, height: 58 }}
                                />
                                <TouchableOpacity
                                    onPress={() => togglePasswordVisibility("current")}
                                    className="p-3 -mr-1"
                                    activeOpacity={0.7}
                                >
                                    {passwordVisible.current ? (
                                        <EyeOff size={22} color={secondaryTextColor} />
                                    ) : (
                                        <Eye size={22} color={secondaryTextColor} />
                                    )}
                                </TouchableOpacity>
                            </View>
                            {errors.currentPassword && (
                                <Text className="text-sm mt-2 ml-1" style={{ color: Colors.common.error }}>
                                    Current password is required
                                </Text>
                            )}
                        </View>

                        {/* New Password */}
                        <View className="mb-6">
                            <Text className="text-base font-semibold mb-3" style={{ color: textColor }}>
                                New Password
                            </Text>
                            <View className="flex-row items-center rounded-2xl px-4 border-2 transition-all duration-200" style={{
                                backgroundColor: inputBgColor,
                                borderColor: getBorderColor('newPassword'),
                                height: 58,
                                shadowColor: focusedField === 'newPassword' ? Colors.primary : 'transparent',
                                shadowOffset: { width: 0, height: 0 },
                                shadowOpacity: 0.1,
                                shadowRadius: 8,
                                elevation: focusedField === 'newPassword' ? 3 : 0
                            }}>
                                <TextInput
                                    className="flex-1 text-base"
                                    placeholder="Create a strong new password"
                                    placeholderTextColor={secondaryTextColor}
                                    secureTextEntry={!passwordVisible.new}
                                    value={formData.newPassword}
                                    onChangeText={(text) => handleChange("newPassword", text)}
                                    onFocus={() => setFocusedField('newPassword')}
                                    onBlur={() => setFocusedField(null)}
                                    autoCapitalize="none"
                                    style={{ color: textColor, height: 58 }}
                                />
                                <TouchableOpacity
                                    onPress={() => togglePasswordVisibility("new")}
                                    className="p-3 -mr-1"
                                    activeOpacity={0.7}
                                >
                                    {passwordVisible.new ? (
                                        <EyeOff size={22} color={secondaryTextColor} />
                                    ) : (
                                        <Eye size={22} color={secondaryTextColor} />
                                    )}
                                </TouchableOpacity>
                            </View>
                            {errors.newPassword && (
                                <Text className="text-sm mt-2 ml-1" style={{ color: Colors.common.error }}>
                                    Password must meet all requirements below
                                </Text>
                            )}

                            {/* Password Strength Meter */}
                            {formData.newPassword.length > 0 && (
                                <View className="mt-5">
                                    <View className="flex-row justify-between mb-3">
                                        <Text className="text-sm font-semibold" style={{ color: textColor }}>
                                            Password Strength
                                        </Text>
                                        <View className="px-3 py-1 rounded-full" style={{
                                            backgroundColor: passwordStrength < 40 ? `${Colors.common.error}20` :
                                                passwordStrength < 80 ? `${Colors.common.warning}20` :
                                                    `${Colors.common.success}20`
                                        }}>
                                            <Text style={{
                                                color: passwordStrength < 40 ? Colors.common.error :
                                                    passwordStrength < 80 ? Colors.common.warning :
                                                        Colors.common.success,
                                                fontWeight: '600',
                                                fontSize: 12
                                            }}>
                                                {passwordStrength < 40 ? "Weak" : passwordStrength < 80 ? "Medium" : "Strong"}
                                            </Text>
                                        </View>
                                    </View>
                                    <View className="h-3 rounded-full overflow-hidden" style={{ backgroundColor: strengthMeterBg }}>
                                        <Animated.View
                                            className="h-full rounded-full"
                                            style={{
                                                width: strengthAnim.interpolate({
                                                    inputRange: [0, 100],
                                                    outputRange: ["0%", "100%"]
                                                }),
                                                backgroundColor: strengthColor
                                            }}
                                        />
                                    </View>
                                </View>
                            )}

                            {/* Enhanced Password Requirements */}
                            {formData.newPassword.length > 0 && (
                                <View className="mt-6 p-4 rounded-2xl" style={{
                                    backgroundColor: isDark ? Colors.dark.card : Colors.light.card,
                                    borderWidth: 1,
                                    borderColor: isDark ? Colors.dark.border : Colors.light.border
                                }}>
                                    <Text className="text-base font-semibold mb-4" style={{ color: textColor }}>
                                        Password Requirements
                                    </Text>

                                    <View className="space-y-3">
                                        {passwordRequirements.map((req) => (
                                            <View
                                                key={req.key}
                                                className="flex-row items-center"
                                            >
                                                <View className="w-6 h-6 rounded-full items-center justify-center mr-3" style={{
                                                    backgroundColor: req.valid ? `${Colors.common.success}20` : `${Colors.common.error}15`
                                                }}>
                                                    {req.valid ? (
                                                        <CheckCircle size={16} color={Colors.common.success} />
                                                    ) : (
                                                        <XCircle size={16} color={Colors.common.error} />
                                                    )}
                                                </View>
                                                <Text
                                                    className="text-sm flex-1"
                                                    style={{
                                                        color: req.valid ? Colors.common.success : secondaryTextColor,
                                                        fontWeight: req.valid ? '600' : '400'
                                                    }}
                                                >
                                                    {req.text}
                                                </Text>
                                            </View>
                                        ))}
                                    </View>
                                </View>
                            )}
                        </View>

                        {/* Confirm New Password */}
                        <View className="mb-8">
                            <Text className="text-base font-semibold mb-3" style={{ color: textColor }}>
                                Confirm New Password
                            </Text>
                            <View className="flex-row items-center rounded-2xl px-4 border-2 transition-all duration-200" style={{
                                backgroundColor: inputBgColor,
                                borderColor: getBorderColor('confirmPassword'),
                                height: 58,
                                shadowColor: focusedField === 'confirmPassword' ? Colors.primary : 'transparent',
                                shadowOffset: { width: 0, height: 0 },
                                shadowOpacity: 0.1,
                                shadowRadius: 8,
                                elevation: focusedField === 'confirmPassword' ? 3 : 0
                            }}>
                                <TextInput
                                    className="flex-1 text-base"
                                    placeholder="Re-enter your new password"
                                    placeholderTextColor={secondaryTextColor}
                                    secureTextEntry={!passwordVisible.confirm}
                                    value={formData.confirmPassword}
                                    onChangeText={(text) => handleChange("confirmPassword", text)}
                                    onFocus={() => setFocusedField('confirmPassword')}
                                    onBlur={() => setFocusedField(null)}
                                    autoCapitalize="none"
                                    style={{ color: textColor, height: 58 }}
                                />
                                <TouchableOpacity
                                    onPress={() => togglePasswordVisibility("confirm")}
                                    className="p-3 -mr-1"
                                    activeOpacity={0.7}
                                >
                                    {passwordVisible.confirm ? (
                                        <EyeOff size={22} color={secondaryTextColor} />
                                    ) : (
                                        <Eye size={22} color={secondaryTextColor} />
                                    )}
                                </TouchableOpacity>
                            </View>

                            {/* Enhanced Password Match Indicator */}
                            {formData.confirmPassword.length > 0 && (
                                <View className="mt-4 p-3 rounded-xl flex-row items-center" style={{
                                    backgroundColor: validation.match ? `${Colors.common.success}15` : `${Colors.common.error}15`
                                }}>
                                    <View className="w-6 h-6 rounded-full items-center justify-center mr-3" style={{
                                        backgroundColor: validation.match ? `${Colors.common.success}20` : `${Colors.common.error}20`
                                    }}>
                                        {validation.match ? (
                                            <CheckCircle size={16} color={Colors.common.success} />
                                        ) : (
                                            <XCircle size={16} color={Colors.common.error} />
                                        )}
                                    </View>
                                    <Text style={{
                                        color: validation.match ? Colors.common.success : Colors.common.error,
                                        fontWeight: '600',
                                        fontSize: 14
                                    }}>
                                        {validation.match ? "Passwords match perfectly!" : "Passwords don't match"}
                                    </Text>
                                </View>
                            )}

                            {errors.confirmPassword && !validation.match && (
                                <Text className="text-sm mt-2 ml-1" style={{ color: Colors.common.error }}>
                                    Please ensure passwords match
                                </Text>
                            )}
                        </View>

                        {/* Enhanced Submit Button */}
                        <View className="mt-4">
                            <View style={{
                                shadowColor: Colors.primary,
                                shadowOffset: { width: 0, height: 4 },
                                shadowOpacity: (!Object.values(validation).every(valid => valid) || isLoading) ? 0 : 0.2,
                                shadowRadius: 8,
                                elevation: (!Object.values(validation).every(valid => valid) || isLoading) ? 0 : 4,
                                borderRadius: 16
                            }}>
                                <Button
                                    title={isLoading ? "Updating Password..." : "Update Password"}
                                    onPress={handleSubmit}
                                    className="py-6 rounded-2xl"
                                    disabled={!Object.values(validation).every(valid => valid) || isLoading}
                                />
                            </View>

                            {/* Enhanced Progress indicator */}
                            {isLoading && (
                                <View className="mt-6 p-4 rounded-2xl flex-row items-center justify-center" style={{
                                    backgroundColor: isDark ? Colors.dark.card : Colors.light.card,
                                    borderWidth: 1,
                                    borderColor: Colors.primary + '30'
                                }}>
                                    <Loader size={24} color={Colors.primary} />
                                    <Text className="text-sm ml-3 font-medium" style={{ color: Colors.primary }}>
                                        Updating your password securely...
                                    </Text>
                                </View>
                            )}
                        </View>
                    </View>

                    {/* Spacer when keyboard is visible */}
                    {isKeyboardVisible && <View className="h-40" />}
                </ScrollView>
            </KeyboardAvoidingView>
        </Animated.View>
    );
}