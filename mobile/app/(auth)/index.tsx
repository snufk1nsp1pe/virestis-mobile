import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '@/lib/auth';
import { getErrorMessage } from '@/lib/api';
import { Ionicons } from '@expo/vector-icons';

const AuthScreen = () => {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const isRegister = mode === 'register';

  const handleSubmit = async () => {
    setError('');
    if (!email.trim() || !password || (isRegister && !name.trim())) {
      setError('Please fill in all fields');
      return;
    }
    if (isRegister && password.length < 6) {
      setError('Password must be at least 6 characters');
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
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'center',
          padding: 32,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <View className="items-center mb-6">
          <View className="relative w-44 h-44 items-center justify-center mb-3">
            <View className="absolute w-40 h-40 rounded-full bg-accent-yellow border-[3px] border-text-primary" />
            <View className="absolute left-3 top-7 w-9 h-9 rounded-full bg-accent items-center justify-center border-[3px] border-text-primary">
              <Ionicons name="sparkles" size={18} color="#26324A" />
            </View>
            <View className="absolute right-5 bottom-6 w-11 h-11 rounded-full bg-white items-center justify-center border-[3px] border-text-primary">
              <Ionicons name="heart" size={21} color="#FF6B6B" />
            </View>
            <View className="w-28 h-28 rounded-[24px] bg-primary border-[3px] border-text-primary items-center justify-center rotate-[-4deg]">
              <Ionicons name="bag" size={58} color="#FFFFFF" />
            </View>
          </View>
          <Text className="text-text-primary text-3xl font-black mt-2">
            {isRegister ? 'Create account' : 'Welcome back'}
          </Text>
        </View>

        {!!error && (
          <Text className="text-red-500 mb-3 text-center">{error}</Text>
        )}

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
        <View className="relative mb-5">
          <TextInput
            className="bg-white text-text-primary rounded-[20px] px-4 pr-14 py-4 border-[3px] border-text-primary"
            placeholder={
              isRegister ? 'Password (min 6 characters)' : 'Password'
            }
            placeholderTextColor="#666"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
          />
          <TouchableOpacity
            className="absolute right-4 top-0 h-[58px] items-center justify-center"
            activeOpacity={0.7}
            onPress={() => setShowPassword((visible) => !visible)}
            accessibilityRole="button"
            accessibilityLabel={
              showPassword ? 'Hide password' : 'Show password'
            }
          >
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={24}
              color="#26324A"
            />
          </TouchableOpacity>
        </View>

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
              {isRegister ? 'Register' : 'Log in'}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          className="mt-5"
          onPress={() => {
            setError('');
            setMode(isRegister ? 'login' : 'register');
          }}
        >
          <Text className="text-primary text-center">
            {isRegister
              ? 'Already have an account? Log in'
              : 'No account? Create one'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default AuthScreen;
