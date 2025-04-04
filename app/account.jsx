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
  Modal 
} from 'react-native';
import axios from 'axios';
import { useAuthStore } from "@/store/auth";

const AccountScreen = () => {
  const user = useAuthStore((state) => state.user);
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

  const fetchAccountDetails = useCallback(async () => {
    try {
      const response = await axios.get(`${apiUrl}/account`, {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      setAccount(response.data);
      setFormData({
        name: response.data.name,
        gym_name: response.data.gym_name,
      });
      setPhoneNumber(response.data.phone_number || '');
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [apiUrl, fadeAnim, user.token]);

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
    setPhoneNumber(account.phone_number);
  };

  if (loading && !requestingOtp && !verifyingOtp) {
    return <ActivityIndicator size="large" color="#007BFF" />;
  }
  if (error && !showOtpModal) {
    return <Text style={styles.error}>{error}</Text>;
  }

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}> 
      <Text style={styles.title}>Account Details</Text>
      {editing ? (
        <>
          <TouchableOpacity style={styles.backButton} onPress={() => setEditing(false)}>
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            value={formData.name}
            onChangeText={(text) => setFormData({ ...formData, name: text })}
            placeholder="Name"
            placeholderTextColor="#007BFF"
          />
          <TextInput
            style={styles.input}
            value={phoneNumber}
            onChangeText={(text) => setPhoneNumber(text)}
            placeholder="Phone Number"
            placeholderTextColor="#007BFF"
            keyboardType="phone-pad"
          />
          {phoneNumber !== account.phone_number && (
            <Text style={styles.notice}>
              Changing your phone number will require verification via WhatsApp
            </Text>
          )}
          <TextInput
            style={styles.input}
            value={formData.gym_name}
            onChangeText={(text) => setFormData({ ...formData, gym_name: text })}
            placeholder="Gym Name"
            placeholderTextColor="#007BFF"
          />
          <TouchableOpacity 
            style={styles.button} 
            onPress={handleUpdate}
            disabled={loading || requestingOtp}
          >
            {loading || requestingOtp ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Text style={styles.buttonText}>Save</Text>
            )}
          </TouchableOpacity>
        </>
      ) : (
        <>
          <Text style={styles.info}>Name: {account.name}</Text>
          <Text style={styles.info}>Phone: {account.phone_number}</Text>
          <Text style={styles.info}>Gym Name: {account.gym_name}</Text>
          <TouchableOpacity style={styles.editButton} onPress={() => setEditing(true)}>
            <Text style={styles.buttonText}>Edit</Text>
          </TouchableOpacity>
        </>
      )}

      {/* OTP Modal */}
      <Modal
        visible={showOtpModal}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Enter Verification Code</Text>
            <Text style={styles.modalDescription}>
              A verification code has been sent to your current phone number. 
              Please enter it below to confirm your new number.
            </Text>
            <TextInput
              style={styles.otpInput}
              value={otp}
              onChangeText={setOtp}
              placeholder="Enter 6-digit OTP"
              placeholderTextColor="#007BFF"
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
                disabled={!otp || otp.length !== 6 || verifyingOtp}
              >
                {verifyingOtp ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text style={styles.buttonText}>Verify</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#007BFF',
    marginBottom: 15,
  },
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#007BFF',
    padding: 10,
    marginVertical: 8,
    borderRadius: 8,
    backgroundColor: '#f0f8ff',
  },
  button: {
    backgroundColor: '#007BFF',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  info: {
    fontSize: 16,
    marginVertical: 4,
    color: '#333',
  },
  error: {
    color: 'red',
    fontSize: 16,
  },
  backButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#007BFF',
    padding: 8,
    borderRadius: 5,
  },
  backButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  editButton: {
    backgroundColor: '#007BFF',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
    alignItems: 'center',
  },
  notice: {
    color: '#007BFF',
    fontSize: 14,
    marginBottom: 8,
    fontStyle: 'italic',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    backgroundColor: 'white',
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
    color: '#007BFF',
    marginBottom: 10,
  },
  modalDescription: {
    textAlign: 'center',
    marginBottom: 15,
    color: '#333',
  },
  otpInput: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#007BFF',
    borderRadius: 8,
    padding: 12,
    fontSize: 18,
    textAlign: 'center',
    backgroundColor: '#f0f8ff',
    letterSpacing: 2,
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
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#007BFF',
  },
  verifyButton: {
    backgroundColor: '#007BFF',
  },
  cancelButtonText: {
    color: '#007BFF',
    fontWeight: 'bold',
  }
});

export default AccountScreen;
