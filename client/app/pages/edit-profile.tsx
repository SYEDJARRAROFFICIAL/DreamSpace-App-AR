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
import { ArrowLeft, Camera, User, Phone, Info, CheckCircle, AlertCircle } from "lucide-react-native";
import { useTheme } from "../../context/ThemeContext";
import Colors from "../../constants/Colors";
import { useAuthStore } from "@/store/authStore";
import * as ImagePicker from "expo-image-picker";
import { Customer } from "@/types";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

const validatePakistaniPhone = (phone: string) => {
    if (!phone) return { valid: true, provider: null };

    const cleanedPhone = phone.replace(/\D/g, '');

    const regex = /^(3[0-9]{9}|923[0-9]{9}|92[0-9]{10})$/;
    if (!regex.test(cleanedPhone)) {
        return { valid: false, provider: null };
    }

    const providerPrefixes = {
        jazz: ["300", "301", "302", "303", "304", "305", "306", "307", "308", "309"],
        telenor: ["340", "341", "342", "343", "344", "345", "346"],
        ufone: ["330", "331", "332", "333", "334", "335", "336", "337"],
        zong: ["310", "311", "312", "313", "314", "315", "316"],
        warid: ["320", "321", "322", "323", "324", "325", "326"]
    };

    const prefix = cleanedPhone.slice(0, 3);
    let provider = "Other";

    if (providerPrefixes.jazz.includes(prefix)) provider = "Jazz";
    else if (providerPrefixes.telenor.includes(prefix)) provider = "Telenor";
    else if (providerPrefixes.ufone.includes(prefix)) provider = "Ufone";
    else if (providerPrefixes.zong.includes(prefix)) provider = "Zong";
    else if (providerPrefixes.warid.includes(prefix)) provider = "Warid";

    return { valid: true, provider };
};

export default function EditProfileScreen() {
    const { isDark } = useTheme();
    const { customer, updateProfile, isLoading: isStoreLoading, setOptimisticAvatar } = useAuthStore();
    const [formData, setFormData] = useState({
        username: customer?.username || "",
        email: customer?.email || "",
        phoneNumber: customer?.phoneNumber?.toString() || "",
        profileImage: customer?.avatar || null,
    });
    const [isSaving, setIsSaving] = useState(false);
    const [isLoadingImage, setIsLoadingImage] = useState(false);
    const [isUsernameFocused, setIsUsernameFocused] = useState(false);
    const [isPhoneFocused, setIsPhoneFocused] = useState(false);
    const [phoneValidation, setPhoneValidation] = useState({
        valid: true,
        provider: "",
        message: ""
    });
    const [showUnsavedConfirm, setShowUnsavedConfirm] = useState(false);
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

    // Theme variables
    const backgroundStyle = isDark ? "bg-dark-background" : "bg-light-background";
    const cardStyle = isDark ? "bg-dark-card" : "bg-light-card";
    const textStyle = isDark ? "text-dark-text" : "text-light-text";
    const secondaryTextStyle = isDark ? "text-dark-secondary-text" : "text-light-secondary-text";
    const borderColor = isDark ? "border-dark-border" : "border-light-border";
    const primaryColor = Colors.primary;

    useEffect(() => {
        if (customer) {
            const displayPhoneNumber = customer.phoneNumber?.startsWith('+92')
                ? customer.phoneNumber.slice(3)
                : customer.phoneNumber?.toString() || "";

            setFormData({
                username: customer.username,
                email: customer.email,
                phoneNumber: displayPhoneNumber,
                profileImage: customer.avatar,
            });

            // Validate initial phone number if exists
            if (displayPhoneNumber) {
                const validation = validatePakistaniPhone(displayPhoneNumber);
                setPhoneValidation({
                    valid: validation.valid,
                    provider: validation.provider || "",
                    message: validation.provider ? `  ${validation.provider} user` : ""
                });
            }
        }
    }, [customer]);

    // Detect unsaved changes
    useEffect(() => {
        if (!customer) return;
        const displayPhoneNumber = customer.phoneNumber?.startsWith('+92')
            ? customer.phoneNumber.slice(3)
            : customer.phoneNumber?.toString() || "";
        const unsaved =
            formData.username !== customer.username ||
            formData.email !== customer.email ||
            formData.phoneNumber !== displayPhoneNumber ||
            formData.profileImage !== customer.avatar;
        setHasUnsavedChanges(unsaved);
    }, [formData, customer]);

    const handleChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));

        // Validate phone number as user types
        if (field === "phoneNumber") {
            const validation = validatePakistaniPhone(value);

            if (!validation.valid) {
                setPhoneValidation({
                    valid: false,
                    provider: "",
                    message: value ? "Invalid Pakistani phone number" : ""
                });
            } else {
                setPhoneValidation({
                    valid: true,
                    provider: validation.provider || "",
                    message: validation.provider ? `${validation.provider} user` : ""
                });
            }
        }
    };

    const handleSave = async () => {
        if (!formData.username.trim()) {
            Alert.alert("Validation Error", "Username cannot be empty");
            return;
        }

        // Validate phone number before saving
        if (formData.phoneNumber) {
            const validation = validatePakistaniPhone(formData.phoneNumber);
            if (!validation.valid) {
                Alert.alert(
                    "Invalid Phone Number",
                    "Please enter a valid Pakistani phone number"
                );
                return;
            }
        }

        setIsSaving(true);

        // Store the previous avatar in case we need to revert
        const previousAvatar = customer?.avatar;

        try {
            const updatedFields: Partial<Customer> = {};

            if (customer?.username !== formData.username) {
                updatedFields.username = formData.username;
            }

            if (customer?.avatar !== formData.profileImage) {
                updatedFields.avatar = formData.profileImage ?? undefined;
            }

            // Combine country code with phone number
            const fullPhoneNumber = formData.phoneNumber ?
                `+92${formData.phoneNumber}` :
                undefined;

            if (customer?.phoneNumber !== fullPhoneNumber) {
                updatedFields.phoneNumber = fullPhoneNumber;
            }

            if (Object.keys(updatedFields).length > 0) {
                // If avatar is being updated, set it optimistically for instant display
                if (updatedFields.avatar !== undefined) {
                    setOptimisticAvatar(updatedFields.avatar);
                }

                const result = await updateProfile({
                    ...customer,
                    ...updatedFields
                } as Customer);

                if (result.success) {
                    router.back();
                } else {
                    // Revert the avatar if save failed
                    if (updatedFields.avatar !== undefined) {
                        setOptimisticAvatar(previousAvatar || null);
                    }
                    Alert.alert(
                        "Update Failed",
                        result.error || "Failed to update profile. Please try again."
                    );
                }
            } else {
                router.back();
            }
        } catch (error: any) {
            // Revert the avatar if save failed
            if (formData.profileImage !== customer?.avatar) {
                setOptimisticAvatar(previousAvatar || null);
            }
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
            {/* Enhanced Sticky Header */}
            <View className={`flex-row items-center px-6 py-5 ${cardStyle} border-b ${borderColor} z-10`}
                style={{
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.15,
                    shadowRadius: 4,
                    elevation: 4,
                }}
            >
                <TouchableOpacity
                    onPress={() => {
                        if (hasUnsavedChanges) setShowUnsavedConfirm(true);
                        else router.back();
                    }}
                    className="p-2 rounded-full active:opacity-70"
                    testID="back-button"
                >
                    <ArrowLeft
                        size={24}
                        color={isDark ? Colors.dark.text : Colors.light.text}
                    />
                </TouchableOpacity>
                <Text className={`text-2xl font-bold ml-4 ${textStyle}`}>
                    Edit Profile
                </Text>
                <TouchableOpacity
                    className={`ml-auto px-5 py-3 rounded-full bg-primary flex-row items-center ${(isSaving || isStoreLoading) ? 'opacity-90' : 'active:opacity-90'}`}
                    style={{
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: 0.15,
                        shadowRadius: 4,
                        elevation: 4,
                    }}
                    onPress={handleSave}
                    disabled={isSaving || isStoreLoading}
                    testID="save-button"
                >
                    {(isSaving || isStoreLoading) ? (
                        <ActivityIndicator color="white" className="mr-2" />
                    ) : null}
                    <Text className="text-white font-bold text-base">
                        {(isSaving || isStoreLoading) ? "Saving..." : "Save"}
                    </Text>
                </TouchableOpacity>
            </View>

            <ScrollView
                className="flex-1"
                contentContainerStyle={{ paddingBottom: 40 }}
                showsVerticalScrollIndicator={false}
            >
                {/* Profile Picture Section */}
                <View className="items-center my-10">
                    <TouchableOpacity
                        className="relative"
                        onPress={handlePickImage}
                        activeOpacity={0.9}
                        testID="avatar-button"
                    >
                        <View className="relative">
                            {formData.profileImage ? (
                                <Image
                                    source={{ uri: formData.profileImage }}
                                    className="w-44 h-44 rounded-full border-[5px] border-primary/10"
                                    testID="profile-image"
                                />
                            ) : (
                                <View
                                    className={`w-44 h-44 rounded-full items-center justify-center border-[5px] border-primary/10 ${cardStyle}`}
                                >
                                    <User size={80} color={Colors.primary} />
                                </View>
                            )}
                            <View className={`absolute bottom-2 right-2 bg-primary rounded-full p-4 border-2 border-white ${isLoadingImage ? 'opacity-90' : ''}`}
                                style={{
                                    shadowColor: '#000',
                                    shadowOffset: { width: 0, height: 4 },
                                    shadowOpacity: 0.25,
                                    shadowRadius: 8,
                                    elevation: 8,
                                }}
                            >
                                {isLoadingImage ? (
                                    <ActivityIndicator color="white" size="small" />
                                ) : (
                                    <Camera size={24} color="white" />
                                )}
                            </View>
                        </View>
                    </TouchableOpacity>

                    <Text className={`mt-4 text-sm font-medium ${secondaryTextStyle}`}>
                        Tap to change profile photo
                    </Text>
                </View>

                {/* Form Section */}
                <View className="px-6">
                    {/* Username Field */}
                    <View className="mb-6">
                        <View className="flex-row justify-between items-center mb-3">
                            <Text className={`text-sm font-semibold ${secondaryTextStyle}`}>
                                USERNAME
                            </Text>
                            <Text className={`text-xs font-medium ${secondaryTextStyle}`}>
                                {formData.username.length}/30
                            </Text>
                        </View>
                        <View
                            className={`rounded-2xl ${cardStyle} shadow-sm border ${isUsernameFocused ? 'border-primary' : borderColor
                                } transition-colors duration-200`}
                        >
                            <TextInput
                                className={`text-lg font-medium ${textStyle} px-4 py-3`}
                                value={formData.username}
                                onChangeText={text => handleChange("username", text)}
                                placeholder="Enter your username"
                                placeholderTextColor={isDark ? Colors.dark.secondaryText : Colors.light.secondaryText}
                                autoCapitalize="none"
                                autoCorrect={false}
                                maxLength={30}
                                selectionColor={primaryColor}
                                testID="username-input"
                                onFocus={() => setIsUsernameFocused(true)}
                                onBlur={() => setIsUsernameFocused(false)}
                                style={{
                                    height: 56,
                                    paddingVertical: Platform.OS === 'ios' ? 16 : 0
                                }}
                            />
                        </View>
                    </View>

                    <View className="mb-6">
                        {/* Label and Optional Tag */}
                        <View className="flex-row justify-between items-center mb-3">
                            <Text className={`text-sm font-semibold ${secondaryTextStyle}`}>
                                PHONE NUMBER
                            </Text>
                            <View className={`flex-row items-center px-2 py-1 rounded-full ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}>
                                <Text className={`text-xs font-medium ${secondaryTextStyle}`}>
                                    Optional
                                </Text>
                            </View>
                        </View>

                        {/* Phone Input Container */}
                        <View
                            className={`rounded-2xl ${cardStyle} shadow-sm border ${isPhoneFocused
                                ? 'border-primary shadow-primary/10'
                                : borderColor
                                } transition-colors duration-200 overflow-hidden`}
                        >
                            <View className="flex-row items-center">
                                {/* Country Code with Flag */}
                                <View
                                    className={`h-full px-4 flex-row items-center space-x-2 ${isDark ? 'bg-dark-background' : 'bg-light-background'
                                        }`}
                                >
                                    <Text className="text-xl">🇵🇰</Text>
                                    <Text className={`text-lg font-medium ${textStyle} opacity-85`}>
                                        +92
                                    </Text>
                                </View>

                                {/* Divider */}
                                <View className={`h-6 w-px ${isDark ? 'bg-dark-border' : 'bg-light-border'}`} />

                                {/* Input Field */}
                                <View className="flex-1 flex-row items-center px-2">
                                    <Phone
                                        size={20}
                                        color={
                                            isPhoneFocused
                                                ? primaryColor
                                                : (isDark ? Colors.dark.secondaryText : Colors.light.secondaryText)
                                        }
                                        className="mr-3"
                                    />
                                    <TextInput
                                        className={`flex-1 text-md font-medium ${textStyle} py-2 pl-1 ml-2`}
                                        value={formData.phoneNumber}
                                        onChangeText={text => handleChange("phoneNumber", text)}
                                        placeholder="3XX XXXXXXX"
                                        placeholderClassName="text-md"
                                        placeholderTextColor={isDark ? Colors.dark.secondaryText : Colors.light.secondaryText}
                                        keyboardType="phone-pad"
                                        maxLength={10}
                                        selectionColor={primaryColor}
                                        testID="phone-input"
                                        onFocus={() => setIsPhoneFocused(true)}
                                        onBlur={() => setIsPhoneFocused(false)}
                                        style={{
                                            height: 56,
                                            paddingVertical: Platform.OS === 'ios' ? 0 : 0
                                        }}
                                    />
                                </View>
                            </View>
                        </View>

                        {/* Phone Validation Status */}
                        {formData.phoneNumber ? (
                            <View
                                className={`flex-row items-center mt-2 px-3 py-2 rounded-lg ${phoneValidation.valid
                                    ? 'bg-green-500/10 border border-green-500/20'
                                    : 'bg-red-500/10 border border-red-500/20'
                                    }`}
                            >
                                {phoneValidation.valid ? (
                                    <CheckCircle size={16} color={Colors.common.success} className="mr-2" />
                                ) : (
                                    <AlertCircle size={16} color={Colors.common.error} className="mr-2" />
                                )}
                                <View className="flex-1">
                                    <Text className={`text-xs font-medium ${phoneValidation.valid
                                        ? 'text-green-700 dark:text-green-300'
                                        : 'text-red-700 dark:text-red-300'
                                        }`}>
                                        {phoneValidation.message || phoneValidation.valid
                                            ? phoneValidation.message || "Valid Pakistani number"
                                            : "Invalid format. Use 3XX XXXXXXX"}
                                    </Text>
                                </View>
                            </View>
                        ) : (
                            <View className="flex-row items-center mt-2 px-3">
                                <Info size={14} className="mr-2" color={isDark ? Colors.dark.secondaryText : Colors.light.secondaryText} />
                                <Text className={`text-xs ${secondaryTextStyle}`}>
                                    Enter your 10-digit number after +92 country code
                                </Text>
                            </View>
                        )}

                        {/* Provider Circles */}
                        <View className="mt-3 flex-row justify-center space-x-3">
                            {[
                                { id: 'jazz', letter: 'J' },
                                { id: 'telenor', letter: 'T' },
                                { id: 'ufone', letter: 'U' },
                                { id: 'zong', letter: 'Z' },
                                { id: 'warid', letter: 'W' }
                            ].map(provider => (
                                <View
                                    key={provider.id}
                                    className={`w-8 h-8 rounded-full items-center justify-center border-2 ${phoneValidation.provider?.toLowerCase() === provider.id
                                        ? 'border-primary bg-primary/10'
                                        : 'border-gray-300 dark:border-gray-600'
                                        }`}
                                >
                                    <Text className={`font-bold text-sm ${phoneValidation.provider?.toLowerCase() === provider.id
                                        ? 'text-primary dark:text-primaryLight'
                                        : secondaryTextStyle
                                        }`}>
                                        {provider.letter}
                                    </Text>
                                </View>
                            ))}
                        </View>
                    </View>

                    {/* Email Field */}
                    <View className="mb-6">
                        <Text className={`text-sm mb-3 font-semibold ${secondaryTextStyle}`}>
                            EMAIL ADDRESS
                        </Text>
                        <View
                            className={`p-4 rounded-2xl ${cardStyle} shadow-sm border ${borderColor}`}
                        >
                            <Text
                                className={`text-lg font-medium ${textStyle} opacity-85`}
                                numberOfLines={1}
                                ellipsizeMode="tail"
                            >
                                {formData.email}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Info Section */}
                <View className="px-6 mt-6">
                    <View className={`p-5 rounded-2xl ${cardStyle} shadow-sm border ${borderColor}`}>
                        <View className="flex-row items-start mb-3">
                            <View className={`w-6 h-6 rounded-full items-center justify-center mr-2 ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}>
                                <Info size={14} color={Colors.primary} />
                            </View>
                            <Text className={`text-sm flex-1 ${secondaryTextStyle}`}>
                                Your username must be unique and can be changed at any time.
                            </Text>
                        </View>

                        <View className="flex-row items-start">
                            <View className={`w-6 h-6 rounded-full items-center justify-center mr-2 ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}>
                                <Info size={14} color={Colors.primary} />
                            </View>
                            <Text className={`text-sm flex-1 ${secondaryTextStyle}`}>
                                Phone number is optional and should follow Pakistani format (03XX XXXXXXX).
                            </Text>
                        </View>

                        <View className="flex-row items-start mt-3">
                            <View className={`w-6 h-6 rounded-full items-center justify-center mr-2 ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}>
                                <Info size={14} color={Colors.primary} />
                            </View>
                            <Text className={`text-sm flex-1 ${secondaryTextStyle}`}>
                                Your email is used for account verification and cannot be changed.
                            </Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
            {/* ConfirmDialog for unsaved changes */}
            <ConfirmDialog
                visible={showUnsavedConfirm}
                title="Discard changes?"
                description="You have unsaved changes. Are you sure you want to leave without saving?"
                iconType="danger"
                confirmLabel="Discard"
                cancelLabel="Cancel"
                onConfirm={() => {
                    setShowUnsavedConfirm(false);
                    router.back();
                }}
                onCancel={() => setShowUnsavedConfirm(false)}
                loading={false}
            />
        </View>
    );
}