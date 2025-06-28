import React from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { ArrowLeft } from "lucide-react-native";
import { useTheme } from "@/context/ThemeContext";
import Colors from "@/constants/Colors";
import { router } from "expo-router";

export default function HelpScreen(): React.ReactNode {
    const { isDark } = useTheme();
    const theme = isDark ? Colors.dark : Colors.light;
    const {
        background: bgColor,
        card: cardBgColor,
        border: borderColor,
        inputBackground: inputBgColor,
        text: textColor,
        secondaryText,
    } = theme;

    return (
        <View style={{ flex: 1, backgroundColor: bgColor }}>
            {/* 🔹 Header */}
            <View
                className="px-6 pt-8 pb-4 border-b"
                style={{
                    backgroundColor: cardBgColor,
                    borderBottomColor: borderColor,
                }}
            >
                <View className="flex-row items-center mb-4">
                    <TouchableOpacity
                        onPress={() => router.back()}
                        className="w-10 h-10 rounded-full justify-center items-center mr-3"
                        style={{ backgroundColor: inputBgColor }}
                    >
                        <ArrowLeft size={24} color={textColor} />
                    </TouchableOpacity>
                    <Text
                        className="text-2xl font-bold"
                        style={{ color: textColor, fontFamily: "Poppins-Bold" }}
                    >
                        Help
                    </Text>
                </View>
            </View>

            {/* 🔹 Body */}
            <ScrollView contentContainerStyle={{ padding: 20 }}>
                <Text style={{ fontSize: 16, color: textColor, marginBottom: 16 }}>
                    Welcome to DreamSpace! Here’s how you can get help:
                </Text>

                <Text style={{ color: secondaryText, marginBottom: 12 }}>
                    • Need help with placing an order? Go to the product page, tap "Add to Cart", then review your cart and proceed to checkout.
                </Text>

                <Text style={{ color: secondaryText, marginBottom: 12 }}>
                    • Want to see furniture in your space? Use our AR View button (available on AR-enabled products).
                </Text>

                <Text style={{ color: secondaryText, marginBottom: 12 }}>
                    • Track or manage orders under "My Orders" in your profile.
                </Text>

                <Text style={{ color: secondaryText, marginBottom: 12 }}>
                    • Facing issues? Visit our Help & Support section for FAQs and contact options.
                </Text>

                {/* Quick Link to full support */}
                <TouchableOpacity
                    onPress={() => router.push("/pages/helpSupport")}
                    style={{
                        backgroundColor: Colors.primary,
                        paddingVertical: 14,
                        borderRadius: 10,
                        marginTop: 24,
                    }}
                >
                    <Text style={{ color: "#fff", textAlign: "center", fontWeight: "600" }}>
                        Go to Help & Support
                    </Text>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}
