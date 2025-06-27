// app/(tabs)/profile/edit-profile.tsx
import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    TextInput,
    ScrollView,
    ActivityIndicator,
    Platform,
    Alert
} from "react-native";
import { router } from "expo-router";
import { ArrowLeft, User, Camera } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import { useAuthStore } from "@/store/authStore";
import * as ImagePicker from "expo-image-picker";
import { Customer } from "@/types";

export default function EditProfileScreen() {
    const { isDark } = useTheme();
    const { customer, updateProfile, isLoading: isStoreLoading } = useAuthStore();
    const [formData, setFormData] = useState({
        username: customer?.username || "",
        email: customer?.email || "",
        profileImage: customer?.avatar || null,
    });
    const [isSaving, setIsSaving] = useState(false);
    const [isLoadingImage, setIsLoadingImage] = useState(false);

    const backgroundStyle = isDark ? "bg-dark-background" : "bg-light-background";
    const cardStyle = isDark ? "bg-dark-card" : "bg-light-card";
    const textStyle = isDark ? "text-dark-text" : "text-light-text";
    const secondaryTextStyle = isDark ? "text-dark-secondary-text" : "text-light-secondary-text";

    useEffect(() => {
        if (customer) {
            setFormData({
                username: customer.username,
                email: customer.email,
                profileImage: customer.avatar,
            });
        }
    }, [customer]);

    const handleChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSave = async () => {
        if (!formData.username.trim()) {
            Alert.alert("Validation Error", "Username cannot be empty");
            return;
        }

        setIsSaving(true);

        try {
            const updatedFields: Partial<Customer> = {};

            // Only include changed fields
            if (customer?.username !== formData.username) {
                updatedFields.username = formData.username;
            }

            if (customer?.avatar !== formData.profileImage) {
                updatedFields.avatar = formData.profileImage ?? undefined;
            }

            // Only send update if there are changes
            if (Object.keys(updatedFields).length > 0) {
                const result = await updateProfile({ ...customer, ...updatedFields } as Customer);

                if (result.success) {
                    router.back();
                } else {
                    Alert.alert(
                        "Update Failed",
                        result.error || "Failed to update profile. Please try again."
                    );
                }
            } else {
                // No changes, just go back
                router.back();
            }
        } catch (error: any) {
            Alert.alert(
                "Error",
                error.message || "An unexpected error occurred"
            );
        } finally {
            setIsSaving(false);
        }
    };

    const handlePickImage = async () => {
        setIsLoadingImage(true);

        try {
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert(
                    "Permission Required",
                    "Please enable photo library access in settings to change your profile picture"
                );
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
            });

            if (!result.canceled && result.assets.length > 0) {
                setFormData(prev => ({
                    ...prev,
                    profileImage: result.assets[0].uri
                }));
            }
        } catch (error: any) {
            Alert.alert(
                "Image Error",
                error.message || "Failed to select image. Please try again."
            );
        } finally {
            setIsLoadingImage(false);
        }
    };

    return (
        <View className={`flex-1 ${backgroundStyle}`}>
            {/* Sticky Header */}
            <View className={`flex-row items-center px-4 py-4 ${cardStyle} shadow-md z-10`}>
                <TouchableOpacity
                    onPress={() => router.back()}
                    className="p-2 rounded-full active:opacity-70"
                    testID="back-button"
                >
                    <ArrowLeft
                        size={24}
                        color={isDark ? Colors.dark.text : Colors.light.text}
                    />
                </TouchableOpacity>
                <Text className={`text-xl font-bold ml-4 ${textStyle}`}>
                    Edit Profile
                </Text>
                <TouchableOpacity
                    className="ml-auto px-4 py-2 rounded-full bg-primary flex-row items-center shadow-lg"
                    onPress={handleSave}
                    disabled={isSaving || isStoreLoading}
                    testID="save-button"
                >
                    {(isSaving || isStoreLoading) ? (
                        <ActivityIndicator color="white" className="mr-1" />
                    ) : null}
                    <Text className="text-white font-semibold">
                        {(isSaving || isStoreLoading) ? "Saving..." : "Save"}
                    </Text>
                </TouchableOpacity>
            </View>

            <ScrollView
                className="flex-1 pt-4"
                contentContainerStyle={{ paddingBottom: 40 }}
                showsVerticalScrollIndicator={false}
            >
                {/* Profile Picture Section */}
                <View className="items-center my-8">
                    <TouchableOpacity
                        className="relative"
                        onPress={handlePickImage}
                        activeOpacity={0.8}
                        testID="avatar-button"
                    >
                        <View className="relative">
                            {formData.profileImage ? (
                                <Image
                                    source={{ uri: formData.profileImage }}
                                    className="w-40 h-40 rounded-full border-4 border-primary/20"
                                    testID="profile-image"
                                />
                            ) : (
                                <View
                                    className={`w-40 h-40 rounded-full items-center justify-center border-4 border-primary/20 ${cardStyle}`}
                                >
                                    <User size={72} color={Colors.primary} />
                                </View>
                            )}
                            <View className="absolute bottom-1 right-1 bg-primary rounded-full p-3 border-2 border-white shadow-lg">
                                {isLoadingImage ? (
                                    <ActivityIndicator color="white" size="small" />
                                ) : (
                                    <Camera size={20} color="white" />
                                )}
                            </View>
                        </View>
                    </TouchableOpacity>

                    <Text className={`mt-4 text-sm ${secondaryTextStyle}`}>
                        Tap to change profile photo
                    </Text>
                </View>

                {/* Form Section */}
                <View className="px-5">
                    {/* Username Field */}
                    <View className="mb-8">
                        <View className="flex-row justify-between items-center mb-3">
                            <Text className={`text-sm font-medium ${secondaryTextStyle}`}>
                                USERNAME
                            </Text>
                            <Text className={`text-xs ${secondaryTextStyle}`}>
                                {formData.username.length}/30
                            </Text>
                        </View>
                        <View
                            className={`p-4 rounded-xl ${cardStyle} shadow-sm`}
                        >
                            <TextInput
                                className={`text-lg ${textStyle}`}
                                value={formData.username}
                                onChangeText={text => handleChange("username", text)}
                                placeholder="Enter your username"
                                placeholderTextColor={isDark ? Colors.dark.secondaryText : Colors.light.secondaryText}
                                autoCapitalize="none"
                                autoCorrect={false}
                                maxLength={30}
                                selectionColor={Colors.primary}
                                testID="username-input"
                            />
                        </View>
                    </View>

                    {/* Email Field */}
                    <View>
                        <Text className={`text-sm mb-3 font-medium ${secondaryTextStyle}`}>
                            EMAIL ADDRESS
                        </Text>
                        <View
                            className={`p-4 rounded-xl ${cardStyle} shadow-sm`}
                        >
                            <Text
                                className={`text-lg ${textStyle} opacity-80`}
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {formData.email}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Info Section */}
                <View className="px-5 mt-10">
                    <View className={`p-4 rounded-xl ${cardStyle} shadow-sm`}>
                        <Text
                            className={`text-sm text-center ${secondaryTextStyle}`}
                        >
                            You can change your username at any time. Your email is used for account verification and cannot be changed.
                        </Text>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}