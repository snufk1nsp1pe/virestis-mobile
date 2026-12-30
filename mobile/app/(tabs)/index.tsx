import ProductsGrid from "@/components/ProductsGrid";
import SafeScreen from "@/components/SafeScreen";
import useProducts from "@/hooks/useProducts";

import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, RefreshControl, Keyboard } from "react-native";

const ShopScreen = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const { data: products, isLoading, isError, refetch, isRefetching } = useProducts();

  // categories come from the products stored in MongoDB
  const categories = useMemo(
    () => ["All", ...Array.from(new Set((products ?? []).map((p) => p.category)))],
    [products]
  );

  const filteredProducts = useMemo(() => {
    if (!products) return [];

    let filtered = products;

    // filtering by category
    if (selectedCategory !== "All") {
      filtered = filtered.filter((product) => product.category === selectedCategory);
    }

    // filtering by searh query
    if (searchQuery.trim()) {
      filtered = filtered.filter((product) =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return filtered;
  }, [products, selectedCategory, searchQuery]);

  return (
    <SafeScreen>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={() => { refetch(); }} tintColor="#FF6B6B" />
        }
      >
        {/* HEADER */}
        <View className="px-5 pb-5 pt-5">
          <View className="flex-row items-center justify-between mb-5">
            <View>
              <Text className="text-text-primary text-[34px] font-black">Hey, shopper!</Text>
              <Text className="text-text-secondary text-sm mt-1">Find something fun today</Text>
            </View>
            <View className="bg-accent-yellow w-14 h-14 rounded-full border-[3px] border-text-primary items-center justify-center">
              <Ionicons name="sparkles" size={25} color="#26324A" />
            </View>
          </View>

          {/* SEARCH BAR */}
          <View className="bg-white flex-row items-center px-5 py-4 rounded-[22px] border-[3px] border-text-primary">
            <Ionicons color="#26324A" size={22} name="search" />
            <TextInput
              placeholder="Search for products"
              placeholderTextColor={"#666"}
              className="flex-1 ml-3 text-base text-text-primary"
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
              blurOnSubmit
              onSubmitEditing={() => Keyboard.dismiss()}
            />
          </View>
        </View>

        {/* CATEGORY FILTER */}
        <View className="mb-6">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20 }}
          >
            {categories.map((name) => {
              const isSelected = selectedCategory === name;
              return (
                <TouchableOpacity
                  key={name}
                  onPress={() => setSelectedCategory(name)}
                  className={`mr-3 rounded-full px-5 py-3 items-center justify-center border-[3px] border-text-primary ${isSelected ? "bg-primary" : "bg-white"}`}
                >
                  <Text className={`font-black ${isSelected ? "text-white" : "text-text-primary"}`}>
                    {name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        <View className="px-6 mb-6">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-text-primary text-lg font-bold">Products</Text>
            <Text className="text-text-secondary text-sm">{filteredProducts.length} items</Text>
          </View>

          {/* PRODUCTS GRID */}
          <ProductsGrid products={filteredProducts} isLoading={isLoading} isError={isError} />
        </View>
      </ScrollView>
    </SafeScreen>
  );
};

export default ShopScreen;
