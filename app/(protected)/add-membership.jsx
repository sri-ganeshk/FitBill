import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  Button,
  Alert,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Switch,
  Platform,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import Icon from 'react-native-vector-icons/FontAwesome';
import { useAuthStore } from "@/store/auth";

const MembershipScreen = () => {
  const user = useAuthStore((state) => state.user);
  const apiUrl = process.env.EXPO_PUBLIC_API_URL
  
  const [gymId, setGymId] = useState('');
  const [profile, setProfile] = useState(null);
  const [isNewUser, setIsNewUser] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [name, setName] = useState('');
  const [duration, setDuration] = useState('');
  // Keep startDate as a Date object and a formatted string for the input field
  const [startDate, setStartDate] = useState(new Date());
  const [startDateInput, setStartDateInput] = useState(formatDate(new Date()));
  const [showCalendar, setShowCalendar] = useState(false);
  const [paymentMode, setPaymentMode] = useState('cash');
  const [amount, setAmount] = useState('');
  const [upiOrCardNumber, setUpiOrCardNumber] = useState('');
  const [workoutType, setWorkoutType] = useState('');
  const [personalTraining, setPersonalTraining] = useState(false);
  const [message, setMessage] = useState('');
  const [customAlertVisible, setCustomAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState('success'); // 'success', 'error', 'info'

  // Helper to format Date to YYYY-MM-DD
  function formatDate(date) {
    return date.toISOString().split('T')[0];
  }

  // Show custom styled alert
  const showCustomAlert = (title, message, type = 'info') => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertType(type);
    setCustomAlertVisible(true);
  };

  // Calculate minimum selectable date based on profile.end_date
  const minSelectableDate = profile && profile.end_date
    ? (() => {
        const endDate = new Date(profile.end_date);
        const oneMonthFromNow = new Date();
        oneMonthFromNow.setMonth(oneMonthFromNow.getMonth() + 1);
        
        // If end_date is within one month, allow selection from the end_date
        if (endDate <= oneMonthFromNow) {
          return formatDate(endDate);
        } else {
          // Otherwise, allow selection from the day after end_date
          return formatDate(new Date(endDate.getTime() + 86400000));
        }
      })()
    : formatDate(new Date());

  // Fetch profile from GET /get_profile endpoint
  const fetchProfile = async () => {
    if (!gymId) {
      showCustomAlert('Error', 'Gym ID is required', 'error');
      return;
    }
    try {
      const response = await fetch(`${apiUrl}/get_profile?gym_id=${gymId}`, {
        headers: {
          authorization: `Bearer ${user.token}`,
        },
      });
      const data = await response.json();
      if (!response.ok) {
        if (
          response.status === 404 &&
          data.error &&
          data.error.toLowerCase().includes('customer not found')
        ) {
          setIsNewUser(true);
          showCustomAlert('New User', 'Customer not found. Please fill out the details to create a new user.', 'info');
          setProfile(null);
        } else {
          showCustomAlert('Error', data.error || 'Failed to fetch profile', 'error');
        }
        return;
      }
      setProfile(data);
      setName(data.name);
      setPhoneNumber(data.phone_number);
      setIsNewUser(false);
      showCustomAlert('Success', 'Profile loaded successfully', 'success');
    } catch (error) {
      showCustomAlert('Error', error.message, 'error');
    }
  };

  // Handle calendar day press from the calendar component
  const onDayPress = (day) => {
    const selectedDate = new Date(day.dateString);
    if (profile && profile.end_date) {
      const endDate = new Date(profile.end_date);
      const oneMonthFromNow = new Date();
      oneMonthFromNow.setMonth(oneMonthFromNow.getMonth() + 1);
      
      // Apply the same logic as minSelectableDate
      if (endDate > oneMonthFromNow) {
        // For end dates more than a month away, require dates after end_date
        const endDatePlusOne = new Date(endDate.getTime() + 86400000);
        if (selectedDate < endDatePlusOne) {
          showCustomAlert('Error', 'Start date must be after the membership end date', 'error');
          return;
        }
      } else {
        // For end dates within a month, allow selection starting from end_date
        if (selectedDate < endDate) {
          showCustomAlert('Error', 'Start date must be on or after the membership end date', 'error');
          return;
        }
      }
    }
    setStartDate(selectedDate);
    setStartDateInput(formatDate(selectedDate));
    setShowCalendar(false);
  };

  // Handle when user types in the date text input and leaves the field
  const handleDateInputBlur = () => {
    const parsedDate = new Date(startDateInput);
    if (isNaN(parsedDate)) {
      showCustomAlert('Error', 'Invalid date format. Please use YYYY-MM-DD.', 'error');
      setStartDateInput(formatDate(startDate));
      return;
    }
    
    if (profile && profile.end_date) {
      const endDate = new Date(profile.end_date);
      const oneMonthFromNow = new Date();
      oneMonthFromNow.setMonth(oneMonthFromNow.getMonth() + 1);
      
      if (endDate > oneMonthFromNow) {
        // For end dates more than a month away
        const minDate = new Date(endDate.getTime() + 86400000);
        if (parsedDate < minDate) {
          showCustomAlert('Error', 'Start date must be after the membership end date', 'error');
          setStartDateInput(formatDate(startDate));
          return;
        }
      } else {
        // For end dates within a month
        if (parsedDate < endDate) {
          showCustomAlert('Error', 'Start date must be on or after the membership end date', 'error');
          setStartDateInput(formatDate(startDate));
          return;
        }
      }
    }
    
    setStartDate(parsedDate);
    setStartDateInput(formatDate(parsedDate));
  };

  // Create membership using POST /membership endpoint
  const createMembership = async () => {
    const requiredFields = {
      'Gym ID': gymId,
      'Phone Number': phoneNumber,
      'Name': name,
      'Duration': duration,
      'Amount': amount,
      'Workout Type': workoutType,
    };
    
    // Add UPI/Card field if payment mode is not cash
    if (paymentMode !== 'cash' && !upiOrCardNumber) {
      requiredFields['UPI ID/Card Number'] = upiOrCardNumber;
    }
    
    // Check for empty required fields
    const emptyFields = Object.entries(requiredFields)
      .filter(([_, value]) => !value)
      .map(([key]) => key);
    
    if (emptyFields.length > 0) {
      showCustomAlert('Error', `Please fill in all required fields: ${emptyFields.join(', ')}`, 'error');
      return;
    }
    
    try {
      const payload = {
        gym_id: gymId,
        phone_number: phoneNumber,
        name: name,
        duration: duration,
        start_date: startDate,
        payment_mode: paymentMode,
        amount: amount,
        workout_type: workoutType,
        personal_training: personalTraining,
      };
      
      // Add UPI ID or card number if payment mode is not cash
      if (paymentMode !== 'cash') {
        payload.payment_details = upiOrCardNumber;
      }
      
      const response = await fetch(`${apiUrl}/membership`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        showCustomAlert('Error', data.error || 'Failed to create membership', 'error');
        return;
      }
      showCustomAlert('Success', 'Membership created successfully!', 'success');
      // Clear the form
      setGymId('');
      setProfile(null);
      setIsNewUser(false);
      setPhoneNumber('');
      setName('');
      setDuration('');
      const newDate = new Date();
      setStartDate(newDate);
      setStartDateInput(formatDate(newDate));
      setPaymentMode('cash');
      setAmount('');
      setUpiOrCardNumber('');
      setWorkoutType('');
      setPersonalTraining(false);
      setMessage('');
    } catch (error) {
      showCustomAlert('Error', error.message, 'error');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Custom Alert Modal */}
        <Modal
          visible={customAlertVisible}
          transparent
          animationType="fade"
        >
          <View style={styles.modalOverlay}>
            <View style={styles.alertContainer}>
              <View style={[
                styles.alertHeader,
                alertType === 'success' ? styles.successHeader : 
                alertType === 'error' ? styles.errorHeader : styles.infoHeader
              ]}>
                <Text style={styles.alertHeaderText}>{alertTitle}</Text>
              </View>
              <View style={styles.alertBody}>
                <Text style={styles.alertMessage}>{alertMessage}</Text>
              </View>
              <TouchableOpacity 
                style={[
                  styles.alertButton,
                  alertType === 'success' ? styles.successButton : 
                  alertType === 'error' ? styles.errorButton : styles.infoButton
                ]} 
                onPress={() => setCustomAlertVisible(false)}
              >
                <Text style={styles.alertButtonText}>OK</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionHeader}>Get Customer Profile</Text>
          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.flexInput]}
              placeholder="Enter Gym ID"
              placeholderTextColor="#888"
              value={gymId}
              onChangeText={setGymId}
            />
            <TouchableOpacity style={styles.searchButton} onPress={fetchProfile}>
              <Icon name="search" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
          
          {isNewUser && (
            <View style={styles.newUserBanner}>
              <Icon name="info-circle" size={18} color="#3498db" style={styles.bannerIcon} />
              <Text style={styles.newUserText}>
                New user. Please fill in the details below.
              </Text>
            </View>
          )}
        </View>

        <View style={styles.sectionContainer}>
          <Text style={styles.sectionHeader}>Create Membership</Text>
          <View style={styles.formGroup}>
            <Text style={styles.label}>Phone Number:</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter phone number"
              placeholderTextColor="#888"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              keyboardType="phone-pad"
              editable={!profile} // disable if profile exists
            />
            
            <Text style={styles.label}>Name:</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter full name"
              placeholderTextColor="#888"
              value={name}
              onChangeText={setName}
              editable={!profile} // disable if profile exists
            />
            
            <Text style={styles.label}>Duration:</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter duration in months"
              placeholderTextColor="#888"
              value={duration}
              onChangeText={setDuration}
              keyboardType="numeric"
            />
            
            <Text style={styles.label}>Start Date:</Text>
            <View style={styles.row}>
              <TextInput
                style={[styles.input, styles.flexInput]}
                value={startDateInput}
                onChangeText={setStartDateInput}
                onBlur={handleDateInputBlur}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#888"
              />
              <TouchableOpacity style={styles.calendarButton} onPress={() => setShowCalendar(true)}>
                <Icon name="calendar" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.label}>Payment Mode:</Text>
            <View style={styles.tabContainer}>
              <TouchableOpacity 
                style={[styles.tab, paymentMode === 'cash' && styles.tabActive]}
                onPress={() => setPaymentMode('cash')}
              >
                <Icon name="money" size={16} color={paymentMode === 'cash' ? '#fff' : '#333'} />
                <Text style={[styles.tabText, paymentMode === 'cash' && styles.tabTextActive]}>Cash</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.tab, paymentMode === 'upi' && styles.tabActive]}
                onPress={() => setPaymentMode('upi')}
              >
                <Icon name="qrcode" size={16} color={paymentMode === 'upi' ? '#fff' : '#333'} />
                <Text style={[styles.tabText, paymentMode === 'upi' && styles.tabTextActive]}>UPI</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.tab, paymentMode === 'card' && styles.tabActive]}
                onPress={() => setPaymentMode('card')}
              >
                <Icon name="credit-card" size={16} color={paymentMode === 'card' ? '#fff' : '#333'} />
                <Text style={[styles.tabText, paymentMode === 'card' && styles.tabTextActive]}>Card</Text>
              </TouchableOpacity>
            </View>
            
            {paymentMode !== 'cash' && (
              <>
                <Text style={styles.label}>{paymentMode === 'upi' ? 'UPI ID:' : 'Card Number:'}</Text>
                <TextInput
                  style={styles.input}
                  placeholder={paymentMode === 'upi' ? "Enter UPI ID" : "Enter card number"}
                  placeholderTextColor="#888"
                  value={upiOrCardNumber}
                  onChangeText={setUpiOrCardNumber}
                  keyboardType={paymentMode === 'card' ? "numeric" : "default"}
                />
              </>
            )}
            
            <Text style={styles.label}>Amount (INR):</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter amount"
              placeholderTextColor="#888"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
            />
            
            <Text style={styles.label}>Workout Type:</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter workout type (e.g., Cardio, Weight Training)"
              placeholderTextColor="#888"
              value={workoutType}
              onChangeText={setWorkoutType}
            />
            
            <View style={styles.switchContainer}>
              <Text style={styles.switchLabel}>Personal Training:</Text>
              <Switch
                value={personalTraining}
                onValueChange={setPersonalTraining}
                trackColor={{ false: '#d0d0d0', true: '#2ecc71' }}
                thumbColor={personalTraining ? '#fff' : '#f4f3f4'}
                ios_backgroundColor="#d0d0d0"
              />
            </View>
            
            <TouchableOpacity style={styles.submitButton} onPress={createMembership}>
              <Text style={styles.submitButtonText}>Create Membership</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
      
      {/* Calendar Modal */}
      <Modal visible={showCalendar} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.calendarModalContent}>
            <Text style={styles.modalHeader}>Select Start Date</Text>
            <Calendar
              onDayPress={onDayPress}
              minDate={minSelectableDate}
              markedDates={{
                [startDateInput]: { selected: true, marked: true, selectedColor: '#3498db' },
              }}
              theme={{
                todayTextColor: '#3498db',
                selectedDayBackgroundColor: '#3498db',
                arrowColor: '#3498db',
              }}
            />
            <TouchableOpacity 
              style={styles.modalCloseButton} 
              onPress={() => setShowCalendar(false)}
            >
              <Text style={styles.modalCloseButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#f5f6fa'
  },
  scrollContainer: { 
    padding: 16,
    paddingBottom: 30
  },
  sectionContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionHeader: { 
    fontSize: 20, 
    fontWeight: 'bold', 
    color: '#2c3e50',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingBottom: 10,
  },
  formGroup: { 
    marginBottom: 10 
  },
  label: { 
    marginBottom: 8, 
    fontSize: 15,
    fontWeight: '500',
    color: '#2c3e50',
  },
  input: {
    borderWidth: 1,
    borderColor: '#dcdde1',
    borderRadius: 8,
    padding: Platform.OS === 'ios' ? 12 : 10,
    marginBottom: 16,
    fontSize: 16,
    backgroundColor: '#f8f9fa',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  flexInput: {
    flex: 1,
  },
  searchButton: {
    backgroundColor: '#3498db',
    padding: 12,
    marginLeft: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    width: 46,
    height: 46,
  },
  calendarButton: {
    backgroundColor: '#3498db',
    padding: 12,
    marginLeft: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    width: 46,
    height: 46,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  calendarModalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '95%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.27,
    shadowRadius: 4.65,
    elevation: 6,
  },
  modalHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
    color: '#2c3e50',
  },
  modalCloseButton: {
    backgroundColor: '#3498db',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  modalCloseButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#dcdde1',
    overflow: 'hidden',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: '#f8f9fa',
    gap: 8,
  },
  tabActive: {
    backgroundColor: '#3498db',
  },
  tabText: {
    color: '#333',
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#fff',
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    marginBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  switchLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#2c3e50',
  },
  submitButton: {
    backgroundColor: '#2ecc71',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  submitButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  newUserBanner: {
    backgroundColor: '#ebf5fb',
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#3498db',
  },
  bannerIcon: {
    marginRight: 8,
  },
  newUserText: {
    color: '#2980b9',
    fontSize: 14,
    fontWeight: '500',
  },
  alertContainer: {
    width: '80%',
    backgroundColor: 'white',
    borderRadius: 10,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  alertHeader: {
    padding: 15,
    alignItems: 'center',
  },
  successHeader: {
    backgroundColor: '#2ecc71',
  },
  errorHeader: {
    backgroundColor: '#e74c3c',
  },
  infoHeader: {
    backgroundColor: '#3498db',
  },
  alertHeaderText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 18,
  },
  alertBody: {
    padding: 20,
    alignItems: 'center',
  },
  alertMessage: {
    textAlign: 'center',
    fontSize: 16,
    color: '#333',
  },
  alertButton: {
    paddingVertical: 12,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  successButton: {
    backgroundColor: '#f8fff9',
  },
  errorButton: {
    backgroundColor: '#fff8f8',
  },
  infoButton: {
    backgroundColor: '#f8faff',
  },
  alertButtonText: {
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default MembershipScreen;