import React, { useState } from 'react';
import { FlatList, TextInput, TouchableOpacity, View, RefreshControl, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useOrders } from '../../context/OrderContext';
import OrderCard from '../../components/Orders/OrderCard';
import type { Order } from '../../types/Order';
import { Search, Filter, Package, ShoppingBag, ArrowLeft } from 'lucide-react-native';
import { useTheme } from '@/context/ThemeContext';
import Colors from '@/constants/Colors';

const statusFilters = [
  { id: 'all', label: 'All Orders', count: 0 },
  { id: 'Pending', label: 'Pending', count: 0 },
  { id: 'Processing', label: 'Processing', count: 0 },
  { id: 'Shipped', label: 'Shipped', count: 0 },
  { id: 'Delivered', label: 'Delivered', count: 0 },
  { id: 'Cancelled', label: 'Cancelled', count: 0 },
];

export default function OrderPage() {
  const { orders, loading, fetchOrders } = useOrders();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const { isDark } = useTheme();
  
  // Theme variables
  const theme = isDark ? Colors.dark : Colors.light;
  const common = Colors.common;

  const handleViewDetails = (orderId: string) => {
    router.push(`/pages/order-details/${orderId}`);
  };

  const handleGoBack = () => {
    router.back();
  };

  // Calculate counts for each status
  const filtersWithCounts = statusFilters.map(filter => ({
    ...filter,
    count: filter.id === 'all' 
      ? orders.length 
      : orders.filter(order => order.deliveryStatus === filter.id).length
  }));
  
  // Filter orders based on search and status
  const filteredOrders = orders.filter(order => {
    const searchLower = searchQuery.toLowerCase();
    
    // Check if search matches order ID (last 6 characters)
    const shortId = order._id.slice(-6).toLowerCase();
    const matchesId = shortId.includes(searchLower);
    
    // Check if search matches any product name
    const matchesProduct = order.items.some(item => 
      item.name.toLowerCase().includes(searchLower)
    );
    
    // Check status filter
    const matchesStatus = selectedFilter === 'all' || 
                          order.deliveryStatus === selectedFilter;
    
    return (matchesId || matchesProduct) && matchesStatus;
  });

  const renderFilterChip = ({ item }: { item: typeof filtersWithCounts[0] }) => (
    <TouchableOpacity
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginRight: 12,
        borderWidth: 1,
        backgroundColor: selectedFilter === item.id 
          ? Colors.primary 
          : theme.inputBackground,
        borderColor: selectedFilter === item.id 
          ? Colors.primary 
          : theme.border
      }}
      onPress={() => setSelectedFilter(item.id)}
    >
      <Text style={{
        fontFamily: 'Poppins-Medium',
        fontSize: 14,
        color: selectedFilter === item.id 
          ? common.white 
          : theme.secondaryText
      }}>
        {item.label}
      </Text>
      {item.count > 0 && (
        <View style={{
          marginLeft: 8,
          paddingHorizontal: 8,
          paddingVertical: 2,
          borderRadius: 10,
          minWidth: 20,
          alignItems: 'center',
          backgroundColor: selectedFilter === item.id 
            ? 'rgba(255, 255, 255, 0.3)' 
            : Colors.primary
        }}>
          <Text style={{
            fontSize: 12,
            fontFamily: 'Poppins-Bold',
            color: common.white
          }}>
            {item.count}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );

  const renderOrderCard = ({ item }: { item: Order }) => (
    <OrderCard 
      order={item} 
      handleViewDetails={() => handleViewDetails(item._id)} 
    />
  );

  const renderEmptyState = () => (
    <View style={{ 
      alignItems: 'center', 
      justifyContent: 'center', 
      paddingVertical: 60,
      paddingHorizontal: 24
    }}>
      <Package size={80} color={isDark ? theme.secondaryText : theme.border} />
      <Text style={{
        fontSize: 24,
        fontFamily: 'Poppins-Bold',
        marginTop: 24,
        marginBottom: 12,
        textAlign: 'center',
        color: theme.text
      }}>
        {searchQuery || selectedFilter !== 'all' 
          ? 'No orders found' 
          : 'No orders yet'
        }
      </Text>
      <Text style={{
        fontSize: 16,
        fontFamily: 'Poppins-Regular',
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: 32,
        color: theme.secondaryText
      }}>
        {searchQuery || selectedFilter !== 'all'
          ? 'Try adjusting your search or filters'
          : 'Your orders will appear here once you make a purchase'
        }
      </Text>
      {!searchQuery && selectedFilter === 'all' && (
        <TouchableOpacity 
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: Colors.primary,
            paddingHorizontal: 24,
            paddingVertical: 12,
            borderRadius: 12,
            shadowColor: Colors.primary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 6,
          }}
          onPress={() => {/* Navigate to shop */}}
        >
          <ShoppingBag size={20} color={common.white} />
          <Text style={{
            color: common.white,
            fontSize: 16,
            fontFamily: 'Poppins-SemiBold',
            marginLeft: 8
          }}>
            Start Shopping
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={{ 
      flex: 1, 
      backgroundColor: theme.background 
    }}>
      {/* Header with Back Button */}
      <View style={{ 
        paddingHorizontal: 24, 
        paddingTop: 60, 
        paddingBottom: 16 
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
          <TouchableOpacity 
            onPress={handleGoBack}
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: theme.inputBackground,
              marginRight: 12
            }}
          >
            <ArrowLeft 
              size={24} 
              color={theme.text} 
            />
          </TouchableOpacity>
          <View>
            <Text style={{
              fontSize: 28,
              fontFamily: 'Poppins-Bold',
              marginBottom: 4,
              color: theme.text
            }}>
              My Orders
            </Text>
            <Text style={{
              fontSize: 16,
              fontFamily: 'Poppins-Regular',
              color: theme.secondaryText
            }}>
              Track and manage your orders
            </Text>
          </View>
        </View>
      </View>
      
      {/* Search Bar */}
      <View style={{ 
        flexDirection: 'row', 
        paddingHorizontal: 24, 
        marginBottom: 16 
      }}>
        <View style={{
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          height: 50,
          borderRadius: 12,
          paddingHorizontal: 16,
          marginRight: 12,
          backgroundColor: theme.inputBackground
        }}>
          <Search 
            size={20} 
            color={isDark ? theme.secondaryText : theme.border} 
            style={{ marginRight: 12 }}
          />
          <TextInput
            style={{
              flex: 1,
              height: '100%',
              fontSize: 16,
              fontFamily: 'Poppins-Regular',
              color: theme.text
            }}
            placeholder="Search orders..."
            placeholderTextColor={theme.secondaryText}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        
        <TouchableOpacity 
          style={{
            width: 50,
            height: 50,
            borderRadius: 12,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: theme.inputBackground
          }}
        >
          <Filter size={20} color={theme.text} />
        </TouchableOpacity>
      </View>
      
      {/* Filter Chips */}
      <View style={{ marginBottom: 16 }}>
        <FlatList
          data={filtersWithCounts}
          renderItem={renderFilterChip}
          keyExtractor={item => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 24 }}
        />
      </View>
      
      {/* Results Count */}
      <View style={{ paddingHorizontal: 24, marginBottom: 16 }}>
        <Text style={{
          fontSize: 14,
          fontFamily: 'Poppins-Regular',
          color: theme.secondaryText
        }}>
          {filteredOrders.length} {filteredOrders.length === 1 ? 'order' : 'orders'} found
        </Text>
      </View>
      
      {/* Orders List */}
      <FlatList
        data={filteredOrders}
        renderItem={renderOrderCard}
        keyExtractor={item => item._id}
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl 
            refreshing={loading} 
            onRefresh={fetchOrders}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
      />
    </View>
  );
}

// import React from "react";
// import { ScrollView, Text, RefreshControl } from "react-native";
// import { useRouter } from "expo-router";
// import { useOrders } from "../../context/OrderContext";
// import OrderCard from "../../components/Orders/OrderCard";
// import type { Order } from "../../types/Order";

// export default function OrderPage() {
//   const { orders, loading, fetchOrders } = useOrders();
//   const router = useRouter();

//   const handleViewDetails = (orderId: string) => {
//     router.push(`/pages/order-details/${orderId}`);
//   };

//   return (
//     <ScrollView
//       style={{ flex: 1, backgroundColor: "#f8f8f8", padding: 16 }}
//       refreshControl={
//         <RefreshControl refreshing={loading} onRefresh={fetchOrders} />
//       }
//     >
//       <Text style={{ fontSize: 24, fontWeight: "bold", marginBottom: 16 }}>
//         My Orders
//       </Text>
//       {orders.length === 0 && !loading && (
//         <Text style={{ textAlign: "center", marginTop: 32 }}>
//           No orders found.
//         </Text>
//       )}
//       {orders.map((order: Order) => (
//         <OrderCard
//           key={order._id}
//           order={order}
//           handleViewDetails={() => handleViewDetails(order._id)}
//         />
//       ))}
//     </ScrollView>
//   );
// }
// // import React, { useEffect } from "react";
// // import { View, Text, ScrollView, RefreshControl } from "react-native";
// // import { useOrders } from "../../context/OrderContext";
// // import OrderCard from "../../components/Orders/OrderCard";

// // export default function OrderPage() {
// //   const { orders, loading, fetchOrders, cancelOrder } = useOrders();

// //   useEffect(() => {
// //     fetchOrders();
// //   }, []);

// //   return (
// //     <ScrollView
// //       style={{ flex: 1, backgroundColor: "#f8f8f8", padding: 16 }}
// //       refreshControl={
// //         <RefreshControl refreshing={loading} onRefresh={fetchOrders} />
// //       }
// //     >
// //       <Text style={{ fontSize: 24, fontWeight: "bold", marginBottom: 16 }}>
// //         My Orders
// //       </Text>
// //       {orders.length === 0 && !loading && (
// //         <Text style={{ textAlign: "center", marginTop: 32 }}>
// //           No orders found.
// //         </Text>
// //       )}
// //       {orders.map((order) => (
// //         <OrderCard key={order._id} order={order} onCancel={cancelOrder} />
// //       ))}
// //     </ScrollView>
// //   );
// // }


// import React, { useEffect } from "react";
// import { View, Text, ScrollView, RefreshControl } from "react-native";
// import { useRouter } from "expo-router";
// import { useOrders } from "../../context/OrderContext";
// import OrderCard from "../../components/Orders/OrderCard";
// import type { Order } from "../../types/Order"; // <-- Use shared type

// export default function OrderPage() {
//   const { orders, loading, fetchOrders, cancelOrder } = useOrders();
//   const router = useRouter();

//   useEffect(() => {
//     fetchOrders();
//   }, []);

//   const handleViewDetails = (orderId: string) => {
//     router.push(`/pages/order-details/${orderId}`);
//   };

//   return (
//     <ScrollView
//       style={{ flex: 1, backgroundColor: "#f8f8f8", padding: 16 }}
//       refreshControl={
//         <RefreshControl refreshing={loading} onRefresh={fetchOrders} />
//       }
//     >
//       <Text style={{ fontSize: 24, fontWeight: "bold", marginBottom: 16 }}>
//         My Orders
//       </Text>
//       {orders.length === 0 && !loading && (
//         <Text style={{ textAlign: "center", marginTop: 32 }}>
//           No orders found.
//         </Text>
//       )}
//       {orders.map((order: Order) => (
//         <OrderCard
//           key={order._id}
//           order={order}
//           onViewDetails={() => handleViewDetails(order._id)}
//         />
//       ))}
//     </ScrollView>
//   );
// }