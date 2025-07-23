import React, { useState } from "react";
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Switch,
    Alert,
} from "react-native";
import { ArrowLeft } from "lucide-react-native";
import { useTheme } from "@/context/ThemeContext";
import Colors from "@/constants/Colors";
import { router } from "expo-router";
import { useAuthStore } from "@/store/authStore";
import { useAddressStore } from "@/store/addressStore";
import ConfirmDialog from "../../../components/ui/ConfirmDialog";

export default function PrivacySettingsScreen(): React.ReactNode {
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

    const [privacyPrefs, setPrivacyPrefs] = useState({
        personalizedAds: true,
        pushNotifications: true,
        emailOffers: true,
        analytics: false,
    });

    const { deleteAccount } = useAuthStore();
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const handleToggle = (key: keyof typeof privacyPrefs) => {
        setPrivacyPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    const confirmAccountDeletion = () => {
        setShowDeleteConfirm(true);
    };

    const handleDeleteAccount = async () => {
        const res = await deleteAccount();
        if (!res.success) {
            Alert.alert("Error", res.error || "Failed to delete account.");
            return;
        }
        Alert.alert("Account Deleted", "Your account has been deleted.");
        useAddressStore.getState().clearAddresses();
        router.replace("/(auth)/login");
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
                        Privacy Settings
                    </Text>
                </View>
            </View>

            {/* 🔹 Settings Content */}
            <ScrollView contentContainerStyle={{ padding: 20 }}>
                {/* Toggle Items */}
                {[
                    {
                        label: "Personalized Recommendations",
                        key: "personalizedAds",
                        desc: "Improve your experience by showing you relevant products.",
                    },
                    {
                        label: "Push Notifications",
                        key: "pushNotifications",
                        desc: "Stay updated with alerts and promotions.",
                    },
                    {
                        label: "Email Offers",
                        key: "emailOffers",
                        desc: "Receive exclusive deals and tips via email.",
                    },
                    {
                        label: "Usage Analytics",
                        key: "analytics",
                        desc: "Help us improve the app by sharing anonymous data.",
                    },
                ].map((item) => (
                    <View key={item.key} style={{ marginBottom: 24 }}>
                        <View
                            style={{
                                flexDirection: "row",
                                justifyContent: "space-between",
                                alignItems: "center",
                            }}
                        >
                            <View style={{ flex: 1 }}>
                                <Text style={{ color: textColor, fontSize: 16, fontWeight: "600" }}>
                                    {item.label}
                                </Text>
                                <Text style={{ color: secondaryText, fontSize: 13, marginTop: 4 }}>
                                    {item.desc}
                                </Text>
                            </View>
                            <Switch
                                value={privacyPrefs[item.key as keyof typeof privacyPrefs]}
                                onValueChange={() => handleToggle(item.key as keyof typeof privacyPrefs)}
                                trackColor={{ false: theme.border, true: Colors.primary }}
                                thumbColor={isDark ? Colors.common.white : Colors.primaryDark}
                            />
                        </View>
                    </View>
                ))}

                {/* Links */}
                <TouchableOpacity onPress={() => router.push("/pages/settings/terms")} style={{ marginBottom: 16 }}>
                    <Text style={{ color: Colors.primary, fontSize: 15 }}>View Terms of Service</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => router.push("/pages/settings/privacy")} style={{ marginBottom: 32 }}>
                    <Text style={{ color: Colors.primary, fontSize: 15 }}>View Privacy Policy</Text>
                </TouchableOpacity>

                {/* Delete Account */}
                <TouchableOpacity
                    onPress={confirmAccountDeletion}
                    style={{
                        paddingVertical: 14,
                        paddingHorizontal: 18,
                        backgroundColor: Colors.common.error,
                        borderRadius: 10,
                        marginBottom: 24,
                        shadowColor: Colors.common.error,
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.25,
                        shadowRadius: 8,
                        elevation: 8,
                        borderWidth: 2,
                        borderColor: Colors.common.error,
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexDirection: 'row',
                    }}
                    activeOpacity={0.85}
                >
                    <Text style={{ color: "#fff", fontWeight: "bold", textAlign: "center", fontSize: 16, letterSpacing: 0.5 }}>
                        Delete My Account
                    </Text>
                </TouchableOpacity>
                {/* ConfirmDialog for account deletion */}
                <ConfirmDialog
                    visible={showDeleteConfirm}
                    title="Delete Account?"
                    description={
                        <Text style={{ color: Colors.common.error, fontWeight: 'bold', textAlign: 'center', fontSize: 16 }}>
                            This action is <Text style={{ textDecorationLine: 'underline' }}>permanent</Text> and cannot be undone. All your data will be deleted. Are you sure you want to continue?
                        </Text>
                    }
                    iconType="danger"
                    confirmLabel="Delete Account"
                    cancelLabel="Cancel"
                    onConfirm={async () => {
                        setShowDeleteConfirm(false);
                        await handleDeleteAccount();
                    }}
                    onCancel={() => setShowDeleteConfirm(false)}
                    loading={false}
                />
            </ScrollView>
        </View>
    );
}
