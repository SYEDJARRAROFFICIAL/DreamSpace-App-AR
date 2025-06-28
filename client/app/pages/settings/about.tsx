import React from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Platform,
} from "react-native";
import { ArrowLeft } from "lucide-react-native";
import { useTheme } from "@/context/ThemeContext";
import Colors from "@/constants/Colors";
import { router } from "expo-router";

export default function AboutScreen(): React.ReactNode {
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
            {/* 🔷 Custom Header */}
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
                        style={{
                            color: textColor,
                            fontFamily: "Poppins-Bold",
                        }}
                    >
                        About DreamSpace
                    </Text>
                </View>
            </View>

            {/* 🔷 Body Content */}
            <ScrollView contentContainerStyle={{ padding: 20 }}>
                <Text
                    style={{
                        fontSize: 18,
                        fontWeight: "bold",
                        color: textColor,
                        marginBottom: 12,
                    }}
                >
                    Welcome to DreamSpace 👋
                </Text>

                <Text style={{ color: secondaryText, fontSize: 15, lineHeight: 22, marginBottom: 16 }}>
                    DreamSpace is a cutting-edge eCommerce platform designed to revolutionize the way you
                    shop for furniture and home decor. Using augmented reality (AR), we let you visualize
                    how products would look and fit in your space before you buy — all from your phone.
                </Text>

                <Text
                    style={{
                        fontSize: 16,
                        fontWeight: "600",
                        color: textColor,
                        marginBottom: 8,
                    }}
                >
                    🌟 Key Features:
                </Text>
                <Text style={{ color: secondaryText, fontSize: 15, marginBottom: 4 }}>• AR product visualization</Text>
                <Text style={{ color: secondaryText, fontSize: 15, marginBottom: 4 }}>• Smart and intuitive UI</Text>
                <Text style={{ color: secondaryText, fontSize: 15, marginBottom: 4 }}>• Wishlist, favorites, and cart system</Text>
                <Text style={{ color: secondaryText, fontSize: 15, marginBottom: 16 }}>• Secure and personalized experience</Text>

                <Text
                    style={{
                        fontSize: 16,
                        fontWeight: "600",
                        color: textColor,
                        marginBottom: 8,
                    }}
                >
                    🚀 Our Mission
                </Text>
                <Text style={{ color: secondaryText, fontSize: 15, lineHeight: 22, marginBottom: 24 }}>
                    We aim to make home styling easy, immersive, and enjoyable by combining the power of
                    AR with seamless mobile shopping. DreamSpace helps you bring your dream home to life.
                </Text>

                <Text style={{ color: secondaryText, fontSize: 14, textAlign: "center" }}>
                    © {new Date().getFullYear()} DreamSpace. All rights reserved.
                </Text>
            </ScrollView>
        </View>
    );
}
