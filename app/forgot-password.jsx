import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Fontisto from '@expo/vector-icons/Fontisto';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage'; // Add this import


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

export default function ForgotPassword() {
  const router = useRouter();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [stage, setStage] = useState('phone'); // 'phone', 'otp', or 'password'
  const [showPassword, setShowPassword] = useState(false);
  const [maskedPhone, setMaskedPhone] = useState('');

  const requestPasswordReset = async () => {
    if (!phoneNumber) {
      setError('Phone number is required');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/request_password_reset`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phone_number: phoneNumber }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to request password reset');
      }

      setMaskedPhone(data.phone_number || phoneNumber);
      setStage('otp');
      Alert.alert('OTP Sent', `An OTP has been sent to your phone number. Please enter it to continue.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const resetPassword = async () => {
    if (!otp) {
      setError('OTP is required');
      return;
    }

    if (!newPassword || newPassword.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Passwords don\'t match');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/reset_password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phone_number: phoneNumber,
          otp,
          new_password: newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to reset password');
      }

      // If login was successful, store the token and redirect
      await AsyncStorage.setItem('authToken', data.token);
      
      // Show success message
      Alert.alert(
        'Success', 
        'Your password has been reset successfully!',
        [{ text: 'OK', onPress: () => router.replace('/(protected)/dashboard') }]
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const resendOtp = () => {
    requestPasswordReset();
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
    inputWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      height: 40,
    },
    iconContainer: {
      marginRight: 16,
      justifyContent: 'center',
      alignItems: 'center',
      height: '100%',
    },
    textInput: {
      flex: 1,
      color: COLORS.textPrimary,
      paddingVertical: 8,
      fontSize: 16,
    },
    label: {
      color: COLORS.textSecondary,
      marginBottom: 8,
      fontSize: 14,
    },
    buttonPrimary: {
      backgroundColor: COLORS.accent,
      borderRadius: 12,
      paddingVertical: 14,
      alignItems: 'center',
      marginBottom: 16,
    },
    buttonSecondary: {
      borderRadius: 12,
      paddingVertical: 14,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: COLORS.border,
    },
    buttonText: {
      color: COLORS.buttonText,
      fontWeight: '600',
      fontSize: 16,
    },
    buttonTextSecondary: {
      color: COLORS.textPrimary,
      fontWeight: '600',
      fontSize: 16,
    },
    errorText: {
      color: COLORS.expiringBadge,
      marginBottom: 16,
    },
    otpInputsContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 24,
    },
    otpInput: {
      width: 50,
      height: 50,
      borderWidth: 1,
      borderRadius: 8,
      borderColor: COLORS.border,
      backgroundColor: COLORS.inputBg,
      color: COLORS.textPrimary,
      fontSize: 20,
      textAlign: 'center',
    },
    linkText: {
      color: COLORS.accent,
      textAlign: 'center',
      marginTop: 8,
    }
  });

  return (
    <SafeAreaProvider>
      <SafeAreaView className="flex-1" style={{ backgroundColor: COLORS.background }}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          className="flex-1"
        >
          <View className="flex-1 p-6">
            {/* Go Back Button */}
            <Pressable 
              onPress={() => router.back()}
              className="mb-6 flex-row items-center"
            >
              <MaterialIcons name="arrow-back" size={24} color={COLORS.textPrimary} />
              <Text style={{ color: COLORS.textPrimary, marginLeft: 8 }}>Back to Login</Text>
            </Pressable>
            
            <View className="rounded-2xl p-6" style={{ backgroundColor: COLORS.cardBg }}>
              <Text className="text-2xl font-bold mb-6" style={{ color: COLORS.textPrimary }}>
                {stage === 'phone' ? 'Forgot Password' : 
                 stage === 'otp' ? 'Verify OTP' : 
                 'Create New Password'}
              </Text>
              
              {stage === 'phone' && (
                <>
                  <Text style={styles.label}>Enter your phone number</Text>
                  <View style={styles.inputContainer}>
                    <View style={styles.inputWrapper}>
                      <View style={styles.iconContainer}>
                        <Fontisto name="phone" size={20} color={COLORS.textSecondary} />
                      </View>
                      <TextInput
                        placeholder="Phone Number"
                        placeholderTextColor={COLORS.textTertiary}
                        value={phoneNumber}
                        onChangeText={setPhoneNumber}
                        keyboardType="phone-pad"
                        style={styles.textInput}
                        className="outline-none"
                      />
                    </View>
                  </View>
                  
                  <Pressable
                    style={styles.buttonPrimary}
                    onPress={requestPasswordReset}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <ActivityIndicator color={COLORS.buttonText} />
                    ) : (
                      <Text style={styles.buttonText}>Send OTP</Text>
                    )}
                  </Pressable>
                </>
              )}
              
              {stage === 'otp' && (
                <>
                  <Text style={{ color: COLORS.textSecondary, marginBottom: 24 }}>
                    OTP has been sent to {maskedPhone}
                  </Text>
                  
                  <Text style={styles.label}>Enter 6-digit OTP</Text>
                  <View style={styles.inputContainer}>
                    <View style={styles.inputWrapper}>
                      <View style={styles.iconContainer}>
                        <MaterialIcons name="sms" size={24} color={COLORS.textSecondary} />
                      </View>
                      <TextInput
                        placeholder="6-digit OTP"
                        placeholderTextColor={COLORS.textTertiary}
                        value={otp}
                        onChangeText={setOtp}
                        keyboardType="number-pad"
                        maxLength={6}
                        style={styles.textInput}
                        className="outline-none"
                      />
                    </View>
                  </View>
                  
                  <Text style={{ color: COLORS.textSecondary, marginBottom: 16 }}>
                    Didn't receive OTP? 
                    <Text 
                      style={{ color: COLORS.accent }}
                      onPress={resendOtp}
                    > Resend OTP</Text>
                  </Text>
                  
                  <Text style={styles.label}>New Password</Text>
                  <View style={styles.inputContainer}>
                    <View style={styles.inputWrapper}>
                      <View style={styles.iconContainer}>
                        <MaterialIcons name="lock" size={24} color={COLORS.textSecondary} />
                      </View>
                      <TextInput
                        placeholder="New Password"
                        placeholderTextColor={COLORS.textTertiary}
                        value={newPassword}
                        onChangeText={setNewPassword}
                        secureTextEntry={!showPassword}
                        style={styles.textInput}
                        className="outline-none"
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
                  </View>
                  
                  <Text style={styles.label}>Confirm New Password</Text>
                  <View style={styles.inputContainer}>
                    <View style={styles.inputWrapper}>
                      <View style={styles.iconContainer}>
                        <MaterialIcons name="lock" size={24} color={COLORS.textSecondary} />
                      </View>
                      <TextInput
                        placeholder="Confirm New Password"
                        placeholderTextColor={COLORS.textTertiary}
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secureTextEntry={!showPassword}
                        style={styles.textInput}
                        className="outline-none"
                        autoCapitalize="none"
                      />
                    </View>
                  </View>
                  
                  <Pressable
                    style={styles.buttonPrimary}
                    onPress={resetPassword}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <ActivityIndicator color={COLORS.buttonText} />
                    ) : (
                      <Text style={styles.buttonText}>Reset Password</Text>
                    )}
                  </Pressable>
                </>
              )}
              
              {/* Error display */}
              {error && (
                <Text style={styles.errorText}>{error}</Text>
              )}
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}