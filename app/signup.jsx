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
  ScrollView,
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

export default function Signup() {
  const router = useRouter();
  const { signup, isLoading, error } = useAuthStore();

  // Form states
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [gymName, setGymName] = useState('');

  // Focus states
  const [nameIsFocused, setNameIsFocused] = useState(false);
  const [phoneIsFocused, setPhoneIsFocused] = useState(false);
  const [emailIsFocused, setEmailIsFocused] = useState(false);
  const [passwordIsFocused, setPasswordIsFocused] = useState(false);
  const [confirmPasswordIsFocused, setConfirmPasswordIsFocused] = useState(false);
  const [gymNameIsFocused, setGymNameIsFocused] = useState(false);

  // Animated values
  const nameAnimatedValue = useState(new Animated.Value(0))[0];
  const phoneAnimatedValue = useState(new Animated.Value(0))[0];
  const emailAnimatedValue = useState(new Animated.Value(0))[0];
  const passwordAnimatedValue = useState(new Animated.Value(0))[0];
  const confirmPasswordAnimatedValue = useState(new Animated.Value(0))[0];
  const gymNameAnimatedValue = useState(new Animated.Value(0))[0];

  // Input references
  const nameInputRef = useRef(null);
  const phoneInputRef = useRef(null);
  const emailInputRef = useRef(null);
  const passwordInputRef = useRef(null);
  const confirmPasswordInputRef = useRef(null);
  const gymNameInputRef = useRef(null);

  // Show/hide password
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Validation state
  const [passwordsMatch, setPasswordsMatch] = useState(true);
  const [validationError, setValidationError] = useState('');

  const handleSignup = async () => {
    // Reset validation errors
    setPasswordsMatch(true);
    setValidationError('');
    
    // Basic validation
    if (!name || !phoneNumber || !email || !password || !confirmPassword || !gymName) {
      setValidationError('All fields are required');
      return;
    }
    
    // Validate passwords match
    if (password !== confirmPassword) {
      setPasswordsMatch(false);
      return;
    }
    
    // Basic email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setValidationError('Please enter a valid email address');
      return;
    }
    
    // Call signup function from auth store
    await signup(name, phoneNumber, email, password, gymName);
    
    // If signup was successful, redirect to dashboard
    if (useAuthStore.getState().user) {
      router.replace('/(protected)/dashboard');
    }
  };

  // Generic function to handle focus for any input
  const handleFocus = (setFocusState, animatedValue) => {
    setFocusState(true);
    Animated.timing(animatedValue, {
      toValue: 1,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  // Generic function to handle blur for any input
  const handleBlur = (setFocusState, animatedValue, value) => {
    if (!value) {
      setFocusState(false);
      Animated.timing(animatedValue, {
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
    errorText: {
      color: COLORS.expiringBadge,
      fontSize: 12,
      marginTop: -12,
      marginBottom: 12,
      marginLeft: 4
    }
  });

  return (
    <SafeAreaProvider>
      <SafeAreaView className="flex-1" style={{ backgroundColor: COLORS.background }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
        >
          <ScrollView>
            <View className="rounded-t-3xl p-8 mt-4" style={{ backgroundColor: COLORS.cardBg }}>
              <Text className="text-2xl font-bold text-center mb-6" style={{ color: COLORS.textPrimary }}>
                Create Your Account
              </Text>

              {/* Name Input */}
              <Pressable 
                onPress={() => nameInputRef.current?.focus()}
                style={[
                  styles.inputContainer,
                  nameIsFocused && !name && styles.inputContainerFocused,
                  name && styles.inputContainerWithText
                ]}
              >
                <Animated.Text
                  style={[
                    styles.animatedLabel,
                    {
                      left: name || nameIsFocused ? 52 : 40,
                      top: nameAnimatedValue.interpolate({
                        inputRange: [0, 1],
                        outputRange: [25, 5],
                      }),
                      fontSize: nameAnimatedValue.interpolate({
                        inputRange: [0, 1],
                        outputRange: [16, 12],
                      }),
                      color: nameAnimatedValue.interpolate({
                        inputRange: [0, 1],
                        outputRange: [COLORS.textSecondary, COLORS.accent],
                      }),
                    }
                  ]}
                >
                  Gym Owner's Name
                </Animated.Text>

                <View style={styles.inputWrapper}>
                  <View style={styles.iconContainer}>
                    <MaterialIcons 
                      name="person" 
                      size={24} 
                      color={nameIsFocused ? COLORS.accent : COLORS.textSecondary} 
                    />
                  </View>
                  <TextInput
                    className='outline-none'
                    ref={nameInputRef}
                    value={name}
                    onChangeText={setName}
                    onFocus={() => handleFocus(setNameIsFocused, nameAnimatedValue)}
                    onBlur={() => handleBlur(setNameIsFocused, nameAnimatedValue, name)}
                    style={styles.textInput}
                    placeholderTextColor={COLORS.textTertiary}
                  />
                </View>
              </Pressable>

              {/* Phone Number Input */}
              <Pressable 
                onPress={() => phoneInputRef.current?.focus()}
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
                    <Fontisto 
                      name="phone" 
                      size={20} 
                      color={phoneIsFocused ? COLORS.accent : COLORS.textSecondary} 
                    />
                  </View>
                  <TextInput
                    className='outline-none'
                    ref={phoneInputRef}
                    value={phoneNumber}
                    onChangeText={setPhoneNumber}
                    onFocus={() => handleFocus(setPhoneIsFocused, phoneAnimatedValue)}
                    onBlur={() => handleBlur(setPhoneIsFocused, phoneAnimatedValue, phoneNumber)}
                    keyboardType="phone-pad"
                    style={styles.textInput}
                    placeholderTextColor={COLORS.textTertiary}
                  />
                </View>
              </Pressable>

              {/* Email Input */}
              <Pressable 
                onPress={() => emailInputRef.current?.focus()}
                style={[
                  styles.inputContainer,
                  emailIsFocused && !email && styles.inputContainerFocused,
                  email && styles.inputContainerWithText
                ]}
              >
                <Animated.Text
                  style={[
                    styles.animatedLabel,
                    {
                      left: email || emailIsFocused ? 52 : 40,
                      top: emailAnimatedValue.interpolate({
                        inputRange: [0, 1],
                        outputRange: [25, 5],
                      }),
                      fontSize: emailAnimatedValue.interpolate({
                        inputRange: [0, 1],
                        outputRange: [16, 12],
                      }),
                      color: emailAnimatedValue.interpolate({
                        inputRange: [0, 1],
                        outputRange: [COLORS.textSecondary, COLORS.accent],
                      }),
                    }
                  ]}
                >
                  Email Address
                </Animated.Text>

                <View style={styles.inputWrapper}>
                  <View style={styles.iconContainer}>
                    <MaterialIcons 
                      name="email" 
                      size={24} 
                      color={emailIsFocused ? COLORS.accent : COLORS.textSecondary} 
                    />
                  </View>
                  <TextInput
                    className='outline-none'
                    ref={emailInputRef}
                    value={email}
                    onChangeText={setEmail}
                    onFocus={() => handleFocus(setEmailIsFocused, emailAnimatedValue)}
                    onBlur={() => handleBlur(setEmailIsFocused, emailAnimatedValue, email)}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    style={styles.textInput}
                    placeholderTextColor={COLORS.textTertiary}
                  />
                </View>
              </Pressable>

              {/* Gym Name Input */}
              <Pressable 
                onPress={() => gymNameInputRef.current?.focus()}
                style={[
                  styles.inputContainer,
                  gymNameIsFocused && !gymName && styles.inputContainerFocused,
                  gymName && styles.inputContainerWithText
                ]}
              >
                <Animated.Text
                  style={[
                    styles.animatedLabel,
                    {
                      left: gymName || gymNameIsFocused ? 52 : 40,
                      top: gymNameAnimatedValue.interpolate({
                        inputRange: [0, 1],
                        outputRange: [25, 5],
                      }),
                      fontSize: gymNameAnimatedValue.interpolate({
                        inputRange: [0, 1],
                        outputRange: [16, 12],
                      }),
                      color: gymNameAnimatedValue.interpolate({
                        inputRange: [0, 1],
                        outputRange: [COLORS.textSecondary, COLORS.accent],
                      }),
                    }
                  ]}
                >
                  Gym Name
                </Animated.Text>

                <View style={styles.inputWrapper}>
                  <View style={styles.iconContainer}>
                    <MaterialIcons 
                      name="fitness-center" 
                      size={24} 
                      color={gymNameIsFocused ? COLORS.accent : COLORS.textSecondary} 
                    />
                  </View>
                  <TextInput
                    className='outline-none'
                    ref={gymNameInputRef}
                    value={gymName}
                    onChangeText={setGymName}
                    onFocus={() => handleFocus(setGymNameIsFocused, gymNameAnimatedValue)}
                    onBlur={() => handleBlur(setGymNameIsFocused, gymNameAnimatedValue, gymName)}
                    style={styles.textInput}
                    placeholderTextColor={COLORS.textTertiary}
                  />
                </View>
              </Pressable>

              {/* Password Input */}
              <Pressable 
                onPress={() => passwordInputRef.current?.focus()}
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
                      name="lock" 
                      size={24} 
                      color={passwordIsFocused ? COLORS.accent : COLORS.textSecondary} 
                    />
                  </View>
                  <TextInput
                    className='outline-none'
                    ref={passwordInputRef}
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={setPassword}
                    onFocus={() => handleFocus(setPasswordIsFocused, passwordAnimatedValue)}
                    onBlur={() => handleBlur(setPasswordIsFocused, passwordAnimatedValue, password)}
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

              {/* Confirm Password Input */}
              <Pressable 
                onPress={() => confirmPasswordInputRef.current?.focus()}
                style={[
                  styles.inputContainer,
                  confirmPasswordIsFocused && !confirmPassword && styles.inputContainerFocused,
                  confirmPassword && styles.inputContainerWithText
                ]}
              >
                <Animated.Text
                  style={[
                    styles.animatedLabel,
                    {
                      left: confirmPassword || confirmPasswordIsFocused ? 52 : 40,
                      top: confirmPasswordAnimatedValue.interpolate({
                        inputRange: [0, 1],
                        outputRange: [25, 5],
                      }),
                      fontSize: confirmPasswordAnimatedValue.interpolate({
                        inputRange: [0, 1],
                        outputRange: [16, 12],
                      }),
                      color: confirmPasswordAnimatedValue.interpolate({
                        inputRange: [0, 1],
                        outputRange: [COLORS.textSecondary, COLORS.accent],
                      }),
                    }
                  ]}
                >
                  Confirm Password
                </Animated.Text>

                <View style={styles.inputWrapper}>
                  <View style={styles.iconContainer}>
                    <MaterialIcons 
                      name="lock" 
                      size={24} 
                      color={confirmPasswordIsFocused ? COLORS.accent : COLORS.textSecondary} 
                    />
                  </View>
                  <TextInput
                    className='outline-none'
                    ref={confirmPasswordInputRef}
                    secureTextEntry={!showConfirmPassword}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    onFocus={() => handleFocus(setConfirmPasswordIsFocused, confirmPasswordAnimatedValue)}
                    onBlur={() => handleBlur(setConfirmPasswordIsFocused, confirmPasswordAnimatedValue, confirmPassword)}
                    style={styles.textInput}
                    placeholderTextColor={COLORS.textTertiary}
                    autoCapitalize="none"
                  />
                  <Pressable onPress={() => setShowConfirmPassword(!showConfirmPassword)} className="p-2">
                    <MaterialIcons 
                      name={showConfirmPassword ? "visibility" : "visibility-off"} 
                      size={24} 
                      color={COLORS.textSecondary} 
                    />
                  </Pressable>
                </View>
              </Pressable>
              
              {/* Validation errors */}
              {!passwordsMatch && (
                <Text style={styles.errorText}>
                  Passwords don't match
                </Text>
              )}
              
              {validationError ? (
                <Text style={styles.errorText}>
                  {validationError}
                </Text>
              ) : null}

              {/* Signup Button */}
              <Pressable
                onPress={handleSignup}
                className="rounded-xl py-3 mb-4 items-center mt-4"
                style={{ backgroundColor: COLORS.accent }}
              >
                {isLoading ? (
                  <ActivityIndicator color={COLORS.buttonText} />
                ) : (
                  <Text style={{ color: COLORS.buttonText }} className="font-semibold text-base">
                    Create Account
                  </Text>
                )}
              </Pressable>
              
              {/* Already have an account? */}
              <View className="flex-row mb-4 text-center justify-center items-center">
                <Text style={{ color: COLORS.textSecondary }} className="text-sm">
                  Already have an account?
                </Text>
                <Pressable
                  onPress={() => router.push('/login')}
                >
                  <Text style={{ color: COLORS.accent }} className="text-sm ml-2">Login</Text>
                </Pressable>
              </View>

              {/* Error Message */}
              {error && (
                <Text style={{ color: COLORS.expiringBadge }} className="text-center mt-2">{error}</Text>
              )}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}