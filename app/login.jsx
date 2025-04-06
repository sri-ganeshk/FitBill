import { useState, useRef } from 'react';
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

// Dark theme color palette with added violet-blue
const COLORS = {
  background: "#121212",       // Primary Background
  cardBg: "#1E1E1E",           // Card background (gray)
  inputBg: "#2C2C2C",          // Input background
  border: "#333333",           // Dividers/Borders
  textPrimary: "#FFFFFF",      // Primary Text
  textSecondary: "#AAAAAA",    // Secondary Text
  textTertiary: "#777777",     // Tertiary Text for less important items
  dueBadge: "#FFB74D",         // Yellow for due members
  expiringBadge: "#EF5350",    // Red for expiring members
  activeBadge: "#4CAF50",      // Green for active members
  accent: "#6366F1",           // Violet-blue accent (new)
  buttonText: "#121212",       // Dark text for better contrast on bright backgrounds
  idBadgeBg: "#2C2C2C",        // Dark background for gym ID
  idBadgeText: "#FFFFFF",      // White text for gym ID
  focusBorder: "#818CF8",      // Lighter violet-blue for focus states
};

export default function Login() {
  const router = useRouter();
  const { login, isLoading, error } = useAuthStore();

  // Phone Number states and animation
  const [phoneNumber, setPhoneNumber] = useState('');
  const [phoneIsFocused, setPhoneIsFocused] = useState(false);
  const phoneAnimatedValue = useState(new Animated.Value(0))[0];
  const phoneInputRef = useRef(null);

  // Password states and animation
  const [password, setPassword] = useState('');
  const [passwordIsFocused, setPasswordIsFocused] = useState(false);
  const passwordAnimatedValue = useState(new Animated.Value(0))[0];
  const passwordInputRef = useRef(null);

  // Remember me state
  const [rememberMe, setRememberMe] = useState(false);

  // Show/hide password
  const [showPassword, setShowPassword] = useState(false);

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

  // Fix for input focus issue - make the entire container clickable
  const handlePhoneContainerPress = () => {
    if (phoneInputRef.current) {
      phoneInputRef.current.focus();
    }
  };

  const handlePasswordContainerPress = () => {
    if (passwordInputRef.current) {
      passwordInputRef.current.focus();
    }
  };

  // Updated phone number change handler
  const handlePhoneChange = (text) => {
    setPhoneNumber(text);
  };

  // Updated password change handler
  const handlePasswordChange = (text) => {
    setPassword(text);
  };

  // Styles for the input containers
  const styles = StyleSheet.create({
    inputContainer: {
      position: 'relative',
      borderWidth: 1,
      borderColor: COLORS.border,
      backgroundColor: COLORS.inputBg,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      marginBottom: 16,
    },
    inputContainerFocused: {
      borderColor: COLORS.focusBorder,
    },
    inputContainerWithText: {
      borderWidth: 0, // Remove border when text is entered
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
      color: COLORS.textPrimary,
      paddingVertical: 8, // Vertically centers text in the input
      fontSize: 16,
    },
    animatedLabel: {
      position: 'absolute',
      color: COLORS.textSecondary,
    },
    checkbox: {
      width: 20,
      height: 20,
      borderWidth: 1,
      borderColor: COLORS.border,
      borderRadius: 4,
      marginRight: 8,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: rememberMe ? COLORS.accent : 'transparent',
    },
    checkIcon: {
      color: COLORS.textPrimary,
    }
  });

  return (
    <SafeAreaProvider>
      <SafeAreaView className="flex-1" style={{ backgroundColor: COLORS.background }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1 justify-end"
        >
          <View className="rounded-t-3xl p-8" style={{ backgroundColor: COLORS.cardBg }}>
            <Text className="text-2xl font-bold text-center mb-6" style={{ color: COLORS.textPrimary }}>
              Login with Phone Number
            </Text>

            {/* Phone Number Input */}
            <Pressable 
              onPress={handlePhoneContainerPress}
              style={[
                styles.inputContainer,
                phoneIsFocused && !phoneNumber && styles.inputContainerFocused,
                phoneNumber && styles.inputContainerWithText
              ]}
            >
              <Animated.Text
                style={[
                  styles.animatedLabel,
                  {
                    left: phoneNumber || phoneIsFocused ? 52 : 40,
                    top: phoneAnimatedValue.interpolate({
                      inputRange: [0, 1],
                      outputRange: [25, 5],
                    }),
                    fontSize: phoneAnimatedValue.interpolate({
                      inputRange: [0, 1],
                      outputRange: [16, 12],
                    }),
                    color: phoneAnimatedValue.interpolate({
                      inputRange: [0, 1],
                      outputRange: [COLORS.textSecondary, COLORS.accent],
                    }),
                  }
                ]}
              >
                Phone Number
              </Animated.Text>

              <View style={styles.inputWrapper}>
                <View style={styles.iconContainer}>
                  <Fontisto name="phone" size={20} color={phoneIsFocused ? COLORS.accent : COLORS.textSecondary} />
                </View>
                <TextInput
                className='outline-none'
                  ref={phoneInputRef}
                  value={phoneNumber}
                  onChangeText={handlePhoneChange}
                  onFocus={handlePhoneFocus}
                  onBlur={handlePhoneBlur}
                  keyboardType="phone-pad"
                  autoCapitalize="none"
                  style={styles.textInput}
                  placeholderTextColor={COLORS.textTertiary}
                />
              </View>
            </Pressable>

            {/* Password Input */}
            <Pressable 
              onPress={handlePasswordContainerPress}
              style={[
                styles.inputContainer,
                passwordIsFocused && !password && styles.inputContainerFocused,
                password && styles.inputContainerWithText
              ]}
            >
              <Animated.Text
                style={[
                  styles.animatedLabel,
                  {
                    left: password || passwordIsFocused ? 52 : 40,
                    top: passwordAnimatedValue.interpolate({
                      inputRange: [0, 1],
                      outputRange: [25, 5],
                    }),
                    fontSize: passwordAnimatedValue.interpolate({
                      inputRange: [0, 1],
                      outputRange: [16, 12],
                    }),
                    color: passwordAnimatedValue.interpolate({
                      inputRange: [0, 1],
                      outputRange: [COLORS.textSecondary, COLORS.accent],
                    }),
                  }
                ]}
              >
                Password
              </Animated.Text>

              <View style={styles.inputWrapper}>
                <View style={styles.iconContainer}>
                  <MaterialIcons 
                    name="password" 
                    size={24} 
                    color={passwordIsFocused ? COLORS.accent : COLORS.textSecondary} 
                  />
                </View>
                <TextInput
                className='outline-none'
                  ref={passwordInputRef}
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={handlePasswordChange}
                  onFocus={handlePasswordFocus}
                  onBlur={handlePasswordBlur}
                  style={styles.textInput}
                  placeholderTextColor={COLORS.textTertiary}
                  autoCapitalize="none"
                />
                <Pressable onPress={() => setShowPassword(!showPassword)} className="p-2">
                  <MaterialIcons 
                    name={showPassword ? "visibility" : "visibility-off"} 
                    size={24} 
                    color={COLORS.textSecondary} 
                  />
                </Pressable>
              </View>
            </Pressable>

            <View className="flex-row mb-4 items-center">
              {/* Remember Me */}
              <View className="flex-row items-center mb-4">
                <Pressable 
                  onPress={() => setRememberMe(!rememberMe)}
                  className="mr-2 flex-row items-center"
                >
                  <View style={styles.checkbox}>
                    {rememberMe && (
                      <MaterialIcons name="check" size={16} style={styles.checkIcon} />
                    )}
                  </View>
                  <Text style={{ color: COLORS.textSecondary }} className="ml-2">Remember Me</Text>
                </Pressable>
              </View>
              <View className="grow"></View>
              {/* Forgot Password */}
              <Pressable
                // onPress={() => router.push('/forgot-password')}
                className="mb-4"
              >
                <Text style={{ color: COLORS.accent }} className="text-center text-sm">
                  Forgot Password?
                </Text>
              </Pressable>
            </View>
            
            {/* Login Button */}
            <Pressable
              onPress={handleLogin}
              className="rounded-xl py-3 mb-2 items-center"
              style={{ backgroundColor: COLORS.accent }}
            >
              {isLoading ? (
                <ActivityIndicator color={COLORS.buttonText} />
              ) : (
                <Text style={{ color: COLORS.buttonText }} className="font-semibold text-base">
                  Login
                </Text>
              )}
            </Pressable>
            
            {/* Don't have an account? */}
            <View className="flex-row mb-4 text-center justify-center items-center">
              <Text style={{ color: COLORS.textSecondary }} className="text-sm">
                Don't have an account?
              </Text>
              <Pressable
                // onPress={() => router.push('/register')}
              >
                <Text style={{ color: COLORS.accent }} className="text-sm ml-2">Signup</Text>
              </Pressable>
            </View>

            {/* Error Message */}
            {error && (
              <Text style={{ color: COLORS.expiringBadge }} className="text-center mt-4">{error}</Text>
            )}
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}