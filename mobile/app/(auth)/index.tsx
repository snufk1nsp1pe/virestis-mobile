import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "@/lib/auth";
import { getErrorMessage } from "@/lib/api";

const AuthScreen = () => {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isRegister = mode === "register";

  const handleSubmit = async () => {
    setError("");
    if (!email.trim() || !password || (isRegister && !name.trim())) {
      setError("Please fill in all fields");
      return;
    }
    if (isRegister && password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    try {
      if (isRegister) await register(name.trim(), email.trim(), password);
      else await login(email.trim(), password);
      // the (auth) layout redirects to the tabs once signed in
    } catch (e) {
      setError(getErrorMessage(e));
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 32 }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="items-center mb-6">
          <Image
            source={require("../../assets/images/auth-image.png")}
            className="size-48"
            resizeMode="contain"
          />
          <Text className="text-text-primary text-3xl font-black mt-2">
            {isRegister ? "Create account" : "Welcome back"}
          </Text>
        </View>

        {!!error && <Text className="text-red-500 mb-3 text-center">{error}</Text>}

        {isRegister && (
          <TextInput
            className="bg-white text-text-primary rounded-[20px] px-4 py-4 mb-3 border-[3px] border-text-primary"
            placeholder="Full name"
            placeholderTextColor="#666"
            value={name}
            onChangeText={setName}
          />
        )}
        <TextInput
          className="bg-white text-text-primary rounded-[20px] px-4 py-4 mb-3 border-[3px] border-text-primary"
          placeholder="Email"
          placeholderTextColor="#666"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          className="bg-white text-text-primary rounded-[20px] px-4 py-4 mb-5 border-[3px] border-text-primary"
          placeholder={isRegister ? "Password (min 6 characters)" : "Password"}
          placeholderTextColor="#666"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity
          className="bg-primary rounded-[20px] py-4 items-center border-[3px] border-text-primary"
          activeOpacity={0.9}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text className="text-white font-black text-lg">
              {isRegister ? "Register" : "Log in"}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          className="mt-5"
          onPress={() => {
            setError("");
            setMode(isRegister ? "login" : "register");
          }}
        >
          <Text className="text-primary text-center">
            {isRegister ? "Already have an account? Log in" : "No account? Create one"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default AuthScreen;
