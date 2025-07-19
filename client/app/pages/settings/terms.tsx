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

export default function TermsOfServiceScreen(): React.ReactNode {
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
                        Terms of Service
                    </Text>
                </View>
            </View>

            {/* 🔹 Scrollable Terms */}
            <ScrollView contentContainerStyle={{ padding: 20 }}>
                <Text style={{ fontSize: 16, fontWeight: "bold", color: textColor, marginBottom: 12 }}>
                    1. Acceptance of Terms
                </Text>
                <Text style={{ color: secondaryText, marginBottom: 16 }}>
                    By accessing or using DreamSpace, you agree to be bound by these Terms of Service. If you do not agree, do not use the app.
                </Text>

                <Text style={{ fontSize: 16, fontWeight: "bold", color: textColor, marginBottom: 12 }}>
                    2. Services
                </Text>
                <Text style={{ color: secondaryText, marginBottom: 16 }}>
                    DreamSpace provides an augmented reality-powered shopping experience for home and interior items. We may modify or discontinue any feature without notice.
                </Text>

                <Text style={{ fontSize: 16, fontWeight: "bold", color: textColor, marginBottom: 12 }}>
                    3. User Eligibility
                </Text>
                <Text style={{ color: secondaryText, marginBottom: 16 }}>
                    You must be at least 18 years old and legally capable under Pakistani law to use this service.
                </Text>

                <Text style={{ fontSize: 16, fontWeight: "bold", color: textColor, marginBottom: 12 }}>
                    4. Account Responsibility
                </Text>
                <Text style={{ color: secondaryText, marginBottom: 16 }}>
                    You are responsible for maintaining the confidentiality of your account and password, and for all activities that occur under your account.
                </Text>

                <Text style={{ fontSize: 16, fontWeight: "bold", color: textColor, marginBottom: 12 }}>
                    5. Intellectual Property
                </Text>
                <Text style={{ color: secondaryText, marginBottom: 16 }}>
                    All content on DreamSpace (logos, images, code, designs) is protected and owned or licensed by us. Unauthorized reproduction is prohibited.
                </Text>

                <Text style={{ fontSize: 16, fontWeight: "bold", color: textColor, marginBottom: 12 }}>
                    6. Orders & Payments
                </Text>
                <Text style={{ color: secondaryText, marginBottom: 16 }}>
                    Orders are subject to product availability. Prices are in PKR and may include applicable taxes. We use secure third-party payment providers.
                </Text>

                <Text style={{ fontSize: 16, fontWeight: "bold", color: textColor, marginBottom: 12 }}>
                    7. Returns & Refunds
                </Text>
                <Text style={{ color: secondaryText, marginBottom: 16 }}>
                    Our return/refund policies comply with Pakistani consumer protection laws. See in-app return policy for details.
                </Text>

                <Text style={{ fontSize: 16, fontWeight: "bold", color: textColor, marginBottom: 12 }}>
                    8. Termination
                </Text>
                <Text style={{ color: secondaryText, marginBottom: 16 }}>
                    We reserve the right to suspend or terminate your account for violations of these terms or misuse of the service.
                </Text>

                <Text style={{ fontSize: 16, fontWeight: "bold", color: textColor, marginBottom: 12 }}>
                    9. Governing Law
                </Text>
                <Text style={{ color: secondaryText, marginBottom: 32 }}>
                    These terms are governed by the laws of the Islamic Republic of Pakistan. Any disputes shall be resolved in the courts of Sialkot, Punjab.
                </Text>

                <Text style={{ fontSize: 14, textAlign: "center", color: secondaryText }}>
                    © {new Date().getFullYear()} DreamSpace. All rights reserved.
                </Text>
            </ScrollView>
        </View>
    );
}
