import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Animated,
  StyleSheet,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/auth';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Fontisto from '@expo/vector-icons/Fontisto';

export default function Login() {
  const router = useRouter();
  const { login, isLoading, error } = useAuthStore();

  // Phone Number states and animation
  const [phoneNumber, setPhoneNumber] = useState('');
  const [phoneIsFocused, setPhoneIsFocused] = useState(false);
  const phoneAnimatedValue = useState(new Animated.Value(0))[0];

  // Password states and animation
  const [password, setPassword] = useState('');
  const [passwordIsFocused, setPasswordIsFocused] = useState(false);
  const passwordAnimatedValue = useState(new Animated.Value(0))[0];

  const handleLogin = async () => {
    await login(phoneNumber, password);
    if (useAuthStore.getState().user) {
      router.replace('/(protected)/dashboard');
    }
  };

  // Phone Number focus handlers
  const handlePhoneFocus = () => {
    setPhoneIsFocused(true);
    Animated.timing(phoneAnimatedValue, {
      toValue: 1,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const handlePhoneBlur = () => {
    if (!phoneNumber) {
      setPhoneIsFocused(false);
      Animated.timing(phoneAnimatedValue, {
        toValue: 0,
        duration: 200,
        useNativeDriver: false,
      }).start();
    }
  };

  // Password focus handlers
  const handlePasswordFocus = () => {
    setPasswordIsFocused(true);
    Animated.timing(passwordAnimatedValue, {
      toValue: 1,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const handlePasswordBlur = () => {
    if (!password) {
      setPasswordIsFocused(false);
      Animated.timing(passwordAnimatedValue, {
        toValue: 0,
        duration: 200,
        useNativeDriver: false,
      }).start();
    }
  };

  // Styles for the input containers
  const styles = StyleSheet.create({
    inputContainer: {
      position: 'relative',
      borderWidth: 1,
      borderColor: '#e2e8f0',
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      marginBottom: 16,
    },
    inputWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      height: 40, // Fixed height helps with vertical centering
    },
    iconContainer: {
      marginRight: 16, // Increased spacing between icon and input
      justifyContent: 'center',
      alignItems: 'center',
      height: '100%',
    },
    textInput: {
      flex: 1,
      color: '#000',
      paddingVertical: 8, // Vertically centers text in the input
      fontSize: 16,
    },
  });

  return (
    <SafeAreaProvider>
      <SafeAreaView className="flex-1 bg-[#1c1d21]">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1 justify-end"
        >
          <View className="bg-white rounded-t-3xl p-8">
            <Text className="text-2xl font-bold text-center text-black mb-6">
              Login with Phone Number
            </Text>

            {/* Phone Number Input */}
            <View style={styles.inputContainer}>
              <Animated.Text
                style={{
                  position: 'absolute',
                  left: phoneNumber || phoneIsFocused ? 52 : 40,
                  top: phoneAnimatedValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [25, 5], // Adjusted to better position the label
                  }),
                  fontSize: phoneAnimatedValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [16, 12],
                  }),
                  color: phoneAnimatedValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['#888', '#555'],
                  }),
                }}
              >
                Phone Number
              </Animated.Text>

              <View style={styles.inputWrapper}>
                <View style={styles.iconContainer}>
                  <Fontisto name="phone" size={20} color="#555" />
                </View>
                <TextInput
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                  onFocus={handlePhoneFocus}
                  onBlur={handlePhoneBlur}
                  keyboardType="phone-pad"
                  autoCapitalize="none"
                  style={styles.textInput}
                  placeholder={phoneIsFocused ? '' : undefined}
                />
              </View>
            </View>

            {/* Password Input */}
            <View style={styles.inputContainer}>
              <Animated.Text
                style={{
                  position: 'absolute',
                  left: password || passwordIsFocused ? 52 : 40,
                  top: passwordAnimatedValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [25, 5], // Adjusted to better position the label
                  }),
                  fontSize: passwordAnimatedValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [16, 12],
                  }),
                  color: passwordAnimatedValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['#888', '#555'],
                  }),
                }}
              >
                Password
              </Animated.Text>

              <View style={styles.inputWrapper}>
                <View style={styles.iconContainer}>
                  <MaterialIcons name="password" size={24} color="#555" />
                </View>
                <TextInput
                  secureTextEntry={true}
                  value={password}
                  onChangeText={setPassword}
                  onFocus={handlePasswordFocus}
                  onBlur={handlePasswordBlur}
                  style={styles.textInput}
                  placeholder={passwordIsFocused ? '' : undefined}
                  autoCapitalize="none"
                />
              </View>
            </View>

            <View className="flex-row mb-4 items-center">
              {/* Remember Me */}
              <View className="flex-row items-center mb-4">
                <Pressable className="mr-2">
                  <MaterialIcons name="check-box-outline-blank" size={20} />
                </Pressable>
                <Text className="text-gray-500 ">Remember Me</Text>
              </View>
              <View className="grow"></View>
              {/* Forgot Password */}
              <Pressable
                // onPress={() => router.push('/forgot-password')}
                className="mb-4"
              >
                <Text className="text-[#f7ca4f] text-center text-sm ">
                  Forgot Password?
                </Text>
              </Pressable>
            </View>
            {/* Login Button */}
            <Pressable
              onPress={handleLogin}
              className="bg-[#f7ca4f]  rounded-xl py-3 mb-2 items-center"
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-[#1c1d21] font-semibold text-base">
                  Login
                </Text>
              )}
            </Pressable>
            {/* Don't have an account? */}
            <View className="flex-row mb-4 text-center justify-center items-center">
              <Text className="text-gray-500 text-sm">
                Don't have an account?
              </Text>
              <Pressable
              // onPress={() => router.push('/register')}
              >
                <Text className="text-[#f7ca4f] text-sm ml-2">signup</Text>
              </Pressable>
            </View>

            {/* Error Message */}
            {error && (
              <Text className="text-red-500 text-center mt-4">{error}</Text>
            )}
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
