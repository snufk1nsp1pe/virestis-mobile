import SafeScreen from "@/components/SafeScreen";
import OrderSummary from "@/components/OrderSummary";
import useCart from "@/hooks/useCart";
import { getErrorMessage, useApi } from "@/lib/api";
import { Ionicons } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";

const CartScreen = () => {
  const api = useApi();
  const queryClient = useQueryClient();
  const { items, cartItemCount, cartTotal, clearCart, removeFromCart, updateQuantity } = useCart();
  const [placing, setPlacing] = useState(false);

  const handleRemoveItem = (productId: string, productName: string) => {
    Alert.alert("Remove Item", `Remove ${productName} from cart?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Remove", style: "destructive", onPress: () => removeFromCart(productId) },
    ]);
  };

  // POST /api/orders  (JWT required - added automatically by lib/api.ts)
  const handlePlaceOrder = async () => {
    if (items.length === 0 || placing) return;
    setPlacing(true);
    try {
      await api.post("/orders", {
        items: items.map((i) => ({
          productId: i.product._id,
          name: i.product.name,
          price: i.product.price,
          quantity: i.quantity,
          imageUrl: i.product.imageUrl,
        })),
      });

      clearCart();
      queryClient.invalidateQueries({ queryKey: ["orders"] });

      Alert.alert("Order placed", "Your order was placed successfully.", [
        { text: "OK" },
        { text: "View orders", onPress: () => router.push("/orders") },
      ]);
    } catch (error) {
      Alert.alert("Order failed", getErrorMessage(error));
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0) return <EmptyUI />;

  return (
    <SafeScreen>
      <Text className="px-6 pb-5 text-text-primary text-[34px] font-black">My cart</Text>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 240 }}
      >
        <View className="px-6 gap-2">
          {items.map((item) => (
            <View key={item.product._id} className="bg-white rounded-[26px] overflow-hidden mb-3 border-[3px] border-text-primary">
              <View className="p-4 flex-row">
                <View className="relative">
                  <Image
                    source={item.product.imageUrl}
                    className="bg-background-lighter"
                    contentFit="cover"
                    style={{ width: 112, height: 112, borderRadius: 16 }}
                  />
                  <View className="absolute top-2 right-2 bg-accent-yellow rounded-full px-2 py-0.5 border-[2px] border-text-primary">
                    <Text className="text-text-primary text-xs font-black">×{item.quantity}</Text>
                  </View>
                </View>

                <View className="flex-1 ml-4 justify-between">
                  <View>
                    <Text className="text-text-primary font-bold text-lg leading-tight" numberOfLines={2}>
                      {item.product.name}
                    </Text>
                    <View className="flex-row items-center mt-2">
                      <Text className="text-primary font-bold text-2xl">
                        {(item.product.price * item.quantity).toFixed(2)} DZD
                      </Text>
                      <Text className="text-text-secondary text-sm ml-2">
                        {item.product.price.toFixed(2)} DZD each
                      </Text>
                    </View>
                  </View>

                  <View className="flex-row items-center mt-3">
                    <TouchableOpacity
                      className="bg-background-lighter rounded-full w-9 h-9 items-center justify-center border-2 border-text-primary"
                      activeOpacity={0.7}
                      onPress={() => updateQuantity(item.product._id, item.quantity - 1)}
                    >
                      <Ionicons name="remove" size={18} color="#26324A" />
                    </TouchableOpacity>

                    <View className="mx-4 min-w-[32px] items-center">
                      <Text className="text-text-primary font-bold text-lg">{item.quantity}</Text>
                    </View>

                    <TouchableOpacity
                      className="bg-accent-yellow rounded-full w-9 h-9 items-center justify-center border-2 border-text-primary"
                      activeOpacity={0.7}
                      onPress={() => updateQuantity(item.product._id, item.quantity + 1)}
                    >
                      <Ionicons name="add" size={18} color="#26324A" />
                    </TouchableOpacity>

                    <TouchableOpacity
                      className="ml-auto bg-red-500/10 rounded-full w-9 h-9 items-center justify-center"
                      activeOpacity={0.7}
                      onPress={() => handleRemoveItem(item.product._id, item.product.name)}
                    >
                      <Ionicons name="trash-outline" size={18} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          ))}
        </View>

        <OrderSummary itemCount={cartItemCount} total={cartTotal} />
      </ScrollView>

      <View className="absolute bottom-0 left-0 right-0 bg-white border-t-[3px] border-text-primary pt-4 pb-32 px-6">
        <View className="flex-row items-center justify-between mb-4">
          <View className="flex-row items-center">
            <Ionicons name="cart" size={20} color="#FF6B6B" />
            <Text className="text-text-secondary ml-2">
              {cartItemCount} {cartItemCount === 1 ? "item" : "items"}
            </Text>
          </View>
          <Text className="text-text-primary font-bold text-xl">{cartTotal.toFixed(2)} DZD</Text>
        </View>

        <TouchableOpacity
          className={`bg-primary rounded-[20px] overflow-hidden border-[3px] border-text-primary ${placing ? "opacity-70" : ""}`}
          activeOpacity={0.9}
          onPress={handlePlaceOrder}
          disabled={placing}
        >
          <View className="py-5 flex-row items-center justify-center">
            {placing ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Text className="text-white font-black text-lg mr-2">Place Order</Text>
                <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
              </>
            )}
          </View>
        </TouchableOpacity>
      </View>
    </SafeScreen>
  );
};

export default CartScreen;

function EmptyUI() {
  return (
    <View className="flex-1 bg-background">
      <View className="px-6 pt-16 pb-5">
        <Text className="text-text-primary text-3xl font-bold tracking-tight">Cart</Text>
      </View>
      <View className="flex-1 items-center justify-center px-6">
        <Ionicons name="cart-outline" size={80} color="#666" />
        <Text className="text-text-primary font-semibold text-xl mt-4">Your cart is empty</Text>
        <Text className="text-text-secondary text-center mt-2">Add some products to get started</Text>
      </View>
    </View>
  );
}
