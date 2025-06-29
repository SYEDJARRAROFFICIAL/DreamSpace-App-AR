import React, { useState, useEffect } from "react";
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
    StyleSheet
} from "react-native";
import { Eye, EyeOff, Lock, CheckCircle, XCircle, ArrowLeft } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import Button from "../../components/ui/Button";
import { router } from "expo-router";

export default function ChangePasswordScreen() {
    const { isDark } = useTheme();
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
    const strengthAnim = React.useRef(new Animated.Value(0)).current;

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
    };

    const handleSubmit = () => {
        // Check if all validations pass
        const allValid = Object.values(validation).every(valid => valid);

        if (!allValid) {
            Alert.alert(
                "Password Requirements Not Met",
                "Please ensure your new password meets all the requirements and matches the confirmation."
            );
            return;
        }

        // Submit logic here
        Alert.alert("Success", "Your password has been changed successfully!");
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

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            className="flex-1"
        >
            {/* Header - Integrated from settings */}
            <View className="px-6 pt-8 pb-4 border-b" style={{
                backgroundColor: cardBgColor,
                borderBottomColor: borderColor
            }}>
                <View className="flex-row items-center mb-4">
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="w-10 h-10 rounded-full justify-center items-center mr-3"
                        style={{ backgroundColor: inputBgColor }}
                    >
                        <ArrowLeft
                            size={24}
                            color={textColor}
                        />
                    </TouchableOpacity>
                    <Text className="text-2xl font-bold" style={{
                        color: textColor,
                        fontFamily: 'Poppins-Bold'
                    }}>
                        Change Password
                    </Text>
                </View>
            </View>

            <ScrollView
                className="flex-1"
                contentContainerStyle={{ paddingBottom: 60 }}
                keyboardShouldPersistTaps="handled"
                style={{ backgroundColor: isDark ? Colors.dark.background : Colors.light.background }}
            >
                <View className="px-6 py-8">
                    {/* Current Password */}
                    <View className="mb-8">
                        <Text className="text-base font-medium mb-3" style={{ color: textColor }}>
                            Current Password
                        </Text>
                        <View className="flex-row items-center rounded-xl px-4 border" style={{
                            backgroundColor: inputBgColor,
                            borderColor: borderColor,
                            height: 56
                        }}>
                            <TextInput
                                className="flex-1 text-base"
                                placeholder="Enter current password"
                                placeholderTextColor={secondaryTextColor}
                                secureTextEntry={!passwordVisible.current}
                                value={formData.currentPassword}
                                onChangeText={(text) => handleChange("currentPassword", text)}
                                autoCapitalize="none"
                                style={{ color: textColor, height: 56 }}
                            />
                            <TouchableOpacity
                                onPress={() => togglePasswordVisibility("current")}
                                className="p-2"
                            >
                                {passwordVisible.current ? (
                                    <EyeOff size={24} color={secondaryTextColor} />
                                ) : (
                                    <Eye size={24} color={secondaryTextColor} />
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* New Password */}
                    <View className="mb-8">
                        <Text className="text-base font-medium mb-3" style={{ color: textColor }}>
                            New Password
                        </Text>
                        <View className="flex-row items-center rounded-xl px-4 border" style={{
                            backgroundColor: inputBgColor,
                            borderColor: borderColor,
                            height: 56
                        }}>
                            <TextInput
                                className="flex-1 text-base"
                                placeholder="Create new password"
                                placeholderTextColor={secondaryTextColor}
                                secureTextEntry={!passwordVisible.new}
                                value={formData.newPassword}
                                onChangeText={(text) => handleChange("newPassword", text)}
                                autoCapitalize="none"
                                style={{ color: textColor, height: 56 }}
                            />
                            <TouchableOpacity
                                onPress={() => togglePasswordVisibility("new")}
                                className="p-2"
                            >
                                {passwordVisible.new ? (
                                    <EyeOff size={24} color={secondaryTextColor} />
                                ) : (
                                    <Eye size={24} color={secondaryTextColor} />
                                )}
                            </TouchableOpacity>
                        </View>

                        {/* Password Strength Meter */}
                        <View className="mt-6">
                            <View className="flex-row justify-between mb-2">
                                <Text className="text-sm font-medium" style={{ color: secondaryTextColor }}>
                                    Password Strength
                                </Text>
                                <Text style={{
                                    color: passwordStrength < 40 ? Colors.common.error :
                                        passwordStrength < 80 ? Colors.common.warning :
                                            Colors.common.success,
                                    fontWeight: 'bold'
                                }} className="text-sm">
                                    {passwordStrength < 40 ? "Weak" : passwordStrength < 80 ? "Medium" : "Strong"}
                                </Text>
                            </View>
                            <View className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: strengthMeterBg }}>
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

                        {/* Improved Password Requirements */}
                        <View className="mt-7">
                            <Text className="text-base font-semibold mb-4" style={{ color: textColor }}>
                                Password Requirements:
                            </Text>

                            <View className="flex-row flex-wrap justify-between">
                                {passwordRequirements.map((req) => (
                                    <View
                                        key={req.key}
                                        className="flex-row items-center w-[48%] mb-4"
                                    >
                                        {req.valid ? (
                                            <CheckCircle size={18} color={Colors.common.success} className="mr-2" />
                                        ) : (
                                            <XCircle size={18} color={Colors.common.error} className="mr-2" />
                                        )}
                                        <Text
                                            className="text-sm flex-1"
                                            style={{
                                                color: req.valid ? Colors.common.success : secondaryTextColor,
                                                fontWeight: req.valid ? '500' : '400'
                                            }}
                                        >
                                            {req.text}
                                        </Text>
                                    </View>
                                ))}
                            </View>
                        </View>
                    </View>

                    {/* Confirm New Password */}
                    <View className="mb-10">
                        <Text className="text-base font-medium mb-3" style={{ color: textColor }}>
                            Confirm New Password
                        </Text>
                        <View className="flex-row items-center rounded-xl px-4 border" style={{
                            backgroundColor: inputBgColor,
                            borderColor: borderColor,
                            height: 56
                        }}>
                            <TextInput
                                className="flex-1 text-base"
                                placeholder="Confirm your new password"
                                placeholderTextColor={secondaryTextColor}
                                secureTextEntry={!passwordVisible.confirm}
                                value={formData.confirmPassword}
                                onChangeText={(text) => handleChange("confirmPassword", text)}
                                autoCapitalize="none"
                                style={{ color: textColor, height: 56 }}
                            />
                            <TouchableOpacity
                                onPress={() => togglePasswordVisibility("confirm")}
                                className="p-2"
                            >
                                {passwordVisible.confirm ? (
                                    <EyeOff size={24} color={secondaryTextColor} />
                                ) : (
                                    <Eye size={24} color={secondaryTextColor} />
                                )}
                            </TouchableOpacity>
                        </View>

                        {/* Password Match Indicator */}
                        {formData.confirmPassword.length > 0 && (
                            <View className="mt-4 flex-row items-center">
                                {validation.match ? (
                                    <CheckCircle size={18} color={Colors.common.success} className="mr-2" />
                                ) : (
                                    <XCircle size={18} color={Colors.common.error} className="mr-2" />
                                )}
                                <Text style={{
                                    color: validation.match ? Colors.common.success : Colors.common.error,
                                    fontWeight: '500'
                                }} className="text-sm">
                                    {validation.match ? "Passwords match" : "Passwords do not match"}
                                </Text>
                            </View>
                        )}
                    </View>

                    <Button
                        title="Update Password"
                        onPress={handleSubmit}
                        className="py-5 rounded-xl font-bold text-base"
                        disabled={!Object.values(validation).every(valid => valid)}
                    />
                </View>

                {/* Spacer when keyboard is visible */}
                {isKeyboardVisible && <View className="h-40" />}
            </ScrollView>
        </KeyboardAvoidingView>
    );
}