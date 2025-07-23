import React, { useState, useRef } from "react";
import {
    View,
    Text,
    TextInput,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    Alert,
    TouchableOpacity,
    Animated,
    Easing,
    Dimensions,
} from "react-native";
import { useTheme } from "../../../context/ThemeContext";
import Colors from "@/constants/Colors";
import Button from "@/components/ui/Button";
import Header from "@/components/layout/Header";
import { router } from "expo-router";
import { ArrowLeft, Send, CheckCircle, Heart } from "lucide-react-native";
import { contactUSApi } from "@/api/contact";
import ConfirmDialog from "../../../components/ui/ConfirmDialog";

export default function ContactUsScreen(): React.ReactNode {
    const { isDark } = useTheme();
    const theme = isDark ? Colors.dark : Colors.light;
    const { width } = Dimensions.get('window');

    const [form, setForm] = useState({
        name: "",
        email: "",
        subject: "",
        message: "",
    });

    const [focusedField, setFocusedField] = useState<string | null>(null);
    const [errors, setErrors] = useState<{ [key: string]: boolean }>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showThankYou, setShowThankYou] = useState(false);
    const [showSendConfirm, setShowSendConfirm] = useState(false);

    // Animation values
    const fadeAnim = useRef(new Animated.Value(1)).current;
    const slideAnim = useRef(new Animated.Value(0)).current;
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const heartAnim = useRef(new Animated.Value(0)).current;
    const checkAnim = useRef(new Animated.Value(0)).current;
    const buttonScale = useRef(new Animated.Value(1)).current;

    const handleChange = (key: keyof typeof form, value: string) => {
        setForm({ ...form, [key]: value });
        // Clear error when user starts typing
        if (errors[key]) {
            setErrors({ ...errors, [key]: false });
        }
    };

    const validateForm = () => {
        const newErrors: { [key: string]: boolean } = {};
        if (!form.name.trim()) newErrors.name = true;
        if (!form.email.trim()) newErrors.email = true;
        if (!form.message.trim()) newErrors.message = true;

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const animateButton = () => {
        Animated.sequence([
            Animated.timing(buttonScale, {
                toValue: 0.95,
                duration: 100,
                useNativeDriver: true,
            }),
            Animated.timing(buttonScale, {
                toValue: 1,
                duration: 100,
                useNativeDriver: true,
            }),
        ]).start();
    };

    const showThankYouAnimation = () => {
        setShowThankYou(true);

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
            // Thank you page animations
            Animated.sequence([
                Animated.timing(checkAnim, {
                    toValue: 1,
                    duration: 500,
                    easing: Easing.elastic(1.2),
                    useNativeDriver: true,
                }),
                Animated.timing(heartAnim, {
                    toValue: 1,
                    duration: 800,
                    easing: Easing.elastic(1),
                    useNativeDriver: true,
                }),
            ]).start();
        });

        // Auto navigate back after 3 seconds
        setTimeout(() => {
            router.back();
        }, 3000);
    };

    const handleSubmit = async () => {
        if (!validateForm()) {
            Alert.alert("Error", "Please fill in all required fields.");
            return;
        }

        animateButton();
        setIsSubmitting(true);

        try {
            const response = await contactUSApi(
                form.name,
                form.email,
                form.subject,
                form.message
            );

            if (response.status === "success") {
                setForm({ name: "", email: "", subject: "", message: "" });
                showThankYouAnimation();
            }
        } catch (error) {
            console.error("Contact Us error:", error);
            Alert.alert("Error", "Failed to send your message. Please try again later.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderThankYouPage = () => (
        <View style={{
            flex: 1,
            backgroundColor: theme.background,
            justifyContent: 'center',
            alignItems: 'center',
            paddingHorizontal: 40,
        }}>
            <Animated.View style={{
                alignItems: 'center',
                transform: [{
                    scale: checkAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, 1],
                    }),
                }],
            }}>
                <View style={{
                    width: 120,
                    height: 120,
                    borderRadius: 60,
                    backgroundColor: Colors.primary,
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginBottom: 30,
                }}>
                    <CheckCircle size={60} color={Colors.common.white} />
                </View>
            </Animated.View>

            <Animated.View style={{
                alignItems: 'center',
                opacity: checkAnim,
            }}>
                <Text style={{
                    fontSize: 28,
                    fontWeight: 'bold',
                    color: theme.text,
                    textAlign: 'center',
                    marginBottom: 15,
                }}>
                    Thank You!
                </Text>
                <Text style={{
                    fontSize: 16,
                    color: theme.secondaryText,
                    textAlign: 'center',
                    lineHeight: 24,
                    marginBottom: 20,
                }}>
                    Your message has been sent successfully. We'll get back to you as soon as possible.
                </Text>
            </Animated.View>

            <Animated.View style={{
                transform: [{
                    scale: heartAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, 1],
                    }),
                }],
            }}>
                <Heart size={40} color={Colors.common.error} fill={Colors.common.error} />
            </Animated.View>

            <Animated.View style={{
                position: 'absolute',
                bottom: 60,
                opacity: heartAnim,
            }}>
                <Text style={{
                    fontSize: 14,
                    color: theme.secondaryText,
                    textAlign: 'center',
                }}>
                    Redirecting you back...
                </Text>
            </Animated.View>
        </View>
    );

    if (showThankYou) {
        return renderThankYouPage();
    }

    return (
        <Animated.View style={{
            flex: 1,
            opacity: fadeAnim,
            transform: [{ translateX: slideAnim }],
        }}>
            <KeyboardAvoidingView
                style={{ flex: 1, backgroundColor: theme.background }}
                behavior={Platform.OS === "ios" ? "padding" : undefined}
            >
                <View className="px-6 pt-8 pb-4 border-b" style={{
                    backgroundColor: theme.card,
                    borderBottomColor: theme.border,
                }}>
                    <View className="flex-row items-center mb-4">
                        <TouchableOpacity
                            onPress={() => router.back()}
                            className="w-10 h-10 rounded-full justify-center items-center mr-3"
                            style={{ backgroundColor: theme.inputBackground }}
                        >
                            <ArrowLeft
                                size={24}
                                color={theme.text}
                            />
                        </TouchableOpacity>
                        <Text className="text-2xl font-bold" style={{
                            color: theme.text,
                            fontFamily: 'Poppins-Bold'
                        }}>
                            Contact Us
                        </Text>
                    </View>
                </View>
                <ScrollView
                    contentContainerStyle={{
                        padding: 20,
                        paddingBottom: 40,
                    }}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={{ gap: 16 }}>
                        <Text style={{ color: theme.text, fontSize: 24, fontWeight: "bold" }}>
                            Get in Touch
                        </Text>
                        <Text style={{ color: theme.secondaryText, fontSize: 14 }}>
                            We'd love to hear from you. Send us your questions, feedback, or suggestions.
                        </Text>

                        {[
                            { label: "Name", key: "name", required: true },
                            { label: "Email", key: "email", required: true },
                            { label: "Subject", key: "subject", required: false },
                        ].map(({ label, key, required }) => (
                            <View key={key}>
                                <Text style={{ color: theme.text, marginBottom: 4 }}>
                                    {label} {required && <Text style={{ color: Colors.common.error }}>*</Text>}
                                </Text>
                                <Animated.View>
                                    <TextInput
                                        value={form[key as keyof typeof form]}
                                        onChangeText={(value) => handleChange(key as keyof typeof form, value)}
                                        onFocus={() => setFocusedField(key)}
                                        onBlur={() => setFocusedField(null)}
                                        style={{
                                            backgroundColor: theme.inputBackground,
                                            color: theme.text,
                                            borderRadius: 8,
                                            padding: 12,
                                            borderWidth: 2,
                                            borderColor: errors[key]
                                                ? Colors.common.error
                                                : focusedField === key
                                                    ? Colors.primary
                                                    : theme.border,
                                            shadowColor: focusedField === key ? Colors.primary : 'transparent',
                                            shadowOffset: { width: 0, height: 0 },
                                            shadowOpacity: 0.3,
                                            shadowRadius: 8,
                                            elevation: focusedField === key ? 4 : 0,
                                        }}
                                        placeholder={label}
                                        placeholderTextColor={theme.secondaryText}
                                        keyboardType={key === "email" ? "email-address" : "default"}
                                    />
                                </Animated.View>
                                {errors[key] && (
                                    <Text style={{
                                        color: Colors.common.error,
                                        fontSize: 12,
                                        marginTop: 4,
                                        marginLeft: 4,
                                    }}>
                                        This field is required
                                    </Text>
                                )}
                            </View>
                        ))}

                        <View>
                            <Text style={{ color: theme.text, marginBottom: 4 }}>
                                Message <Text style={{ color: Colors.common.error }}>*</Text>
                            </Text>
                            <Animated.View>
                                <TextInput
                                    value={form.message}
                                    onChangeText={(value) => handleChange("message", value)}
                                    onFocus={() => setFocusedField("message")}
                                    onBlur={() => setFocusedField(null)}
                                    style={{
                                        backgroundColor: theme.inputBackground,
                                        color: theme.text,
                                        borderRadius: 8,
                                        padding: 12,
                                        borderWidth: 2,
                                        borderColor: errors.message
                                            ? Colors.common.error
                                            : focusedField === "message"
                                                ? Colors.primary
                                                : theme.border,
                                        height: 120,
                                        textAlignVertical: "top",
                                        shadowColor: focusedField === "message" ? Colors.primary : 'transparent',
                                        shadowOffset: { width: 0, height: 0 },
                                        shadowOpacity: 0.3,
                                        shadowRadius: 8,
                                        elevation: focusedField === "message" ? 4 : 0,
                                    }}
                                    placeholder="Type your message here..."
                                    placeholderTextColor={theme.secondaryText}
                                    multiline
                                    numberOfLines={5}
                                />
                            </Animated.View>
                            {errors.message && (
                                <Text style={{
                                    color: Colors.common.error,
                                    fontSize: 12,
                                    marginTop: 4,
                                    marginLeft: 4,
                                }}>
                                    This field is required
                                </Text>
                            )}
                        </View>

                        <Animated.View style={{
                            transform: [{ scale: buttonScale }],
                        }}>
                            <TouchableOpacity
                                style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    paddingVertical: 16,
                                    borderRadius: 12,
                                    marginBottom: 32,
                                    backgroundColor: Colors.primary,
                                    opacity: isSubmitting ? 0.7 : 1,
                                    shadowColor: Colors.primary,
                                    shadowOffset: { width: 0, height: 4 },
                                    shadowOpacity: 0.3,
                                    shadowRadius: 8,
                                    elevation: 8,
                                }}
                                onPress={() => setShowSendConfirm(true)}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? (
                                    <Text style={{
                                        color: Colors.common.white,
                                        fontWeight: 'bold',
                                        fontSize: 18,
                                    }}>
                                        Sending...
                                    </Text>
                                ) : (
                                    <>
                                        <Send size={20} color={Colors.common.white} />
                                        <Text style={{
                                            color: Colors.common.white,
                                            fontWeight: 'bold',
                                            fontSize: 18,
                                            marginLeft: 8,
                                        }}>
                                            Send Message
                                        </Text>
                                    </>
                                )}
                            </TouchableOpacity>
                        </Animated.View>
                    </View>
                </ScrollView>
                {/* ConfirmDialog for send message confirmation */}
                <ConfirmDialog
                    visible={showSendConfirm}
                    title="Send Message?"
                    description="Are you sure you want to send this message to our support team?"
                    iconType="default"
                    confirmLabel="Send"
                    cancelLabel="Cancel"
                    onConfirm={async () => {
                        setShowSendConfirm(false);
                        await handleSubmit();
                    }}
                    onCancel={() => setShowSendConfirm(false)}
                    loading={isSubmitting}
                />
            </KeyboardAvoidingView>
        </Animated.View>
    );
}
