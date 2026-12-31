import SafeScreen from '@/components/SafeScreen';
import { useOrders } from '@/hooks/useOrders';
import { getErrorMessage, useApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Ionicons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

function OrdersScreen() {
  const {
    data: orders,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useOrders();
  const api = useApi();
  const queryClient = useQueryClient();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDeleteOrder = (orderId: string) => {
    Alert.alert('Delete order', 'Remove this order from your history?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          setDeletingId(orderId);
          try {
            await api.delete(`/orders/${orderId}`);
            await queryClient.invalidateQueries({ queryKey: ['orders'] });
          } catch (deleteError) {
            Alert.alert('Delete failed', getErrorMessage(deleteError));
          } finally {
            setDeletingId(null);
          }
        },
      },
    ]);
  };

  return (
    <SafeScreen>
      {/* Header */}
      <View className="px-6 pb-5 border-b-[3px] border-text-primary flex-row items-center">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Ionicons name="arrow-back" size={28} color="#26324A" />
        </TouchableOpacity>
        <Text className="text-text-primary text-2xl font-bold">My Orders</Text>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#FF6B6B" />
          <Text className="text-text-secondary mt-4">Loading orders...</Text>
        </View>
      ) : isError ? (
        <View className="flex-1 items-center justify-center px-6">
          <Ionicons name="alert-circle-outline" size={64} color="#FF6B6B" />
          <Text className="text-text-primary font-semibold text-xl mt-4">
            Failed to load orders
          </Text>
          <Text className="text-text-secondary text-center mt-2">
            {getErrorMessage(error)}
          </Text>
          <TouchableOpacity
            className="bg-primary rounded-2xl px-6 py-3 mt-6"
            onPress={() => refetch()}
          >
            <Text className="text-background font-bold">Try again</Text>
          </TouchableOpacity>
        </View>
      ) : !orders || orders.length === 0 ? (
        <View className="flex-1 items-center justify-center px-6">
          <Ionicons name="receipt-outline" size={80} color="#666" />
          <Text className="text-text-primary font-semibold text-xl mt-4">
            No orders yet
          </Text>
          <Text className="text-text-secondary text-center mt-2">
            Your order history will appear here
          </Text>
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => {
                refetch();
              }}
              tintColor="#FF6B6B"
            />
          }
        >
          <View className="px-6 py-4">
            {orders.map((order) => {
              const totalItems = order.items.reduce(
                (sum, item) => sum + item.quantity,
                0,
              );

              return (
                <View
                  key={order._id}
                  className="bg-white rounded-[26px] p-5 mb-4 border-[3px] border-text-primary"
                >
                  <View className="flex-row mb-4">
                    <View className="relative">
                      <Image
                        source={order.items[0]?.imageUrl || ''}
                        style={{ height: 80, width: 80, borderRadius: 8 }}
                        contentFit="cover"
                      />
                      {order.items.length > 1 && (
                        <View className="absolute -bottom-1 -right-1 bg-primary rounded-full size-7 items-center justify-center">
                          <Text className="text-background text-xs font-bold">
                            +{order.items.length - 1}
                          </Text>
                        </View>
                      )}
                    </View>

                    <View className="flex-1 ml-4">
                      <Text className="text-text-primary font-bold text-base mb-1">
                        Order #{order._id.slice(-8).toUpperCase()}
                      </Text>
                      <Text className="text-text-secondary text-sm">
                        {formatDate(order.createdAt)}
                      </Text>
                    </View>
                    <TouchableOpacity
                      className="size-10 items-center justify-center"
                      activeOpacity={0.7}
                      onPress={() => handleDeleteOrder(order._id)}
                      disabled={deletingId === order._id}
                      accessibilityRole="button"
                      accessibilityLabel={`Delete order ${order._id.slice(-8).toUpperCase()}`}
                    >
                      {deletingId === order._id ? (
                        <ActivityIndicator size="small" color="#EF4444" />
                      ) : (
                        <Ionicons
                          name="trash-outline"
                          size={22}
                          color="#EF4444"
                        />
                      )}
                    </TouchableOpacity>
                  </View>

                  {order.items.map((item, index) => (
                    <Text
                      key={`${item.productId}-${index}`}
                      className="text-text-secondary text-sm"
                      numberOfLines={1}
                    >
                      {item.name} × {item.quantity}
                    </Text>
                  ))}

                  <View className="border-t border-background-lighter pt-3 mt-3 flex-row justify-between items-center">
                    <Text className="text-text-secondary text-xs">
                      {totalItems} items
                    </Text>
                    <Text className="text-primary font-bold text-xl">
                      {order.total.toFixed(2)} DZD
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>
      )}
    </SafeScreen>
  );
}

export default OrdersScreen;
