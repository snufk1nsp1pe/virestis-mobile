import SafeScreen from "@/components/SafeScreen";
import useCart from "@/hooks/useCart";
import useProducts from "@/hooks/useProducts";
import useWishlist from "@/hooks/useWishlist";
import { getErrorMessage } from "@/lib/api";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from "react-native";

function WishlistScreen() {
  const { data: products, isLoading, isError, error, refetch } = useProducts();
  const { wishlistIds, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();

  // products saved in the wishlist that still exist in the store
  const wishlistProducts = (products ?? []).filter((p) => wishlistIds.includes(p._id));

  const handleAddToCart = (productId: string) => {
    const product = wishlistProducts.find((p) => p._id === productId);
    if (!product) return;
    const err = addToCart(product, 1);
    if (err) Alert.alert("Cannot add", err);
    else Alert.alert("Added", `${product.name} added to cart!`);
  };

  return (
    <SafeScreen>
      {/* Header */}
      <View className="px-6 pb-5 border-b-[3px] border-text-primary flex-row items-center">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Ionicons name="arrow-back" size={28} color="#26324A" />
        </TouchableOpacity>
        <Text className="text-text-primary text-2xl font-bold">Wishlist</Text>
        <Text className="text-text-secondary text-sm ml-auto">
          {wishlistProducts.length} {wishlistProducts.length === 1 ? "item" : "items"}
        </Text>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#FF6B6B" />
          <Text className="text-text-secondary mt-4">Loading wishlist...</Text>
        </View>
      ) : isError ? (
        <View className="flex-1 items-center justify-center px-6">
          <Ionicons name="alert-circle-outline" size={64} color="#FF6B6B" />
          <Text className="text-text-primary font-semibold text-xl mt-4">Failed to load wishlist</Text>
          <Text className="text-text-secondary text-center mt-2">{getErrorMessage(error)}</Text>
          <TouchableOpacity className="bg-primary rounded-2xl px-6 py-3 mt-6" onPress={() => refetch()}>
            <Text className="text-background font-bold">Try again</Text>
          </TouchableOpacity>
        </View>
      ) : wishlistProducts.length === 0 ? (
        <View className="flex-1 items-center justify-center px-6">
          <Ionicons name="heart-outline" size={80} color="#666" />
          <Text className="text-text-primary font-semibold text-xl mt-4">Your wishlist is empty</Text>
          <Text className="text-text-secondary text-center mt-2">
            Tap the heart on a product to save it here
          </Text>
          <TouchableOpacity
            className="bg-primary rounded-2xl px-8 py-4 mt-6"
            activeOpacity={0.8}
            onPress={() => router.push("/(tabs)")}
          >
            <Text className="text-background font-bold text-base">Browse products</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 100 }}
        >
          <View className="px-6 py-4">
            {wishlistProducts.map((item) => (
              <TouchableOpacity
                key={item._id}
                className="bg-white rounded-[26px] overflow-hidden mb-3 border-[3px] border-text-primary"
                activeOpacity={0.8}
                onPress={() => router.push(`/product/${item._id}`)}
              >
                <View className="p-4 flex-row">
                  <Image
                    source={item.imageUrl}
                    contentFit="cover"
                    style={{ width: 96, height: 96, borderRadius: 16 }}
                  />

                  <View className="flex-1 ml-4 justify-between">
                    <View>
                      <Text className="text-text-secondary text-xs mb-1">{item.category}</Text>
                      <Text className="text-text-primary font-bold text-base" numberOfLines={2}>
                        {item.name}
                      </Text>
                      <Text className="text-primary font-bold text-lg mt-1">
                        {item.price.toFixed(2)} DZD
                      </Text>
                    </View>
                    {item.stock <= 0 && (
                      <Text className="text-red-500 text-xs font-semibold">Out of stock</Text>
                    )}
                  </View>

                  <View className="justify-between items-end ml-2">
                    <TouchableOpacity
                      className="bg-red-500/10 rounded-full w-9 h-9 items-center justify-center"
                      activeOpacity={0.7}
                      onPress={() => toggleWishlist(item._id)}
                    >
                      <Ionicons name="heart" size={18} color="#FF6B6B" />
                    </TouchableOpacity>

                    <TouchableOpacity
                      className={`rounded-full w-9 h-9 items-center justify-center ${
                        item.stock > 0 ? "bg-primary" : "bg-background-lighter"
                      }`}
                      activeOpacity={0.7}
                      disabled={item.stock <= 0}
                      onPress={() => handleAddToCart(item._id)}
                    >
                      <Ionicons name="cart" size={18} color={item.stock > 0 ? "#26324A" : "#99A1AF"} />
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      )}
    </SafeScreen>
  );
}

export default WishlistScreen;
