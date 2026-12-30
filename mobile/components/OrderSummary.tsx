import { View, Text } from "react-native";

interface OrderSummaryProps {
  itemCount: number;
  total: number;
}

export default function OrderSummary({ itemCount, total }: OrderSummaryProps) {
  return (
    <View className="px-6 mt-6">
      <View className="bg-white rounded-[26px] p-5 border-[3px] border-text-primary">
        <Text className="text-text-primary text-xl font-bold mb-4">Summary</Text>

        <View className="flex-row justify-between items-center mb-3">
          <Text className="text-text-secondary text-base">Items</Text>
          <Text className="text-text-primary font-semibold text-base">{itemCount}</Text>
        </View>

        <View className="border-t border-background-lighter pt-3 flex-row justify-between items-center">
          <Text className="text-text-primary font-bold text-lg">Total</Text>
          <Text className="text-primary font-bold text-2xl">{total.toFixed(2)} DZD</Text>
        </View>
      </View>
    </View>
  );
}
