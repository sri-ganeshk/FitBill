import React, { useEffect, useState, useCallback } from 'react';
import { 
  View, 
  Text, 
  TextInput,
  TouchableOpacity, 
  ActivityIndicator, 
  StyleSheet, 
  Animated, 
  Alert, 
  Modal,
  ScrollView
} from 'react-native';
import { FontAwesome5, Entypo, Ionicons, Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/auth';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';

// Import custom components
import HelpDeskComponent from '../../components/HelpDesk';
import ContactComponent from '../../components/contact';

// COLORS object from palette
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
  accent: "#4CAF50",           // Green accent
  buttonText: "#121212",       // Dark text for better contrast on bright backgrounds
  idBadgeBg: "#2C2C2C",        // Dark background for gym ID
  idBadgeText: "#FFFFFF",      // White text for gym ID
};

export default function ProfileScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  
  // State variables
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({ name: '', gym_name: '' });
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isPhoneChanged, setIsPhoneChanged] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otp, setOtp] = useState('');
  const [requestingOtp, setRequestingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const fadeAnim = useState(new Animated.Value(0))[0];
  const apiUrl = process.env.EXPO_PUBLIC_API_URL;
  
  // State variables for help desk and contact modals
  const [showHelpDeskModal, setShowHelpDeskModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  
  // Current user and date information
  

  const fetchAccountDetails = useCallback(async () => {
    try {
      const response = await axios.get(`${apiUrl}/account`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      console.log('Fetched account details:', response.data);
      setAccount(response.data);
      setFormData({ name: response.data.name, gym_name: response.data.gym_name });
      setPhoneNumber(response.data.phone_number || '');
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
    } catch (err) {
      console.error('Error fetching account details:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [apiUrl, fadeAnim, user?.token]);

  useEffect(() => {
    fetchAccountDetails();
  }, [fetchAccountDetails]);

  const handleUpdate = async () => {
    setLoading(true);
    try {
      // Update account details (name and gym_name)
      await axios.put(`${apiUrl}/account`, formData, {
        headers: {
          Authorization: `Bearer ${user.token}`,
          'Content-Type': 'application/json',
        },
      });
      
      // If phone number changed, start OTP process
      if (phoneNumber !== account.phone_number) {
        setIsPhoneChanged(true);
        await requestPhoneChange();
      } else {
        // Refresh account details and exit editing mode
        await fetchAccountDetails();
        setEditing(false);
      }
    } catch (err) {
      setError(err.message);
      Alert.alert("Error", err.response?.data?.error || err.message);
      setLoading(false);
    }
  };

  const requestPhoneChange = async () => {
    setRequestingOtp(true);
    try {
      await axios.post(`${apiUrl}/request_phone_change`, 
        { new_phone_number: phoneNumber }, 
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      
      setShowOtpModal(true);
      Alert.alert(
        "OTP Sent", 
        "We've sent a verification code to your current phone number. Please enter it to confirm your new phone number."
      );
    } catch (err) {
      Alert.alert("Error", err.response?.data?.error || err.message);
      setIsPhoneChanged(false);
    } finally {
      setRequestingOtp(false);
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    setVerifyingOtp(true);
    try {
      await axios.put(`${apiUrl}/update_phone_number`, 
        { otp }, 
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
            'Content-Type': 'application/json',
          },
        }
      );
      
      setShowOtpModal(false);
      setOtp('');
      setIsPhoneChanged(false);
      
      Alert.alert("Success", "Your phone number has been updated successfully!");
      
      // Refresh account details
      await fetchAccountDetails();
      setEditing(false);
    } catch (err) {
      Alert.alert("Error", err.response?.data?.error || err.message);
    } finally {
      setVerifyingOtp(false);
    }
  };

  const cancelPhoneChange = () => {
    setShowOtpModal(false);
    setOtp('');
    setIsPhoneChanged(false);
    setPhoneNumber(account?.phone_number || '');
  };

  const handleLogout = () => {
    logout();
    router.replace('/');
  };

  const renderContent = () => {
    if (loading && !requestingOtp && !verifyingOtp) {
      return (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color={COLORS.accent} />
        </View>
      );
    }
    
    if (error && !showOtpModal) {
      return <Text style={styles.error}>{error}</Text>;
    }

    return (
      <Animated.View style={{ opacity: fadeAnim, width: '100%' }}>
       
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={{zIndex: 1}}>
              <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Settings</Text>
          </View>

          <View style={styles.infoContainer}>
            <Text style={styles.name}>{account?.gym_name || userName}</Text>
          </View>

          {/* Personal Information Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Personal Information</Text>
            <TouchableOpacity onPress={() => setEditing(!editing)}>
              <Text style={styles.edit}>{editing ? 'Cancel' : 'Edit'}</Text>
            </TouchableOpacity>
          </View>

          {editing ? (
            <View style={styles.card}>
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
                placeholder="Name"
                placeholderTextColor={COLORS.textTertiary}
              />
              <TextInput
                style={styles.input}
                value={phoneNumber}
                onChangeText={(text) => setPhoneNumber(text)}
                placeholder="Phone Number"
                placeholderTextColor={COLORS.textTertiary}
                keyboardType="phone-pad"
              />
              {phoneNumber !== account?.phone_number && (
                <Text style={styles.notice}>
                  Changing your phone number will require verification
                </Text>
              )}
              <TextInput
                style={styles.input}
                value={formData.gym_name}
                onChangeText={(text) => setFormData({ ...formData, gym_name: text })}
                placeholder="Gym Name"
                placeholderTextColor={COLORS.textTertiary}
              />
              <TouchableOpacity 
                style={styles.saveButton} 
                onPress={handleUpdate}
                disabled={loading || requestingOtp}
              >
                {loading || requestingOtp ? (
                  <ActivityIndicator size="small" color={COLORS.buttonText} />
                ) : (
                  <Text style={styles.saveButtonText}>Save</Text>
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.card}>
              <View style={styles.infoRow}>
                <FontAwesome5 name="user" size={20} color={COLORS.textPrimary} />
                <Text style={styles.infoText}>{account?.name || userName}</Text>
              </View>
              <View style={styles.infoRow}>
                <FontAwesome5 name="phone" size={20} color={COLORS.textPrimary} />
                <Text style={styles.infoText}>{account?.phone_number || '9898712132'}</Text>
              </View>
              <View style={styles.infoRow}>
                <FontAwesome5 name="dumbbell" size={20} color={COLORS.textPrimary} />
                <Text style={styles.infoText}>{account?.gym_name || 'My Gym'}</Text>
              </View>
            </View>
          )}

          {/* Revenue Section with link */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Revenue</Text>
          </View>
          <View style={styles.card}>
            <TouchableOpacity 
              style={styles.viewMoreButton}
              onPress={() => router.push('../revenue')}
            >
              <Text style={styles.viewMoreText}>View Revenue Details</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.card}>
            <TouchableOpacity 
              style={styles.viewMoreButton}
              onPress={() => router.push('../ExpenseScreen')}
            >
              <Text style={styles.viewMoreText}>View Expense Details</Text>
            </TouchableOpacity>
          </View>

          {/* Utilities Section with only help desk, contact, and logout */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Utilities</Text>
          </View>
          <View style={styles.utilitiesCard}>
            {/* Help Desk option */}
            <TouchableOpacity 
              style={styles.utilityRow} 
              onPress={() => setShowHelpDeskModal(true)}
            >
              <Feather name="help-circle" size={20} color={COLORS.textPrimary} />
              <Text style={styles.utilityText}>Help Desk</Text>
              <Feather name="chevron-right" size={16} color={COLORS.textSecondary} />
            </TouchableOpacity>
            
            {/* Contact option */}
            <TouchableOpacity 
              style={styles.utilityRow} 
              onPress={() => setShowContactModal(true)}
            >
              <Feather name="phone" size={20} color={COLORS.textPrimary} />
              <Text style={styles.utilityText}>Contact</Text>
              <Feather name="chevron-right" size={16} color={COLORS.textSecondary} />
            </TouchableOpacity>
            
            {/* Logout button */}
            <TouchableOpacity style={styles.utilityRow} onPress={handleLogout}>
              <Feather name="log-out" size={20} color={COLORS.textPrimary} />
              <Text style={styles.utilityText}>Log-Out</Text>
              <Feather name="chevron-right" size={16} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
      
      </Animated.View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.background }}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {renderContent()}
      </ScrollView>

      {/* OTP Verification Modal */}
      <Modal
        visible={showOtpModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => cancelPhoneChange()}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Verify Phone Number</Text>
            <Text style={styles.modalDescription}>
              Please enter the verification code sent to your current phone number.
            </Text>
            <TextInput
              style={styles.otpInput}
              value={otp}
              onChangeText={setOtp}
              placeholder="Enter OTP"
              placeholderTextColor={COLORS.textTertiary}
              keyboardType="number-pad"
              maxLength={6}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={cancelPhoneChange}
                disabled={verifyingOtp}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalButton, styles.verifyButton]}
                onPress={verifyOtp}
                disabled={otp.length < 4 || verifyingOtp}
              >
                {verifyingOtp ? (
                  <ActivityIndicator size="small" color={COLORS.buttonText} />
                ) : (
                  <Text style={styles.buttonText}>Verify</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Help Desk Component Modal */}
      {showHelpDeskModal && (
        <HelpDeskComponent 
          visible={showHelpDeskModal}
          onClose={() => setShowHelpDeskModal(false)}
          colors={COLORS}
        />
      )}

      {/* Contact Component Modal */}
      {showContactModal && (
        <ContactComponent 
          visible={showContactModal}
          onClose={() => setShowContactModal(false)}
          colors={COLORS}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
    position: 'relative',
  },
  headerTitle: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 0,
  },
  infoContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  name: {
    color: COLORS.textPrimary,
    fontSize: 22,
    fontWeight: 'bold',
  },
  activeText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 5,
  },
  section: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    alignItems: 'center',
    paddingVertical: 5,
  },
  sectionTitle: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  edit: {
    color: COLORS.accent,
    fontSize: 14,
    padding: 5,
  },
  card: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 10,
    padding: 15,
    marginBottom: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  infoText: {
    color: COLORS.textPrimary,
    marginLeft: 10,
    fontSize: 15,
    flex: 1,
  },
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
    marginVertical: 8,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.inputBg,
  },
  saveButton: {
    backgroundColor: COLORS.accent,
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
    alignItems: 'center',
  },
  saveButtonText: {
    color: COLORS.buttonText,
    fontSize: 16,
    fontWeight: 'bold',
  },
  notice: {
    color: COLORS.dueBadge,
    fontSize: 12,
    marginBottom: 8,
    fontStyle: 'italic',
  },
  utilitiesCard: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  utilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
    paddingVertical: 5,
  },
  utilityText: {
    color: COLORS.textPrimary,
    marginLeft: 10,
    fontSize: 15,
    flex: 1,
  },
  logoutButton: {
    backgroundColor: COLORS.expiringBadge,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 30,
  },
  logoutText: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '600',
  },
  viewMoreButton: {
    padding: 10,
    borderRadius: 6,
    alignItems: 'center',
    backgroundColor: COLORS.inputBg,
  },
  viewMoreText: {
    color: COLORS.accent,
    fontSize: 14,
    fontWeight: '500',
  },
  error: {
    color: COLORS.expiringBadge,
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    backgroundColor: COLORS.cardBg,
    borderRadius: 10,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 10,
  },
  modalDescription: {
    textAlign: 'center',
    marginBottom: 15,
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  otpInput: {
    width: '100%',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 18,
    textAlign: 'center',
    backgroundColor: COLORS.inputBg,
    letterSpacing: 2,
    color: COLORS.textPrimary,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.accent,
  },
  verifyButton: {
    backgroundColor: COLORS.accent,
  },
  cancelButtonText: {
    color: COLORS.textPrimary,
    fontWeight: 'bold',
  },
  buttonText: {
    color: COLORS.buttonText,
    fontWeight: 'bold',
  }
});