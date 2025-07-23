import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Alert,
    Modal,
    TextInput,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import { useTheme } from '@/context/ThemeContext';
import { ArrowLeft, Plus, MapPin, Chrome as Home, Building2, MoveVertical as MoreVertical, CreditCard as Edit3, Trash2, Check, X, HomeIcon } from 'lucide-react-native';
import { router } from 'expo-router';
import Button from '@/components/ui/Button';
import Colors from '@/constants/Colors';
import { useAddressStore } from '@/store/addressStore';

interface Address {
    id: string;
    type: 'home' | 'work' | 'other';
    label: string;
    fullName: string;
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
    isDefault: boolean;
}

export default function ShippingAddressesScreen() {
    const { isDark } = useTheme();
    const scrollViewRef = useRef<ScrollView>(null);
    const {
        addresses,
        fetchAddresses,
        createAddress,
        editAddress,
        removeAddress,
        makeDefault
    } = useAddressStore();
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
    const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});
    const [activeField, setActiveField] = useState<string | null>(null);

    // Form state with Pakistan as hardcoded country
    const [formData, setFormData] = useState({
        type: 'home' as 'home' | 'work' | 'other',
        label: '',
        fullName: '',
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: 'Pakistan'
    });

    useEffect(() => {
        fetchAddresses();
    }, []);

    const resetForm = () => {
        setFormData({
            type: 'home',
            label: '',
            fullName: '',
            street: '',
            city: '',
            state: '',
            zipCode: '',
            country: 'Pakistan'
        });
        setFormErrors({});
        setActiveField(null);
    };

    const validateForm = () => {
        const errors: Record<string, string> = {};
        const zipRegex = /^\d{5}$/; // Pakistan ZIP code format (5 digits)

        if (!formData.fullName.trim()) errors.fullName = 'Full name is required';
        if (!formData.street.trim()) errors.street = 'Street address is required';
        if (!formData.city.trim()) errors.city = 'City is required';
        if (!formData.state.trim()) errors.state = 'State is required';

        // ZIP code validation for Pakistan
        if (!formData.zipCode.trim()) {
            errors.zipCode = 'ZIP code is required';
        } else if (!zipRegex.test(formData.zipCode)) {
            errors.zipCode = 'Invalid ZIP code format (5 digits required)';
        }

        // Label validation for 'other' type
        if (formData.type === 'other' && !formData.label.trim()) {
            errors.label = 'Label is required for "Other" addresses';
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleAddAddress = () => {
        setEditingAddressId(null);
        resetForm();
        setShowAddModal(true);
    };

    const handleEditAddress = (address: Address) => {
        setEditingAddressId(address.id);
        setFormData({
            type: address.type,
            label: address.label,
            fullName: address.fullName,
            street: address.street,
            city: address.city,
            state: address.state,
            zipCode: address.zipCode,
            country: 'Pakistan'
        });
        setShowAddModal(true);
    };

    const handleDeleteAddress = (addressId: string) => {
        const address = addresses.find(a => a.id === addressId);
        if (address?.isDefault) {
            Alert.alert('Cannot Delete', 'You cannot delete your default address. Please set another address as default first.');
            return;
        }

        Alert.alert(
            'Delete Address',
            'Are you sure you want to delete this address?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        if (address) {
                            await removeAddress(address.id);
                        }
                    }
                }
            ]
        );
    };

    const handleSetDefault = async (id: string) => {
        await makeDefault(id);
    };

    const handleSaveAddress = async () => {
        if (!validateForm()) return;

        const dataToSave = {
            ...formData,
            // Auto-generate label for non-other types
            label: formData.type === 'other'
                ? formData.label
                : formData.type.charAt(0).toUpperCase() + formData.type.slice(1)
        };

        if (editingAddressId) {
            await editAddress(editingAddressId, dataToSave);
        } else {
            await createAddress(dataToSave);
        }

        setShowAddModal(false);
        resetForm();
        setEditingAddressId(null);
    };

    const getAddressIcon = (type: string) => {
        switch (type) {
            case 'home':
                return <HomeIcon size={20} color={Colors.primary} />;
            case 'work':
                return <Building2 size={20} color={Colors.primary} />;
            default:
                return <MapPin size={20} color={Colors.primary} />;
        }
    };

    const renderAddressCard = (address: Address) => (
        <View
            key={address.id}
            className={`rounded-2xl p-5 mb-4 shadow-lg border
        ${isDark ? 'bg-dark-card border-dark-border' : 'bg-light-card border-light-border'}
        ${address.isDefault ? 'border-2 border-primary' : ''}`}
        >
            {/* Header */}
            <View className="flex-row justify-between items-start mb-4">
                <View className="flex-row items-center flex-1">
                    <View className={`w-10 h-10 rounded-full items-center justify-center mr-3 
            ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}>
                        {getAddressIcon(address.type)}
                    </View>

                    <View>
                        <Text className={`text-lg font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                            {address.label}
                        </Text>
                        {address.isDefault && (
                            <View className="flex-row items-center bg-primary px-2 py-1 rounded-full self-start mt-1">
                                <Check size={12} color="#FFFFFF" />
                                <Text className="text-white text-xs font-bold ml-1">
                                    Default
                                </Text>
                            </View>
                        )}
                    </View>
                </View>

                <TouchableOpacity
                    onPress={() => setSelectedAddressId(
                        selectedAddressId === address.id ? null : address.id
                    )}
                    className="p-2"
                >
                    <MoreVertical size={20} color={isDark ? Colors.dark.text : Colors.light.text} />
                </TouchableOpacity>
            </View>

            {/* Address Details */}
            <View className="mb-1">
                <Text className={`text-base font-bold mb-2 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                    {address.fullName}
                </Text>
                <Text className={`text-sm mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    {address.street}
                </Text>
                <Text className={`text-sm mb-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    {address.city}<Text>, </Text>{address.state}<Text> </Text>{address.zipCode}
                </Text>
                <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    {address.country}
                </Text>
            </View>

            {/* Action Menu */}
            {selectedAddressId === address.id && (
                <View
                    className={`mt-4 rounded-2xl overflow-hidden border
    ${isDark
                            ? 'bg-dark-card border-dark-border shadow-lg'
                            : 'bg-light-card border-light-border shadow-md'
                        }`}
                >
                    {!address.isDefault && (
                        <TouchableOpacity
                            className="flex-row items-center px-5 py-4 border-b"
                            style={{
                                borderBottomColor: isDark
                                    ? Colors.dark.border
                                    : Colors.light.border
                            }}
                            onPress={() => {
                                handleSetDefault(address.id);
                                setSelectedAddressId(null);
                            }}
                        >
                            <View className={`p-2 rounded-lg ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}>
                                <Check size={20} color={Colors.primary} />
                            </View>
                            <Text className="text-primary font-bold text-base ml-4">
                                Set as Default
                            </Text>
                        </TouchableOpacity>
                    )}

                    <TouchableOpacity
                        className="flex-row items-center px-5 py-4 border-b"
                        style={{
                            borderBottomColor: isDark
                                ? Colors.dark.border
                                : Colors.light.border
                        }}
                        onPress={() => {
                            handleEditAddress(address);
                            setSelectedAddressId(null);
                        }}
                    >
                        <View className={`p-2 rounded-lg ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}>
                            <Edit3 size={20} color={isDark ? Colors.dark.text : Colors.light.text} />
                        </View>
                        <Text className={`font-bold text-base ml-4 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                            Edit Address
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        className="flex-row items-center px-5 py-4"
                        onPress={() => {
                            handleDeleteAddress(address.id);
                            setSelectedAddressId(null);
                        }}
                    >
                        <View className={`p-2 rounded-lg ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}>
                            <Trash2 size={20} color={Colors.common.error} />
                        </View>
                        <Text className="text-common-error font-bold text-base ml-4">
                            Delete Address
                        </Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );

    const renderAddressModal = () => (
        <Modal
            visible={showAddModal}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={() => {
                setShowAddModal(false);
                resetForm();
                setEditingAddressId(null);
            }}
        >
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
                className={`flex-1 ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}
            >
                {/* Modal Header */}
                <View className={`flex-row items-center justify-between px-6 pt-16 pb-4 border-b 
          ${isDark ? 'border-dark-border' : 'border-light-border'}`}>
                    <TouchableOpacity
                        onPress={() => {
                            setShowAddModal(false);
                            resetForm();
                            setEditingAddressId(null);
                        }}
                        className="p-2"
                    >
                        <X size={24} color={isDark ? Colors.dark.text : Colors.light.text} />
                    </TouchableOpacity>

                    <Text className={`text-xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                        {editingAddressId ? 'Edit Address' : 'Add New Address'}
                    </Text>

                    <View className="w-8" />
                </View>

                <ScrollView
                    ref={scrollViewRef}
                    className="px-6"
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 100 }}
                >
                    {/* Address Type */}
                    <View className="mb-6">
                        <Text className={`text-base font-bold mb-3 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                            Address Type
                        </Text>

                        <View className="flex-row gap-3">
                            {[
                                { key: 'home', label: 'Home', icon: Home },
                                { key: 'work', label: 'Work', icon: Building2 },
                                { key: 'other', label: 'Other', icon: MapPin }
                            ].map(({ key, label, icon: Icon }) => (
                                <TouchableOpacity
                                    key={key}
                                    className={`flex-1 flex-row items-center justify-center py-3 px-4 rounded-xl border
                    ${formData.type === key
                                            ? 'bg-primary border-primary'
                                            : isDark ? 'bg-dark-card border-dark-border' : 'bg-light-card border-light-border'
                                        }`}
                                    onPress={() => setFormData(prev => ({ ...prev, type: key as any }))}
                                >
                                    <Icon
                                        size={20}
                                        color={formData.type === key ? Colors.light.text : Colors.primary}
                                    />
                                    <Text className={`ml-2 font-bold 
                    ${formData.type === key
                                            ? 'text-light-text'
                                            : isDark ? 'text-dark-text' : 'text-light-text'
                                        }`}
                                    >
                                        {label}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Custom Label for Other */}
                    {formData.type === 'other' && (
                        <View className="mb-6">
                            <View className="flex-row justify-between items-center mb-1">
                                <Text className={`text-base font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                                    Label
                                </Text>
                                {formErrors.label && (
                                    <Text className="text-common-error text-sm">
                                        {formErrors.label}
                                    </Text>
                                )}
                            </View>
                            <TextInput
                                className={`text-base py-3 px-4 rounded-xl border 
                  ${formErrors.label ? 'border-common-error' :
                                        activeField === 'label' ? 'border-primary' :
                                            isDark ? 'border-dark-border' : 'border-light-border'}
                  ${isDark ? 'bg-dark-input-bg text-dark-text' : 'bg-light-input-bg text-light-text'}`}
                                value={formData.label}
                                onChangeText={(text) => setFormData(prev => ({ ...prev, label: text }))}
                                onFocus={() => setActiveField('label')}
                                onBlur={() => setActiveField(null)}
                                placeholder="e.g., Mom's House, Friend's Place"
                                placeholderTextColor={isDark ? Colors.dark.secondaryText : Colors.light.secondaryText}
                            />
                        </View>
                    )}

                    {/* Full Name */}
                    <View className="mb-6">
                        <View className="flex-row justify-between items-center mb-1">
                            <Text className={`text-base font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                                Full Name *
                            </Text>
                            {formErrors.fullName && (
                                <Text className="text-common-error text-sm">
                                    {formErrors.fullName}
                                </Text>
                            )}
                        </View>
                        <TextInput
                            className={`text-base py-3 px-4 rounded-xl border 
                  ${formErrors.fullName ? 'border-common-error' :
                                    activeField === 'fullName' ? 'border-primary' :
                                        isDark ? 'border-dark-border' : 'border-light-border'}
                  ${isDark ? 'bg-dark-input-bg text-dark-text' : 'bg-light-input-bg text-light-text'}`}
                            value={formData.fullName}
                            onChangeText={(text) => setFormData(prev => ({ ...prev, fullName: text }))}
                            onFocus={() => setActiveField('fullName')}
                            onBlur={() => setActiveField(null)}
                            placeholder="Enter full name"
                            placeholderTextColor={isDark ? Colors.dark.secondaryText : Colors.light.secondaryText}
                        />
                    </View>

                    {/* Street Address */}
                    <View className="mb-6">
                        <View className="flex-row justify-between items-center mb-1">
                            <Text className={`text-base font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                                Street Address *
                            </Text>
                            {formErrors.street && (
                                <Text className="text-common-error text-sm">
                                    {formErrors.street}
                                </Text>
                            )}
                        </View>
                        <TextInput
                            className={`text-base py-3 px-4 rounded-xl border min-h-[50px]
                  ${formErrors.street ? 'border-common-error' :
                                    activeField === 'street' ? 'border-primary' :
                                        isDark ? 'border-dark-border' : 'border-light-border'}
                  ${isDark ? 'bg-dark-input-bg text-dark-text' : 'bg-light-input-bg text-light-text'}`}
                            value={formData.street}
                            onChangeText={(text) => setFormData(prev => ({ ...prev, street: text }))}
                            onFocus={() => setActiveField('street')}
                            onBlur={() => setActiveField(null)}
                            placeholder="Enter street address"
                            placeholderTextColor={isDark ? Colors.dark.secondaryText : Colors.light.secondaryText}
                            multiline
                        />
                    </View>

                    {/* City and State - Improved Layout */}
                    <View className="mb-6">
                        <Text className={`text-base font-bold mb-3 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                            Location Details *
                        </Text>

                        <View className="flex-row gap-4">
                            <View className="flex-1">
                                <View className="flex-row justify-between items-center mb-1">
                                    <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                        City
                                    </Text>
                                    {formErrors.city && (
                                        <Text className="text-common-error text-sm">
                                            {formErrors.city}
                                        </Text>
                                    )}
                                </View>
                                <TextInput
                                    className={`text-base py-3 px-4 rounded-xl border 
                          ${formErrors.city ? 'border-common-error' :
                                            activeField === 'city' ? 'border-primary' :
                                                isDark ? 'border-dark-border' : 'border-light-border'}
                          ${isDark ? 'bg-dark-input-bg text-dark-text' : 'bg-light-input-bg text-light-text'}`}
                                    value={formData.city}
                                    onChangeText={(text) => setFormData(prev => ({ ...prev, city: text }))}
                                    onFocus={() => setActiveField('city')}
                                    onBlur={() => setActiveField(null)}
                                    placeholder="City"
                                    placeholderTextColor={isDark ? Colors.dark.secondaryText : Colors.light.secondaryText}
                                />
                            </View>

                            <View className="flex-1">
                                <View className="flex-row justify-between items-center mb-1">
                                    <Text className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                        State
                                    </Text>
                                    {formErrors.state && (
                                        <Text className="text-common-error text-sm">
                                            {formErrors.state}
                                        </Text>
                                    )}
                                </View>
                                <TextInput
                                    className={`text-base py-3 px-4 rounded-xl border 
                          ${formErrors.state ? 'border-common-error' :
                                            activeField === 'state' ? 'border-primary' :
                                                isDark ? 'border-dark-border' : 'border-light-border'}
                          ${isDark ? 'bg-dark-input-bg text-dark-text' : 'bg-light-input-bg text-light-text'}`}
                                    value={formData.state}
                                    onChangeText={(text) => setFormData(prev => ({ ...prev, state: text }))}
                                    onFocus={() => setActiveField('state')}
                                    onBlur={() => setActiveField(null)}
                                    placeholder="State"
                                    placeholderTextColor={isDark ? Colors.dark.secondaryText : Colors.light.secondaryText}
                                />
                            </View>
                        </View>
                    </View>

                    {/* ZIP Code */}
                    <View className="mb-6">
                        <View className="flex-row justify-between items-center mb-1">
                            <Text className={`text-base font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                                ZIP Code *
                            </Text>
                            {formErrors.zipCode && (
                                <Text className="text-common-error text-sm">
                                    {formErrors.zipCode}
                                </Text>
                            )}
                        </View>
                        <TextInput
                            className={`text-base py-3 px-4 rounded-xl border 
                  ${formErrors.zipCode ? 'border-common-error' :
                                    activeField === 'zipCode' ? 'border-primary' :
                                        isDark ? 'border-dark-border' : 'border-light-border'}
                  ${isDark ? 'bg-dark-input-bg text-dark-text' : 'bg-light-input-bg text-light-text'}`}
                            value={formData.zipCode}
                            onChangeText={(text) => setFormData(prev => ({ ...prev, zipCode: text }))}
                            onFocus={() => setActiveField('zipCode')}
                            onBlur={() => setActiveField(null)}
                            placeholder="ZIP Code (5 digits)"
                            placeholderTextColor={isDark ? Colors.dark.secondaryText : Colors.light.secondaryText}
                            keyboardType="numeric"
                            maxLength={5}
                        />
                        <Text className={`text-xs mt-1 ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>
                            Enter a 5-digit postal code for Pakistan
                        </Text>
                    </View>

                    {/* Country - Hardcoded to Pakistan */}
                    <View className="mb-6">
                        <Text className={`text-base font-bold mb-2 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                            Country
                        </Text>
                        <View className={`py-3 px-4 rounded-xl border flex-row items-center
                  ${isDark ? 'bg-dark-card border-dark-border' : 'bg-light-card border-light-border'}`}>
                            <Text className={`text-base flex-1 ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                                Pakistan
                            </Text>
                            {/* <View className={`px-2 py-1 rounded ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}>
                                <Text className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Fixed</Text>
                            </View> */}
                        </View>
                    </View>
                </ScrollView>

                {/* Fixed Modal Footer */}
                <View className={`px-6 py-4 border-t ${isDark ? 'border-dark-border' : 'border-light-border'}`}>
                    <Button
                        title={editingAddressId ? 'Update Address' : 'Save Address'}
                        onPress={handleSaveAddress}
                        className="w-full py-4"
                        textClassName="font-bold text-lg"
                    />
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );

    return (
        <View className={`flex-1 ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}>
            {/* Header */}
            <View className={`flex-row items-center justify-between px-6 pt-16 pb-4 
        ${isDark ? 'bg-dark-background' : 'bg-light-background'}`}>
                <TouchableOpacity
                    onPress={() => router.back()}
                    className="p-2"
                >
                    <ArrowLeft size={24} color={isDark ? Colors.dark.text : Colors.light.text} />
                </TouchableOpacity>

                <Text className={`text-2xl font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                    Shipping Addresses
                </Text>

                <TouchableOpacity
                    onPress={handleAddAddress}
                    className="p-2"
                >
                    <Plus size={24} color={Colors.primary} />
                </TouchableOpacity>
            </View>

            <ScrollView
                ref={scrollViewRef}
                className="flex-1"
                showsVerticalScrollIndicator={false}
                contentContainerClassName="pb-10"
            >
                {/* Addresses List */}
                {addresses.length > 0 ? (
                    <View className="px-6">
                        <Text className={`text-lg font-bold mb-4 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                            {addresses.length} Saved Address{addresses.length !== 1 ? 'es' : ''}
                        </Text>
                        {addresses.map(renderAddressCard)}
                    </View>
                ) : (
                    <View className="items-center justify-center px-6 py-16">
                        <View className={`w-24 h-24 rounded-full items-center justify-center mb-6
              ${isDark ? 'bg-dark-card' : 'bg-light-card'}`}>
                            <MapPin size={48} color={Colors.primary} />
                        </View>

                        <Text className={`text-2xl font-bold mb-3 text-center ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                            No Addresses Added
                        </Text>

                        <Text className={`text-base text-center mb-8 px-8 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                            Add your first shipping address for faster checkout experience
                        </Text>

                        <Button
                            title="Add Address"
                            onPress={handleAddAddress}
                            className="w-full"
                            variant="secondary"
                        />
                    </View>
                )}

                {/* Info Section */}
                <View className={`mx-6 mt-8 rounded-xl p-5 border
          ${isDark ? 'bg-dark-card border-dark-border' : 'bg-light-card border-light-border'} shadow-md`}>
                    <View className="flex-row items-center mb-4">
                        <View className={`w-10 h-10 rounded-full items-center justify-center 
                ${isDark ? 'bg-dark-background' : 'bg-light-background'} mr-3`}>
                            <MapPin size={20} color={Colors.primary} />
                        </View>
                        <Text className={`text-lg font-bold ${isDark ? 'text-dark-text' : 'text-light-text'}`}>
                            Address Information
                        </Text>
                    </View>

                    <View className="gap-5">
                        <View className="flex-row items-start">
                            <View className={`w-8 h-8 rounded-full items-center justify-center 
                ${isDark ? 'bg-dark-background' : 'bg-light-background'} mr-3`}>
                                <Check size={16} color={Colors.primary} />
                            </View>
                            <Text className={`text-sm flex-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                Your default address will be used for all orders
                            </Text>
                        </View>

                        <View className="flex-row items-start">
                            <View className={`w-8 h-8 rounded-full items-center justify-center 
                ${isDark ? 'bg-dark-background' : 'bg-light-background'} mr-3`}>
                                <HomeIcon size={16} color={Colors.primary} />
                            </View>
                            <Text className={`text-sm flex-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                You can add multiple addresses for different locations
                            </Text>
                        </View>

                        <View className="flex-row items-start">
                            <View className={`w-8 h-8 rounded-full items-center justify-center 
                ${isDark ? 'bg-dark-background' : 'bg-light-background'} mr-3`}>
                                <Edit3 size={16} color={Colors.primary} />
                            </View>
                            <Text className={`text-sm flex-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                Edit or delete addresses anytime from this page
                            </Text>
                        </View>
                    </View>
                </View>
            </ScrollView>

            {renderAddressModal()}
        </View>
    );
}