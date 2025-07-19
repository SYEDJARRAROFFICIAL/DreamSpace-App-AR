import React from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
} from "react-native";
import { ArrowLeft } from "lucide-react-native";
import { useTheme } from "@/context/ThemeContext";
import Colors from "@/constants/Colors";
import { router } from "expo-router";

export default function PrivacyPolicyScreen(): React.ReactNode {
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
            {/* 🔹 Custom Header */}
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
                        Privacy Policy
                    </Text>
                </View>
            </View>

            {/* 🔹 Scrollable Policy */}
            <ScrollView contentContainerStyle={{ padding: 20 }}>
                <Text style={{ fontSize: 16, fontWeight: "bold", color: textColor, marginBottom: 12 }}>
                    1. Introduction
                </Text>
                <Text style={{ color: secondaryText, marginBottom: 16 }}>
                    DreamSpace values your privacy and is committed to protecting your personal information
                    in accordance with Pakistan's data privacy principles.
                </Text>

                <Text style={{ fontSize: 16, fontWeight: "bold", color: textColor, marginBottom: 12 }}>
                    2. Information We Collect
                </Text>
                <Text style={{ color: secondaryText, marginBottom: 8 }}>
                    • Personal info: name, email, phone, address
                </Text>
                <Text style={{ color: secondaryText, marginBottom: 8 }}>
                    • Device info: IP address, device type, OS
                </Text>
                <Text style={{ color: secondaryText, marginBottom: 16 }}>
                    • Usage data: cart activity, favorites, screen views
                </Text>

                <Text style={{ fontSize: 16, fontWeight: "bold", color: textColor, marginBottom: 12 }}>
                    3. How We Use Your Data
                </Text>
                <Text style={{ color: secondaryText, marginBottom: 8 }}>
                    • To provide and improve our services
                </Text>
                <Text style={{ color: secondaryText, marginBottom: 8 }}>
                    • For secure login, personalization, and support
                </Text>
                <Text style={{ color: secondaryText, marginBottom: 16 }}>
                    • To send notifications (if allowed)
                </Text>

                <Text style={{ fontSize: 16, fontWeight: "bold", color: textColor, marginBottom: 12 }}>
                    4. Data Sharing
                </Text>
                <Text style={{ color: secondaryText, marginBottom: 8 }}>
                    • With logistics & payment providers to fulfill orders
                </Text>
                <Text style={{ color: secondaryText, marginBottom: 8 }}>
                    • With authorities if legally required
                </Text>
                <Text style={{ color: secondaryText, marginBottom: 16 }}>
                    We do not sell your data to third parties.
                </Text>

                <Text style={{ fontSize: 16, fontWeight: "bold", color: textColor, marginBottom: 12 }}>
                    5. Data Security
                </Text>
                <Text style={{ color: secondaryText, marginBottom: 16 }}>
                    We use encryption and secure storage (such as Expo SecureStore) to keep your information safe and confidential.
                </Text>

                <Text style={{ fontSize: 16, fontWeight: "bold", color: textColor, marginBottom: 12 }}>
                    6. Your Rights
                </Text>
                <Text style={{ color: secondaryText, marginBottom: 8 }}>
                    • Request, update, or delete your personal data
                </Text>
                <Text style={{ color: secondaryText, marginBottom: 8 }}>
                    • Withdraw consent for data use at any time
                </Text>
                <Text style={{ color: secondaryText, marginBottom: 16 }}>
                    Contact us at privacy@dreamspace.pk for requests.
                </Text>

                <Text style={{ fontSize: 16, fontWeight: "bold", color: textColor, marginBottom: 12 }}>
                    7. Children's Privacy
                </Text>
                <Text style={{ color: secondaryText, marginBottom: 16 }}>
                    We do not knowingly collect personal data from children under 13. If we learn we have, we’ll delete it immediately.
                </Text>

                <Text style={{ fontSize: 16, fontWeight: "bold", color: textColor, marginBottom: 12 }}>
                    8. Changes to This Policy
                </Text>
                <Text style={{ color: secondaryText, marginBottom: 16 }}>
                    We may update this Privacy Policy occasionally. The latest version will always be available inside the app.
                </Text>

                <Text style={{ fontSize: 14, textAlign: "center", color: secondaryText }}>
                    © {new Date().getFullYear()} DreamSpace. All rights reserved.
                </Text>
            </ScrollView>
        </View>
    );
}
