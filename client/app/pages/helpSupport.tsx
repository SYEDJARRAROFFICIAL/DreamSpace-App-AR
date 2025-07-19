import React, { useState } from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Linking,
    LayoutAnimation,
    Platform,
    UIManager,
} from "react-native";
import { ArrowLeft, ChevronDown, ChevronUp, Mail, Phone, MessageCircle } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import { router } from "expo-router";

if (Platform.OS === "android") {
    UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

export default function HelpSupportScreen(): React.ReactNode {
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

    const [openFaq, setOpenFaq] = useState<number | null>(null);

    const handleFaqToggle = (index: number) => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setOpenFaq(openFaq === index ? null : index);
    };

    const faqs = [
        {
            question: "How can I track my order?",
            answer: "You can track your order under 'My Orders' in your profile section. We update you via email and push notifications.",
        },
        {
            question: "How do I return an item?",
            answer: "You can request a return from the order detail page within 7 days of delivery.",
        },
        {
            question: "Can I cancel my order?",
            answer: "Yes, but only before the order is shipped. Once shipped, cancellation isn't possible. You can return it after delivery.",
        },
        {
            question: "How do I contact customer support?",
            answer: "You can reach us via WhatsApp, email, or by calling directly using the options below.",
        },
    ];

    const openLink = async (url: string) => {
        const supported = await Linking.canOpenURL(url);
        if (supported) {
            await Linking.openURL(url);
        } else {
            alert("Unable to open this link.");
        }
    };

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
                        style={{ color: textColor, fontFamily: "Poppins-Bold" }}
                    >
                        Help & Support
                    </Text>
                </View>
            </View>

            {/* 🔹 Content */}
            <ScrollView contentContainerStyle={{ padding: 20 }}>
                {/* Contact Options */}
                <Text style={{ color: textColor, fontSize: 18, fontWeight: "600", marginBottom: 10 }}>
                    Contact Us
                </Text>

                <TouchableOpacity
                    onPress={() => openLink("mailto:support@dreamspace.pk")}
                    style={{
                        backgroundColor: cardBgColor,
                        padding: 14,
                        borderRadius: 12,
                        flexDirection: "row",
                        alignItems: "center",
                        marginBottom: 12,
                        borderWidth: 1,
                        borderColor: borderColor,
                    }}
                >
                    <Mail size={20} color={textColor} style={{ marginRight: 10 }} />
                    <Text style={{ color: textColor }}>dreamspace.pk5@gmail.com</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => openLink("tel:+923121119990")}
                    style={{
                        backgroundColor: cardBgColor,
                        padding: 14,
                        borderRadius: 12,
                        flexDirection: "row",
                        alignItems: "center",
                        marginBottom: 12,
                        borderWidth: 1,
                        borderColor: borderColor,
                    }}
                >
                    <Phone size={20} color={textColor} style={{ marginRight: 10 }} />
                    <Text style={{ color: textColor }}>+92 312 1119990</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => openLink("https://wa.me/923121119990")}
                    style={{
                        backgroundColor: cardBgColor,
                        padding: 14,
                        borderRadius: 12,
                        flexDirection: "row",
                        alignItems: "center",
                        marginBottom: 20,
                        borderWidth: 1,
                        borderColor: borderColor,
                    }}
                >
                    <MessageCircle size={20} color={textColor} style={{ marginRight: 10 }} />
                    <Text style={{ color: textColor }}>Chat on WhatsApp</Text>
                </TouchableOpacity>

                {/* FAQs */}
                <Text style={{ color: textColor, fontSize: 18, fontWeight: "600", marginBottom: 12 }}>
                    Frequently Asked Questions
                </Text>
                {faqs.map((faq, index) => (
                    <TouchableOpacity
                        key={index}
                        onPress={() => handleFaqToggle(index)}
                        style={{
                            backgroundColor: cardBgColor,
                            padding: 16,
                            borderRadius: 10,
                            marginBottom: 10,
                            borderWidth: 1,
                            borderColor: borderColor,
                        }}
                    >
                        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                            <Text style={{ color: textColor, fontWeight: "600", flex: 1 }}>
                                {faq.question}
                            </Text>
                            {openFaq === index ? (
                                <ChevronUp size={20} color={textColor} />
                            ) : (
                                <ChevronDown size={20} color={textColor} />
                            )}
                        </View>
                        {openFaq === index && (
                            <Text style={{ color: secondaryText, marginTop: 10 }}>{faq.answer}</Text>
                        )}
                    </TouchableOpacity>
                ))}

                {/* Report Problem */}
                <TouchableOpacity
                    onPress={() => openLink("mailto:dreamspace.pk5@gmail.com?subject=Issue Report")}
                    style={{
                        marginTop: 30,
                        backgroundColor: Colors.common.error,
                        paddingVertical: 14,
                        borderRadius: 10,
                    }}
                >
                    <Text style={{ color: "#fff", textAlign: "center", fontWeight: "bold" }}>
                        Report a Problem
                    </Text>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}
