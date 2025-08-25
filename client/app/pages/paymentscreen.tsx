// import React, { useEffect, useState } from "react";
// import {
//   View,
//   Text,
//   ScrollView,
//   TouchableOpacity,
//   Platform,
//   KeyboardAvoidingView,
//   Alert,
// } from "react-native";
// import { router, useLocalSearchParams } from "expo-router";
// import { ChevronLeft, CreditCard, Truck, Shield, MapPin } from "lucide-react-native";
// import Animated, { FadeInRight, SlideInDown } from "react-native-reanimated";
// import { useTheme } from "../../context/ThemeContext";
// import { useCart } from "../../context/CartContext";
// import Colors from "../../constants/Colors";
// import Button from "../../components/ui/Button";
// import { useStripe } from "@stripe/stripe-react-native";
// import axios from "axios";
// import * as SecureStore from "expo-secure-store";
// interface ShippingData {
//   fullName: string;
//   email: string;
//   phone: string;
//   address: string;
//   city: string;
//   zipCode: string;
// }

// export default function PaymentScreen() {
//   const { isDark } = useTheme();
//   const { items,totalPrice, clearCart } = useCart();
//   const { shippingData } = useLocalSearchParams();
//   const [loading, setLoading] = useState(false);
//   const [paymentSheetLoaded, setPaymentSheetLoaded] = useState(false);
//   const { presentPaymentSheet, initPaymentSheet } = useStripe();
//   const [paymentIntentId, setPaymentIntentId] = useState<string | null>(null);

//   // Parse shipping data from route params
//   const parsedShippingData: ShippingData = shippingData
//     ? JSON.parse(shippingData as string)
//     : {
//         fullName: "",
//         email: "",
//         phone: "",
//         address: "",
//         city: "",
//         zipCode: "",
//       };

//   // Prepare PaymentSheet when component mounts
//   useEffect(() => {
//     const fetchAndPrepare = async () => {
//       const userId = await getUserIdFromSecureStore();
//       if (!userId) {
//         Alert.alert("Error", "User ID not found. Please log in again.");
//         return;
//       }
//       preparePaymentSheet(userId);
//     };
//     fetchAndPrepare();
//   }, []);

//   // Update preparePaymentSheet to accept userId as a parameter
// const preparePaymentSheet = async (userId: string) => {
//   try {
//     setPaymentSheetLoaded(false);
//     const res = await axios.post("http://192.168.10.6:3000/api/v1/payment/create-intent", {
//       userId,
//       shippingData: parsedShippingData,
//       items: items.map((item) => ({
//         productId: item.product._id,
//         quantity: item.quantity,
//       })),
//     });
//     const { clientSecret } = res.data;
//     setPaymentIntentId(clientSecret.split('_secret')[0]);

//     const { error } = await initPaymentSheet({
//       paymentIntentClientSecret: clientSecret,
//       merchantDisplayName: "DreamSpace",
//     });

//     if (!error) setPaymentSheetLoaded(true);
//     else Alert.alert("Error", error.message);
//   } catch (err: any) {
//     Alert.alert("Error", err.message || "PaymentSheet error");
//   }
// };

// //   const preparePaymentSheet = async () => {
// //     try {
// //       setPaymentSheetLoaded(false);
// //       const res = await axios.post("http://192.168.10.6:3000/api/v1/payment/create-intent", {
// //         // amount: Math.round(totalPrice * 100),
// //         //   currency: "usd",
// //         //   shippingData: parsedShippingData,
// //           userId,
// //           shippingData,
// //           items: cartItems.map(item => ({
// //             productId: item.product._id,
// //             quantity: item.quantity,
// //           })),
// //         });
// //       const { clientSecret } = res.data;
// // setPaymentIntentId(clientSecret.split('_secret')[0]); // Stripe clientSecret is like pi_xxx_secret_xxx

// //       const { error } = await initPaymentSheet({
// //         paymentIntentClientSecret: clientSecret,
// //         merchantDisplayName: "DreamSpace",
// //       });

// //       if (!error) setPaymentSheetLoaded(true);
// //       else Alert.alert("Error", error.message);
// //     } catch (err: any) {
// //       Alert.alert("Error", err.message || "PaymentSheet error");
// //     }
// //   };


//   // Function to get userId from SecureStore
//   const getUserIdFromSecureStore = async () => {
//     const customerJson = await SecureStore.getItemAsync("customer");
//     if (!customerJson) return null;
//     try {
//       const customer = JSON.parse(customerJson);
//       return customer._id || customer.id || null;
//     } catch {
//       return null;
//     }
//   };

//   const handlePlaceOrder = async () => {
//     setLoading(true);
//     try {
//       const { error } = await presentPaymentSheet();
//       if (error) {
//         Alert.alert("Payment failed", error.message);
//       } else {
//         // Get userId from SecureStore
//         const userId = await getUserIdFromSecureStore();
//         if (!userId) {
//           Alert.alert("Error", "User ID not found. Please log in again.");
//           setLoading(false);
//           return;
//         }

//         // Transform them before sending:
//         const orderItems = items.map(item => ({
//           productId: item.product._id,
//           name: item.product.name,
//           image: Array.isArray(item.product.images) ? item.product.images[0] : item.product.image, // Use first image if images is an array
//           price: item.product.price,
//           quantity: item.quantity,
//         }));
//         // 1. Save order as pending in your backend
//         await axios.post("http://192.168.10.6:3000/api/v1/order/", {
//           userId: userId, // <-- This is your current user's ID
//           userEmail: parsedShippingData.email,
//           // customerId: paymentIntent.customer, // from Stripe
//           customerId: userId, // from Stripe
//           phone: parsedShippingData.phone,
//           items: orderItems, // your cart items
//           shippingAddress: {
//             address: parsedShippingData.address,
//             city: parsedShippingData.city,
//             postalCode: parsedShippingData.zipCode,
//             country: "US",
//           },
//           paymentMethod: "Card",
//           subtotal: 0,
//           tax: 5,     // calculate if needed
//           shippingPrice: 250, // calculate if needed
//           total: totalPrice,
//           paymentIntentId: paymentIntentId,
//           paymentStatus: "Pending",
//           deliveryStatus: "Pending",
//         });

//         await clearCart();
//         router.push("/(tabs)/cart");
//         Alert.alert("Success", "Payment complete!");
//       }
//     } catch (err: any) {
//       Alert.alert("Error", err.message || "Payment error");
//       // FIX: fetch userId again before calling preparePaymentSheet
//       const userId = await getUserIdFromSecureStore();
//       if (userId) {
//         preparePaymentSheet(userId);
//       }
//     } finally {
//       setLoading(false);
//     }
//   }
//   const handleBack = () => {
//     router.back();
//   };

//   return (
//     <KeyboardAvoidingView
//       className="flex-1"
//       behavior={Platform.OS === "ios" ? "padding" : "height"}
//       keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
//     >
//       <ScrollView
//         className={`flex-1 ${
//           isDark ? "bg-dark-background" : "bg-light-background"
//         }`}
//         showsVerticalScrollIndicator={false}
//       >
//         {/* Header */}
//         <Animated.View
//           entering={SlideInDown.duration(300)}
//           className={`px-4 pb-4 ${
//             isDark ? "bg-dark-background" : "bg-light-background"
//           }`}
//         >
//           <View className="flex-row items-center pt-4">
//             <TouchableOpacity
//               className={`w-10 h-10 rounded-full items-center justify-center mr-3 ${
//                 isDark ? "bg-dark-card" : "bg-light-card"
//               }`}
//               onPress={handleBack}
//             >
//               <ChevronLeft
//                 size={24}
//                 color={isDark ? Colors.dark.text : Colors.light.text}
//               />
//             </TouchableOpacity>
//             <Text
//               className={`text-2xl font-bold ${
//                 isDark ? "text-dark-text" : "text-light-text"
//               }`}
//             >
//               Payment
//             </Text>
//           </View>

//           {/* Progress Steps */}
//           <View className="mt-6 px-8">
//             <View className="flex-row justify-between px-4 items-center mb-4">
//               {[1, 2].map((stepNum) => (
//                 <View
//                   key={stepNum}
//                   className="flex-1 h-1"
//                   style={{
//                     marginRight: stepNum === 1 ? 8 : 0,
//                     backgroundColor:
//                       stepNum > 2
//                         ? isDark
//                           ? Colors.dark.border
//                           : Colors.light.border
//                         : Colors.primary,
//                   }}
//                 />
//               ))}
//             </View>
//             <View className="flex-row justify-between -mt-7">
//               {["Shipping", "Payment"].map((label, index) => (
//                 <View key={label} className="items-center">
//                   <Animated.View
//                     entering={FadeInRight.duration(300)}
//                     className={`w-12 h-12 rounded-full items-center justify-center shadow-sm border-2 top-[-10px]  ${
//                       index < 2
//                         ? "bg-primary"
//                         : isDark
//                         ? "bg-dark-card"
//                         : "bg-light-card"
//                     } ${
//                       index === 1
//                         ? "border-primary"
//                         : "border-transparent"
//                     }`}
//                   >
//                     {index === 0 ? (
//                       <MapPin
//                         size={20}
//                         color={
//                           index < 2 ? Colors.common.white : Colors.primary
//                         }
//                       />
//                     ) : (
//                       <CreditCard
//                         size={20}
//                         color={
//                           index < 2 ? Colors.common.white : Colors.primary
//                         }
//                       />
//                     )}
//                   </Animated.View>
//                   <Text
//                     className={`mt-2 text-sm font-medium ${
//                       isDark ? "text-dark-text" : "text-light-text"
//                     }`}
//                   >
//                     {label}
//                   </Text>
//                 </View>
//               ))}
//             </View>
//           </View>
//         </Animated.View>

//         {/* Form Content */}
//         <View className="flex-1 p-4">
//           <Animated.View entering={FadeInRight.duration(300)}>
//             <Text
//               className={`text-xl font-bold mb-6 ${
//                 isDark ? "text-dark-text" : "text-light-text"
//               }`}
//             >
//               Payment Information
//             </Text>
//             <View className="mb-5">
//               <Text
//                 className={`text-sm font-medium mb-2 ${
//                   isDark ? "text-dark-text" : "text-light-text"
//                 }`}
//               >
//                 Pay securely with Stripe
//               </Text>
//               <Text
//                 className={`text-xs ${
//                   isDark ? "text-dark-secondary-text" : "text-light-secondary-text"
//                 }`}
//               >
//                 Tap "Confirm Order" to open the secure payment form.
//               </Text>
//             </View>
//             <View className="mt-8 space-y-4">
//               <View
//                 className={`p-4 rounded-xl ${
//                   isDark ? "bg-dark-card" : "bg-light-card"
//                 }`}
//               >
//                 <View className="flex-row items-center space-x-3">
//                   <Shield size={24} color={Colors.primary} />
//                   <Text
//                     className={`font-medium ${
//                       isDark ? "text-dark-text" : "text-light-text"
//                     }`}
//                   >
//                     Secure SSL Encryption
//                   </Text>
//                 </View>
//               </View>
//               <View
//                 className={`p-4 rounded-xl ${
//                   isDark ? "bg-dark-card" : "bg-light-card"
//                 }`}
//               >
//                 <View className="flex-row items-center space-x-3">
//                   <Truck size={24} color={Colors.primary} />
//                   <Text
//                     className={`font-medium ${
//                       isDark ? "text-dark-text" : "text-light-text"
//                     }`}
//                   >
//                     Free Standard Shipping (3-5 Days)
//                   </Text>
//                 </View>
//               </View>
//             </View>
//           </Animated.View>
//         </View>

//         {/* Sticky Footer */}
//         <Animated.View
//           entering={SlideInDown.duration(500)}
//           className={`p-4 border-t ${
//             isDark
//               ? "bg-dark-card border-dark-border"
//               : "bg-light-card border-light-border"
//           }`}
//         >
//           <View className="flex-row justify-between items-center mb-4">
//             <Text
//               className={`text-base ${
//                 isDark
//                   ? "text-dark-secondary-text"
//                   : "text-light-secondary-text"
//               }`}
//             >
//               Total Amount
//             </Text>
//             <Text
//               className={`text-2xl font-bold ${
//                 isDark ? "text-dark-text" : "text-light-text"
//               }`}
//             >
//               ${totalPrice.toFixed(2)}
//             </Text>
//           </View>
//           <Button
//             title="Confirm Order"
//             onPress={handlePlaceOrder}
//             loading={loading}
//             disabled={!paymentSheetLoaded}
//             className="h-14 rounded-xl"
//             textClassName="text-base font-medium"
//           />
//         </Animated.View>
//       </ScrollView>
//     </KeyboardAvoidingView>
//   );
// }





import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Platform,
  KeyboardAvoidingView,
  Alert,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ChevronLeft, CreditCard, Truck, Shield, MapPin, Info } from "lucide-react-native";
import Animated, { FadeInRight, SlideInDown, FadeIn } from "react-native-reanimated";
import { useTheme } from "../../context/ThemeContext";
import { useCart } from "../../context/CartContext";
import Colors from "../../constants/Colors";
import Button from "../../components/ui/Button";
import { useStripe } from "@stripe/stripe-react-native";
import axios from "axios";
import * as SecureStore from "expo-secure-store";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import { API_ENDPOINTS, buildURL } from "../../config/api";
import { getKeyboardAvoidingProps } from "@/utils/platformStyles";

interface ShippingData {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  zipCode: string;
}

interface CartItem {
  product: {
    _id: string;
    name: string;
    price: number;
    images?: string[];
    image?: string;
  };
  quantity: number;
}

export default function PaymentScreen() {
  const { isDark } = useTheme();
  const {
    items,
    subtotal,
    taxAmount,
    shippingCost,
    totalPrice,
    clearCart
  } = useCart();
  const { shippingData } = useLocalSearchParams();
  const [loading, setLoading] = useState(false);
  const [paymentSheetLoaded, setPaymentSheetLoaded] = useState(false);
  const { presentPaymentSheet, initPaymentSheet } = useStripe();
  const [paymentIntentId, setPaymentIntentId] = useState<string | null>(null);
  const [showOrderConfirm, setShowOrderConfirm] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'Card' | 'COD'>('Card');

  // Parse shipping data from route params
  const parsedShippingData: ShippingData = shippingData
    ? JSON.parse(shippingData as string)
    : {
      fullName: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      zipCode: "",
    };

  // Get userId from SecureStore
  const getUserIdFromSecureStore = async () => {
    const customerJson = await SecureStore.getItemAsync("customer");
    if (!customerJson) return null;
    try {
      const customer = JSON.parse(customerJson);
      return customer._id || customer.id || null;
    } catch {
      return null;
    }
  };

  // Prepare PaymentSheet when component mounts or payment method changes
  useEffect(() => {
    const fetchAndPrepare = async () => {
      // Only prepare payment sheet if Card payment is selected
      if (selectedPaymentMethod === 'Card') {
        const userId = await getUserIdFromSecureStore();
        if (!userId) {
          Alert.alert("Error", "User ID not found. Please log in again.");
          return;
        }
        preparePaymentSheet(userId);
      } else {
        // For COD, no payment sheet preparation needed
        // Reset payment sheet state to prevent confusion
        setPaymentSheetLoaded(false);
        setPaymentIntentId(null);
      }
    };
    fetchAndPrepare();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPaymentMethod]); // Only run when payment method changes

  const getFirstImageUrl = (images?: { url: string }[] | string[]) => {
    if (!images || images.length === 0) return "";
    if (typeof images[0] === "string") return images[0] as string;
    // @ts-ignore
    return images[0].url;
  };

  // Prepare PaymentSheet and get client secret from backend
  const preparePaymentSheet = async (userId: string) => {
    try {
      setPaymentSheetLoaded(false);
      const res = await axios.post(buildURL(API_ENDPOINTS.PAYMENT.CREATE_INTENT), {
        userId,
        shippingData: parsedShippingData,
        totalAmount: totalPrice, // Send the calculated total including tax and shipping
        // Usage:
        items: items.map((item: any) => ({
          productId: item.product._id,
          quantity: item.quantity,
          image: getFirstImageUrl(item.product.images),
        }))
      });
      const { clientSecret, paymentIntentId } = res.data;
      setPaymentIntentId(paymentIntentId);

      const { error } = await initPaymentSheet({
        paymentIntentClientSecret: clientSecret,
        merchantDisplayName: "DreamSpace",
        returnURL: "myapp://stripe-redirect",
      });

      if (!error) setPaymentSheetLoaded(true);
      else Alert.alert("Error", error.message);
    } catch (err: any) {
      Alert.alert("Error", err.message || "PaymentSheet error");
    }
  };

  // Handle payment and post-payment actions
  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      if (selectedPaymentMethod === 'COD') {
        // Handle COD order
        const userId = await getUserIdFromSecureStore();
        if (!userId) {
          Alert.alert("Error", "User not found. Please login again.");
          return;
        }

        const cartItems = items.map((item: any) => ({
          productId: item.product._id,
          quantity: item.quantity,
        }));

        const response = await axios.post(
          buildURL("/payment/create-cod-order"),
          {
            userId,
            shippingData: parsedShippingData,
            items: cartItems,
          }
        );

        if (response.data.success) {
          await clearCart();
          Alert.alert(
            "Order Placed Successfully!",
            `Your COD order has been confirmed.\nOrder ID: ${response.data.orderId}\nTotal: Rs. ${response.data.orderDetails.total.toFixed(2)}\n\nPayment will be collected upon delivery.`,
            [
              {
                text: "OK",
                onPress: () => router.push("/(tabs)")
              }
            ]
          );
        } else {
          Alert.alert("Error", response.data.error || "Failed to place COD order");
        }
      } else {
        // Handle Card payment with Stripe
        const { error } = await presentPaymentSheet();
        if (error) {
          Alert.alert("Payment failed", error.message);
        } else {
          await clearCart();
          router.push("/(tabs)/cart");
          Alert.alert("Success", "Payment complete!");
        }
      }
    } catch (err: any) {
      console.error("Order error:", err);
      Alert.alert("Error", err.response?.data?.error || err.message || "Failed to place order");

      // Optionally, re-prepare payment sheet if needed for card payments
      if (selectedPaymentMethod === 'Card') {
        const userId = await getUserIdFromSecureStore();
        if (userId) {
          preparePaymentSheet(userId);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <KeyboardAvoidingView
      className="flex-1"
      {...getKeyboardAvoidingProps()}
    >
      <ScrollView
        className={`flex-1 ${isDark ? "bg-dark-background" : "bg-light-background"}`}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View
          entering={SlideInDown.duration(300)}
          className={`px-4 pb-4 ${isDark ? "bg-dark-background" : "bg-light-background"}`}
        >
          <View className="flex-row items-center pt-4">
            <TouchableOpacity
              className={`w-10 h-10 rounded-full items-center justify-center mr-3 ${isDark ? "bg-dark-card" : "bg-light-card"}`}
              onPress={handleBack}
            >
              <ChevronLeft
                size={24}
                color={isDark ? Colors.dark.text : Colors.light.text}
              />
            </TouchableOpacity>
            <Text
              className={`text-2xl font-bold ${isDark ? "text-dark-text" : "text-light-text"}`}
            >
              Payment
            </Text>
          </View>

          {/* Progress Steps */}
          <Animated.View entering={FadeIn.duration(400)} className="mt-6 px-10">
            <View className="flex-row justify-between items-center mb-4">
              {[1, 2].map((stepNum) => (
                <View
                  key={stepNum}
                  className="flex-1 h-1.5 rounded-full"
                  style={{
                    marginRight: stepNum === 1 ? 8 : 0,
                    backgroundColor:
                      stepNum > 2
                        ? isDark
                          ? Colors.dark.border
                          : Colors.light.border
                        : Colors.primary,
                  }}
                />
              ))}
            </View>
            <View className="flex-row justify-between -mt-10 -mr-7 -ml-7">
              {["Shipping", "Payment"].map((label, index) => (
                <View key={label} className="items-center">
                  <Animated.View
                    entering={FadeInRight.duration(300)}
                    className={`w-12 h-12 rounded-full items-center justify-center shadow-sm border-2 ${index === 1
                      ? "bg-primary border-primary"
                      : isDark
                        ? "bg-dark-card border-dark-border"
                        : "bg-light-card border-light-border"
                      }`}
                  >
                    {index === 0 ? (
                      <MapPin
                        size={20}
                        color={
                          index === 0 ? Colors.common.white : Colors.primary
                        }
                      />
                    ) : (
                      <CreditCard
                        size={20}
                        color={
                          index === 1 ? Colors.common.white : Colors.primary
                        }
                      />
                    )}
                  </Animated.View>
                  <Text
                    className={`mt-2 text-sm font-medium ${isDark ? "text-dark-text" : "text-light-text"
                      }`}
                  >
                    {label}
                  </Text>
                </View>
              ))}
            </View>
          </Animated.View>
        </Animated.View>

        {/* Form Content */}
        <View className="flex-1 p-4">
          <Animated.View entering={FadeInRight.duration(300)}>
            <Text
              className={`text-xl font-bold mb-6 ${isDark ? "text-dark-text" : "text-light-text"
                }`}
            >
              Payment Information
            </Text>

            {/* Payment Method Selection */}
            <View className="mb-6">
              <Text className={`text-base font-medium mb-3 ${isDark ? "text-dark-text" : "text-light-text"}`}>
                Choose Payment Method
              </Text>

              <View className="flex-row space-x-4">
                <TouchableOpacity
                  onPress={() => setSelectedPaymentMethod('Card')}
                  className={`flex-1 flex-row items-center p-4 rounded-xl border-2 ${selectedPaymentMethod === 'Card'
                    ? 'border-primary bg-primary/10'
                    : isDark ? 'border-dark-border bg-dark-card' : 'border-light-border bg-light-card'
                    }`}
                >
                  <CreditCard
                    size={20}
                    color={selectedPaymentMethod === 'Card' ? Colors.primary : (isDark ? Colors.dark.text : Colors.light.text)}
                  />
                  <View className="ml-3 flex-1">
                    <Text
                      className={`font-medium ${selectedPaymentMethod === 'Card'
                        ? 'text-primary'
                        : isDark ? 'text-dark-text' : 'text-light-text'
                        }`}
                    >
                      Card Payment
                    </Text>
                    <Text
                      className={`text-xs ${selectedPaymentMethod === 'Card'
                        ? 'text-primary/70'
                        : isDark ? 'text-dark-secondary-text' : 'text-light-secondary-text'
                        }`}
                    >
                      Pay online with card
                    </Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setSelectedPaymentMethod('COD')}
                  className={`flex-1 flex-row items-center p-4 rounded-xl border-2 ${selectedPaymentMethod === 'COD'
                    ? 'border-primary bg-primary/10'
                    : isDark ? 'border-dark-border bg-dark-card' : 'border-light-border bg-light-card'
                    }`}
                >
                  <Truck
                    size={20}
                    color={selectedPaymentMethod === 'COD' ? Colors.primary : (isDark ? Colors.dark.text : Colors.light.text)}
                  />
                  <View className="ml-3 flex-1">
                    <Text
                      className={`font-medium ${selectedPaymentMethod === 'COD'
                        ? 'text-primary'
                        : isDark ? 'text-dark-text' : 'text-light-text'
                        }`}
                    >
                      Cash on Delivery
                    </Text>
                    <Text
                      className={`text-xs ${selectedPaymentMethod === 'COD'
                        ? 'text-primary/70'
                        : isDark ? 'text-dark-secondary-text' : 'text-light-secondary-text'
                        }`}
                    >
                      Pay when delivered
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>

            {/* Payment Card - Only show for Card payment */}
            {selectedPaymentMethod === 'Card' && (
              <View className="mb-6">
                <View className={`p-5 rounded-xl ${isDark ? "bg-dark-card" : "bg-light-card"} border border-primary`}>
                  <View className="flex-row items-center mb-4">
                    <CreditCard size={24} color={Colors.primary} />
                    <Text className={`font-bold ml-3 ${isDark ? "text-dark-text" : "text-light-text"}`}>
                      Secure Payment
                    </Text>
                  </View>

                  <View className="flex-row items-center justify-between mb-3">
                    <Text className={`${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"}`}>
                      Payment Method
                    </Text>
                    <Text className={`font-medium ${isDark ? "text-dark-text" : "text-light-text"}`}>
                      Stripe
                    </Text>
                  </View>

                  <View className="flex-row items-center justify-between">
                    <Text className={`${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"}`}>
                      Merchant
                    </Text>
                    <Text className={`font-medium ${isDark ? "text-dark-text" : "text-light-text"}`}>
                      DreamSpace
                    </Text>
                  </View>
                </View>

                <View className={`mt-3 flex-row items-center p-3 rounded-lg ${isDark ? "bg-blue-900/20" : "bg-blue-100"}`}>
                  <Info size={18} color={Colors.primary} />
                  <Text className={`text-sm ml-2 ${isDark ? "text-blue-200" : "text-blue-700"}`}>
                    Tap "Proceed to Payment" to open secure payment form
                  </Text>
                </View>
              </View>
            )}

            {/* COD Information - Only show for COD payment */}
            {selectedPaymentMethod === 'COD' && (
              <View className="mb-6">
                <View className={`p-5 rounded-xl ${isDark ? "bg-dark-card" : "bg-light-card"} border border-primary`}>
                  <View className="flex-row items-center mb-4">
                    <Truck size={24} color={Colors.primary} />
                    <Text className={`font-bold ml-3 ${isDark ? "text-dark-text" : "text-light-text"}`}>
                      Cash on Delivery
                    </Text>
                  </View>

                  <View className="space-y-2">
                    <View className="flex-row items-center">
                      <View className="w-2 h-2 rounded-full bg-primary mr-2" />
                      <Text className={`text-sm ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"}`}>
                        No advance payment required
                      </Text>
                    </View>
                    <View className="flex-row items-center">
                      <View className="w-2 h-2 rounded-full bg-primary mr-2" />
                      <Text className={`text-sm ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"}`}>
                        Pay in cash when order is delivered
                      </Text>
                    </View>
                    <View className="flex-row items-center">
                      <View className="w-2 h-2 rounded-full bg-primary mr-2" />
                      <Text className={`text-sm ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"}`}>
                        Order confirmed immediately
                      </Text>
                    </View>
                  </View>
                </View>

                <View className={`mt-3 flex-row items-center p-3 rounded-lg ${isDark ? "bg-green-900/20" : "bg-green-100"}`}>
                  <Info size={18} color={Colors.primary} />
                  <Text className={`text-sm ml-2 ${isDark ? "text-green-200" : "text-green-700"}`}>
                    Your order will be confirmed and prepared for delivery
                  </Text>
                </View>
              </View>
            )}

            {/* Security Card */}
            <View className="mb-6">
              <Text className={`text-base font-medium mb-3 ${isDark ? "text-dark-text" : "text-light-text"}`}>
                Security & Shipping
              </Text>

              <View className={`p-5 rounded-xl mb-4 ${isDark ? "bg-dark-card" : "bg-light-card"} border border-primary`}>
                <View className="flex-row items-center">
                  <Shield size={24} color={Colors.primary} />
                  <Text className={`font-bold ml-3 ${isDark ? "text-dark-text" : "text-light-text"}`}>
                    Security Features
                  </Text>
                </View>
                <View className="mt-3">
                  <View className="flex-row items-center mb-2">
                    <View className="w-2 h-2 rounded-full bg-primary mr-2" />
                    <Text className={`text-sm ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"}`}>
                      SSL Encryption
                    </Text>
                  </View>
                  <View className="flex-row items-center mb-2">
                    <View className="w-2 h-2 rounded-full bg-primary mr-2" />
                    <Text className={`text-sm ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"}`}>
                      PCI Compliance
                    </Text>
                  </View>
                  <View className="flex-row items-center">
                    <View className="w-2 h-2 rounded-full bg-primary mr-2" />
                    <Text className={`text-sm ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"}`}>
                      Fraud Protection
                    </Text>
                  </View>
                </View>
              </View>

              <View className={`p-5 rounded-xl ${isDark ? "bg-dark-card" : "bg-light-card"} border border-primary`}>
                <View className="flex-row items-center">
                  <Truck size={24} color={Colors.primary} />
                  <Text className={`font-bold ml-3 ${isDark ? "text-dark-text" : "text-light-text"}`}>
                    Shipping Information
                  </Text>
                </View>
                <View className="mt-3">
                  <View className="flex-row items-center mb-2">
                    <View className="w-2 h-2 rounded-full bg-primary mr-2" />
                    <Text className={`text-sm ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"}`}>
                      Standard Shipping (Rs. 2.00)
                    </Text>
                  </View>
                  <View className="flex-row items-center">
                    <View className="w-2 h-2 rounded-full bg-primary mr-2" />
                    <Text className={`text-sm ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"}`}>
                      Estimated Delivery: 3-5 business days
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </Animated.View>
        </View>

        {/* Sticky Footer */}
        <Animated.View
          entering={SlideInDown.duration(500)}
          className={`p-6 border-t ${isDark
            ? "bg-dark-card border-dark-border"
            : "bg-light-card border-light-border"
            }`}
        >
          <Text className={`text-lg font-bold mb-4 ${isDark ? "text-dark-text" : "text-light-text"}`}>
            Order Summary
          </Text>

          {/* Price Breakdown */}
          <View className="mb-5">
            <View className="flex-row justify-between items-center mb-3 py-2 border-b border-gray-300">
              <Text className={`text-base ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"}`}>
                Subtotal
              </Text>
              <Text className={`text-base ${isDark ? "text-dark-text" : "text-light-text"}`}>
                Rs. {subtotal.toFixed(2)}
              </Text>
            </View>

            <View className="flex-row justify-between items-center mb-3 py-2 border-b border-gray-300">
              <Text className={`text-base ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"}`}>
                Tax (5%)
              </Text>
              <Text className={`text-base ${isDark ? "text-dark-text" : "text-light-text"}`}>
                Rs. {taxAmount.toFixed(2)}
              </Text>
            </View>

            <View className="flex-row justify-between items-center mb-3 py-2 border-b border-gray-300">
              <Text className={`text-base ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"}`}>
                Shipping
              </Text>
              <Text className={`text-base ${isDark ? "text-dark-text" : "text-light-text"}`}>
                Rs. {shippingCost.toFixed(2)}
              </Text>
            </View>

            <View className="flex-row justify-between items-center pt-3 mt-2">
              <Text className={`text-lg font-bold ${isDark ? "text-dark-text" : "text-light-text"}`}>
                Total Amount
              </Text>
              <Text className={`text-xl font-bold ${isDark ? "text-dark-text" : "text-light-text"}`}>
                Rs. {totalPrice.toFixed(2)}
              </Text>
            </View>
          </View>

          <Button
            title={selectedPaymentMethod === 'COD' ? "Place COD Order" : "Proceed to Payment"}
            onPress={() => setShowOrderConfirm(true)}
            loading={loading}
            disabled={selectedPaymentMethod === 'Card' && !paymentSheetLoaded}
            className="h-14 rounded-xl"
            textClassName="text-base font-bold"
          />
          {/* ConfirmDialog for order confirmation */}
          <ConfirmDialog
            visible={showOrderConfirm}
            title={selectedPaymentMethod === 'COD' ? "Confirm COD Order?" : "Confirm Your Order?"}
            description={
              selectedPaymentMethod === 'COD'
                ? "Your order will be confirmed and you'll pay cash when it's delivered to your address."
                : "Are you sure you want to place this order and proceed to payment?"
            }
            iconType="default"
            confirmLabel={selectedPaymentMethod === 'COD' ? "Place Order" : "Proceed to Payment"}
            cancelLabel="Cancel"
            onConfirm={async () => {
              setShowOrderConfirm(false);
              await handlePlaceOrder();
            }}
            onCancel={() => setShowOrderConfirm(false)}
            loading={loading}
          />
          <Text className={`text-xs text-center mt-4 ${isDark ? "text-dark-secondary-text" : "text-light-secondary-text"}`}>
            By confirming your order, you agree to our Terms of Service and Privacy Policy
          </Text>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}