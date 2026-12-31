import SafeScreen from "@/components/SafeScreen";
import { getErrorMessage, useApi } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type Section = "password" | "delete" | null;

function PrivacyAndSecurityScreen() {
  const api = useApi();
  const { logout } = useAuth();

  const [open, setOpen] = useState<Section>(null);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // change password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // delete account form
  const [deletePassword, setDeletePassword] = useState("");

  const toggle = (section: Exclude<Section, null>) => setOpen(open === section ? null : section);

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert("Missing fields", "Please fill in all fields.");
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert("Weak password", "The new password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert("Passwords do not match", "The new password and its confirmation differ.");
      return;
    }

    setLoading(true);
    try {
      await api.put("/account/password", { currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setOpen(null);
      Alert.alert("Done", "Your password was updated.");
    } catch (error) {
      Alert.alert("Error", getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = () => {
    if (!deletePassword) {
      Alert.alert("Password required", "Enter your password to confirm.");
      return;
    }

    Alert.alert(
      "Delete account",
      "This permanently deletes your account, cart and orders. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setDeleting(true);
            try {
              await api.delete("/account", { data: { password: deletePassword } });
              setDeletePassword("");
              await logout();
            } catch (error) {
              Alert.alert("Error", getErrorMessage(error));
            } finally {
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeScreen>
      {/* HEADER */}
      <View className="px-6 pb-5 border-b-[3px] border-text-primary flex-row items-center">
        <TouchableOpacity onPress={() => router.back()} className="mr-4">
          <Ionicons name="arrow-back" size={28} color="#26324A" />
        </TouchableOpacity>
        <Text className="text-text-primary text-2xl font-bold">Privacy & Security</Text>
      </View>

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          className="flex-1"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: 24, paddingBottom: 80 }}
        >
          {/* CHANGE PASSWORD */}
          <View className="bg-white rounded-[24px] p-4 mb-3 border-[3px] border-text-primary">
            <TouchableOpacity
              className="flex-row items-center"
              activeOpacity={0.7}
              onPress={() => toggle("password")}
            >
              <View className="bg-primary/20 rounded-full w-12 h-12 items-center justify-center mr-4">
                <Ionicons name="lock-closed-outline" size={24} color="#26324A" />
              </View>
              <View className="flex-1">
                <Text className="text-text-primary font-bold text-base mb-1">Change Password</Text>
                <Text className="text-text-secondary text-sm">Update your account password</Text>
              </View>
              <Ionicons
                name={open === "password" ? "chevron-up" : "chevron-down"}
                size={20}
                color="#26324A"
              />
            </TouchableOpacity>

            {open === "password" && (
              <View className="mt-4">
                <TextInput
                  className="bg-background-light text-text-primary rounded-[18px] px-4 py-4 mb-3 border-2 border-text-primary"
                  placeholder="Current password"
                  placeholderTextColor="#666"
                  secureTextEntry
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                />
                <TextInput
                  className="bg-background-light text-text-primary rounded-[18px] px-4 py-4 mb-3 border-2 border-text-primary"
                  placeholder="New password (min 6 characters)"
                  placeholderTextColor="#666"
                  secureTextEntry
                  value={newPassword}
                  onChangeText={setNewPassword}
                />
                <TextInput
                  className="bg-background-light text-text-primary rounded-[18px] px-4 py-4 mb-4 border-2 border-text-primary"
                  placeholder="Confirm new password"
                  placeholderTextColor="#666"
                  secureTextEntry
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                />
                <TouchableOpacity
                  className="bg-primary rounded-[18px] py-4 items-center border-[3px] border-text-primary"
                  activeOpacity={0.9}
                  onPress={handleChangePassword}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text className="text-white font-black text-base">Update password</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* DELETE ACCOUNT */}
          <View className="bg-white rounded-[24px] p-4 border-[3px] border-text-primary">
            <TouchableOpacity
              className="flex-row items-center"
              activeOpacity={0.7}
              onPress={() => toggle("delete")}
            >
              <View className="bg-red-500/20 rounded-full w-12 h-12 items-center justify-center mr-4">
                <Ionicons name="trash-outline" size={24} color="#EF4444" />
              </View>
              <View className="flex-1">
                <Text className="text-red-500 font-bold text-base mb-1">Delete Account</Text>
                <Text className="text-text-secondary text-sm">Permanently delete your account</Text>
              </View>
              <Ionicons
                name={open === "delete" ? "chevron-up" : "chevron-down"}
                size={20}
                color="#EF4444"
              />
            </TouchableOpacity>

            {open === "delete" && (
              <View className="mt-4">
                <TextInput
                  className="bg-background-light text-text-primary rounded-[18px] px-4 py-4 mb-4 border-2 border-text-primary"
                  placeholder="Enter your password to confirm"
                  placeholderTextColor="#666"
                  secureTextEntry
                  value={deletePassword}
                  onChangeText={setDeletePassword}
                />
                <TouchableOpacity
                  className="bg-red-500 rounded-[18px] py-4 items-center border-[3px] border-text-primary"
                  activeOpacity={0.9}
                  onPress={handleDeleteAccount}
                  disabled={deleting}
                >
                  {deleting ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text className="text-white font-bold text-base">Delete my account</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeScreen>
  );
}

export default PrivacyAndSecurityScreen;
