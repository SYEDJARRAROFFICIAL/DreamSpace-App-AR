import React, { useState } from "react";
import {
    View,
    Text,
    TextInput,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    Alert,
    TouchableOpacity,
} from "react-native";
import { useTheme } from "../../../context/ThemeContext";
import Colors from "@/constants/Colors";
import Button from "@/components/ui/Button";
import Header from "@/components/layout/Header";
import { router } from "expo-router";
import { ArrowLeft, Send } from "lucide-react-native";

export default function ContactUsScreen(): React.ReactNode {
    const { isDark } = useTheme();
    const theme = isDark ? Colors.dark : Colors.light;

    const [form, setForm] = useState({
        name: "",
        email: "",
        subject: "",
        message: "",
    });

    const handleChange = (key: keyof typeof form, value: string) => {
        setForm({ ...form, [key]: value });
    };

    const handleSubmit = () => {
        if (!form.name || !form.email || !form.message) {
            Alert.alert("Please fill in all required fields.");
            return;
        }

        // Replace this with real API call
        Alert.alert("Message Sent", "Thank you for contacting us!");
        setForm({ name: "", email: "", subject: "", message: "" });
    };

    return (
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
                            <TextInput
                                value={form[key as keyof typeof form]}
                                onChangeText={(value) => handleChange(key as keyof typeof form, value)}
                                style={{
                                    backgroundColor: theme.inputBackground,
                                    color: theme.text,
                                    borderRadius: 8,
                                    padding: 12,
                                    borderColor: theme.border,
                                    borderWidth: 1,
                                }}
                                placeholder={label}
                                placeholderTextColor={theme.secondaryText}
                                keyboardType={key === "email" ? "email-address" : "default"}
                            />
                        </View>
                    ))}

                    <View>
                        <Text style={{ color: theme.text, marginBottom: 4 }}>
                            Message <Text style={{ color: Colors.common.error }}>*</Text>
                        </Text>
                        <TextInput
                            value={form.message}
                            onChangeText={(value) => handleChange("message", value)}
                            style={{
                                backgroundColor: theme.inputBackground,
                                color: theme.text,
                                borderRadius: 8,
                                padding: 12,
                                borderColor: theme.border,
                                borderWidth: 1,
                                height: 120,
                                textAlignVertical: "top",
                            }}
                            placeholder="Type your message here..."
                            placeholderTextColor={theme.secondaryText}
                            multiline
                            numberOfLines={5}
                        />
                    </View>
                    <TouchableOpacity
                        className={`flex-row items-center justify-center py-4 rounded-xl mb-8 
            ${isDark ? "bg-primary-dark" : "bg-primary-light"}`}
                        onPress={handleSubmit}
                    >
                        <Send size={20} color={Colors.common.white} />
                        <Text className="text-white font-bold text-lg ml-2">
                            Send Message
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}
