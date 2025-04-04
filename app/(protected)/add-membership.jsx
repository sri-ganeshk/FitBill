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
  ActivityIndicator,
  Animated,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import Icon from 'react-native-vector-icons/FontAwesome';
import { useAuthStore } from "@/store/auth";
import { z } from 'zod'; 

// Define Zod validation schema
const membershipSchema = z.object({
  gymId: z.string().min(1, { message: "Gym ID is required" }),
  phoneNumber: z.string()
    .min(10, { message: "Phone number must be at least 10 digits" })
    .regex(/^\d+$/, { message: "Phone number must contain only digits" }),
  name: z.string().min(3, { message: "Name must be at least 3 characters" }),
  duration: z.string()
    .min(1, { message: "Duration is required" })
    .refine(val => !isNaN(Number(val)) && Number(val) > 0, {
      message: "Duration must be a positive number"
    }),
  startDate: z.date().min(new Date('2020-01-01'), { message: "Start date must be valid" }),
  paymentMode: z.enum(['cash', 'upi', 'card'], { 
    errorMap: () => ({ message: "Invalid payment mode" })
  }),
  amount: z.string()
    .min(1, { message: "Amount is required" })
    .refine(val => !isNaN(Number(val)) && Number(val) > 0, {
      message: "Amount must be a positive number"
    }),
  upiOrCardNumber: z.string().optional(),
  workoutType: z.string().min(1, { message: "Workout type is required" }),
  personalTraining: z.boolean(),
});

// Additional validation for card/UPI payment modes
const paymentDetailsSchema = z.union([
  z.object({
    paymentMode: z.literal('cash'),
    upiOrCardNumber: z.string().optional(),
  }),
  z.object({
    paymentMode: z.literal('upi'),
    upiOrCardNumber: z.string().min(3, { message: "Valid UPI ID is required" }),
  }),
  z.object({
    paymentMode: z.literal('card'),
    upiOrCardNumber: z.string().min(12, { message: "Card number must be at least 12 digits" })
      .regex(/^\d+$/, { message: "Card number must contain only digits" }),
  }),
]);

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

  // Form validation state
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const [customAlertVisible, setCustomAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState('success'); // 'success', 'error', 'info'
  
  // Loading states
  const [isSearchLoading, setIsSearchLoading] = useState(false);
  const [isSubmitLoading, setIsSubmitLoading] = useState(false);
  
  // Animation values
  const searchButtonScale = new Animated.Value(1);
  const submitButtonScale = new Animated.Value(1);
  const submitSpinValue = new Animated.Value(0);

  // Helper to format Date to YYYY-MM-DD
  function formatDate(date) {
    return date.toISOString().split('T')[0];
  }

  // Mark field as touched
  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    validateField(field);
  };

  // Validate a single field
  const validateField = (field) => {
    const formData = {
      gymId,
      phoneNumber,
      name,
      duration,
      startDate,
      paymentMode,
      amount,
      upiOrCardNumber,
      workoutType,
      personalTraining,
    };
    
    try {
      // For single field validation, create a partial schema
      const partialSchema = z.object({
        [field]: membershipSchema.shape[field]
      });
      
      // Special case for payment details
      if (field === 'upiOrCardNumber' && paymentMode !== 'cash') {
        const paymentResult = paymentDetailsSchema.safeParse({
          paymentMode,
          upiOrCardNumber
        });
        
        if (!paymentResult.success) {
          const fieldErrors = paymentResult.error.flatten().fieldErrors;
          if (fieldErrors.upiOrCardNumber) {
            setErrors(prev => ({
              ...prev,
              upiOrCardNumber: fieldErrors.upiOrCardNumber[0]
            }));
            return false;
          }
        }
      }
      
      // Validate the field
      partialSchema.parse({ [field]: formData[field] });
      
      // If validation passes, clear error for this field
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
      
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors = error.flatten().fieldErrors;
        if (fieldErrors[field]) {
          setErrors(prev => ({
            ...prev,
            [field]: fieldErrors[field][0]
          }));
          return false;
        }
      }
      return true;
    }
  };

  // Validate all form fields
  const validateForm = () => {
    const formData = {
      gymId,
      phoneNumber,
      name,
      duration,
      startDate,
      paymentMode,
      amount,
      upiOrCardNumber,
      workoutType,
      personalTraining,
    };
    
    try {
      // First validate the main schema
      membershipSchema.parse(formData);
      
      // Then validate payment details separately
      if (paymentMode !== 'cash') {
        paymentDetailsSchema.parse({
          paymentMode,
          upiOrCardNumber
        });
      }
      
      // Clear all errors if validation passes
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors = {};
        const flattenedErrors = error.flatten().fieldErrors;
        
        // Convert Zod errors to our error format
        Object.keys(flattenedErrors).forEach(key => {
          if (flattenedErrors[key] && flattenedErrors[key].length > 0) {
            newErrors[key] = flattenedErrors[key][0];
          }
        });
        
        setErrors(newErrors);
      }
      return false;
    }
  };

  // Button animation functions
  const animateSearchButton = () => {
    Animated.sequence([
      Animated.timing(searchButtonScale, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(searchButtonScale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const animateSubmitButton = () => {
    Animated.sequence([
      Animated.timing(submitButtonScale, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(submitButtonScale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  // Spin animation for submit button
  const startSpinAnimation = () => {
    submitSpinValue.setValue(0);
    Animated.loop(
      Animated.timing(submitSpinValue, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      })
    ).start();
  };

  const spin = submitSpinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  // Show custom styled alert
  const showCustomAlert = (title, message, type = 'info') => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertType(type);
    setCustomAlertVisible(true);
  };

  // Calculate minimum selectable date based on profile.end_date
  const minSelectableDate = profile && profile.end_date
    ? formatDate(new Date(profile.end_date))
    : formatDate(new Date());

  // Fetch profile from GET /get_profile endpoint
  const fetchProfile = async () => {
    // Validate gym ID
    if (!validateField('gymId')) {
      showCustomAlert('Error', errors.gymId || 'Gym ID is required', 'error');
      return;
    }
    
    try {
      setIsSearchLoading(true);
      animateSearchButton();
      
      const response = await fetch(`${apiUrl}/get_profile?gym_id=${gymId}`, {
        headers: {
          authorization: `Bearer ${user.token}`,
        },
      });
      const data = await response.json();
      
      setIsSearchLoading(false);
      
      if (!response.ok) {
        if (
          response.status === 404 &&
          data.error &&
          data.error.toLowerCase().includes('customer not found')
        ) {
          setIsNewUser(true);
          showCustomAlert('New User', 'Customer not found. Please fill out the details to create a new user.', 'info');
          setProfile(null);
          
          // For new users, set start date to today
          const today = new Date();
          setStartDate(today);
          setStartDateInput(formatDate(today));
        } else {
          showCustomAlert('Error', data.error || 'Failed to fetch profile', 'error');
        }
        return;
      }
      
      setProfile(data);
      setName(data.name);
      setPhoneNumber(data.phone_number);
      setIsNewUser(false);
      
      // For existing users, set start date to endDate + 1 day
      if (data.end_date) {
        const endDate = new Date(data.end_date);
        const nextDay = new Date(endDate);
        nextDay.setDate(nextDay.getDate() + 1); // Add one day to end_date
        setStartDate(nextDay);
        setStartDateInput(formatDate(nextDay));
      }
      
      showCustomAlert('Success', 'Profile loaded successfully', 'success');
    } catch (error) {
      showCustomAlert('Error', error.message, 'error');
    } finally {
      setIsSearchLoading(false);
    }
  };

  // Handle calendar day press from the calendar component
  const onDayPress = (day) => {
    const selectedDate = new Date(day.dateString);
    if (profile && profile.end_date) {
      const endDate = new Date(profile.end_date);
      
      // Don't allow dates before end_date
      if (selectedDate < endDate) {
        showCustomAlert('Error', 'Start date must be on or after the membership end date', 'error');
        return;
      }
    }
    
    setStartDate(selectedDate);
    setStartDateInput(formatDate(selectedDate));
    setShowCalendar(false);
    validateField('startDate');
  };

  // Handle when user types in the date text input and leaves the field
  const handleDateInputBlur = () => {
    setTouched(prev => ({ ...prev, startDate: true }));
    
    const parsedDate = new Date(startDateInput);
    if (isNaN(parsedDate)) {
      setErrors(prev => ({
        ...prev,
        startDate: 'Invalid date format. Please use YYYY-MM-DD.'
      }));
      setStartDateInput(formatDate(startDate));
      return;
    }
    
    if (profile && profile.end_date) {
      const endDate = new Date(profile.end_date);
      
      // Don't allow dates before end_date
      if (parsedDate < endDate) {
        setErrors(prev => ({
          ...prev,
          startDate: 'Start date must be on or after the membership end date'
        }));
        setStartDateInput(formatDate(startDate));
        return;
      }
    }
    
    setStartDate(parsedDate);
    setStartDateInput(formatDate(parsedDate));
    validateField('startDate');
  };

  // Create membership using POST /membership endpoint
  const createMembership = async () => {
    // Mark all fields as touched for validation display
    const allFields = {
      gymId: true,
      phoneNumber: true,
      name: true,
      duration: true,
      startDate: true,
      amount: true,
      workoutType: true,
      ...(paymentMode !== 'cash' ? { upiOrCardNumber: true } : {})
    };
    
    setTouched(prev => ({ ...prev, ...allFields }));
    
    // Validate all fields
    if (!validateForm()) {
      const errorMessages = Object.values(errors);
      showCustomAlert('Validation Error', errorMessages[0] || 'Please check the form for errors', 'error');
      return;
    }
    
    try {
      setIsSubmitLoading(true);
      animateSubmitButton();
      startSpinAnimation();
      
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
      
      setIsSubmitLoading(false);
      
      if (!response.ok) {
        showCustomAlert('Error', data.error || 'Failed to create membership', 'error');
        return;
      }
      showCustomAlert('Success', 'Membership created successfully!', 'success');
      // Clear the form and errors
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
      setErrors({});
      setTouched({});
    } catch (error) {
      showCustomAlert('Error', error.message, 'error');
    } finally {
      setIsSubmitLoading(false);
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
            <View style={styles.flexInput}>
              <TextInput
                style={[
                  styles.input, 
                  touched.gymId && errors.gymId ? styles.inputError : null,
                  { marginBottom: touched.gymId && errors.gymId ? 4 : 16 }
                ]}
                placeholder="Enter Gym ID"
                placeholderTextColor="#888"
                value={gymId}
                onChangeText={(text) => {
                  setGymId(text);
                  if (touched.gymId) validateField('gymId');
                }}
                onBlur={() => handleBlur('gymId')}
                editable={!isSearchLoading}
              />
              {touched.gymId && errors.gymId && (
                <Text style={styles.errorText}>{errors.gymId}</Text>
              )}
            </View>
            <Animated.View 
              style={{ 
                transform: [{ scale: searchButtonScale }],
              }}
            >
              <TouchableOpacity 
                style={styles.searchButton} 
                onPress={fetchProfile}
                disabled={isSearchLoading}
              >
                {isSearchLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Icon name="search" size={20} color="#fff" />
                )}
              </TouchableOpacity>
            </Animated.View>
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
              style={[
                styles.input, 
                touched.phoneNumber && errors.phoneNumber ? styles.inputError : null,
                { marginBottom: touched.phoneNumber && errors.phoneNumber ? 4 : 16 }
              ]}
              placeholder="Enter phone number"
              placeholderTextColor="#888"
              value={phoneNumber}
              onChangeText={(text) => {
                setPhoneNumber(text);
                if (touched.phoneNumber) validateField('phoneNumber');
              }}
              onBlur={() => handleBlur('phoneNumber')}
              keyboardType="phone-pad"
              editable={!profile && !isSubmitLoading} // disable if profile exists or loading
            />
            {touched.phoneNumber && errors.phoneNumber && (
              <Text style={styles.errorText}>{errors.phoneNumber}</Text>
            )}
            
            <Text style={styles.label}>Name:</Text>
            <TextInput
              style={[
                styles.input, 
                touched.name && errors.name ? styles.inputError : null,
                { marginBottom: touched.name && errors.name ? 4 : 16 }
              ]}
              placeholder="Enter full name"
              placeholderTextColor="#888"
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (touched.name) validateField('name');
              }}
              onBlur={() => handleBlur('name')}
              editable={!profile && !isSubmitLoading} // disable if profile exists or loading
            />
            {touched.name && errors.name && (
              <Text style={styles.errorText}>{errors.name}</Text>
            )}
            
            <Text style={styles.label}>Duration:</Text>
            <TextInput
              style={[
                styles.input, 
                touched.duration && errors.duration ? styles.inputError : null,
                { marginBottom: touched.duration && errors.duration ? 4 : 16 }
              ]}
              placeholder="Enter duration in months"
              placeholderTextColor="#888"
              value={duration}
              onChangeText={(text) => {
                setDuration(text);
                if (touched.duration) validateField('duration');
              }}
              onBlur={() => handleBlur('duration')}
              keyboardType="numeric"
              editable={!isSubmitLoading}
            />
            {touched.duration && errors.duration && (
              <Text style={styles.errorText}>{errors.duration}</Text>
            )}
            
            <Text style={styles.label}>Start Date:</Text>
            <View style={styles.row}>
              <View style={styles.flexInput}>
                <TextInput
                  style={[
                    styles.input, 
                    touched.startDate && errors.startDate ? styles.inputError : null,
                    { marginBottom: touched.startDate && errors.startDate ? 4 : 16 }
                  ]}
                  value={startDateInput}
                  onChangeText={setStartDateInput}
                  onBlur={handleDateInputBlur}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#888"
                  editable={!isSubmitLoading}
                />
                {touched.startDate && errors.startDate && (
                  <Text style={styles.errorText}>{errors.startDate}</Text>
                )}
              </View>
              <TouchableOpacity 
                style={styles.calendarButton} 
                onPress={() => setShowCalendar(true)}
                disabled={isSubmitLoading}
              >
                <Icon name="calendar" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.label}>Payment Mode:</Text>
            <View style={styles.tabContainer}>
              <TouchableOpacity 
                style={[styles.tab, paymentMode === 'cash' && styles.tabActive]}
                onPress={() => {
                  setPaymentMode('cash');
                  // Clear payment detail errors when switching to cash
                  setErrors(prev => {
                    const newErrors = { ...prev };
                    delete newErrors.upiOrCardNumber;
                    return newErrors;
                  });
                }}
                disabled={isSubmitLoading}
              >
                <Icon name="money" size={16} color={paymentMode === 'cash' ? '#fff' : '#333'} />
                <Text style={[styles.tabText, paymentMode === 'cash' && styles.tabTextActive]}>Cash</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.tab, paymentMode === 'upi' && styles.tabActive]}
                onPress={() => {
                  setPaymentMode('upi');
                  if (touched.upiOrCardNumber) validateField('upiOrCardNumber');
                }}
                disabled={isSubmitLoading}
              >
                <Icon name="qrcode" size={16} color={paymentMode === 'upi' ? '#fff' : '#333'} />
                <Text style={[styles.tabText, paymentMode === 'upi' && styles.tabTextActive]}>UPI</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.tab, paymentMode === 'card' && styles.tabActive]}
                onPress={() => {
                  setPaymentMode('card');
                  if (touched.upiOrCardNumber) validateField('upiOrCardNumber');
                }}
                disabled={isSubmitLoading}
              >
                <Icon name="credit-card" size={16} color={paymentMode === 'card' ? '#fff' : '#333'} />
                <Text style={[styles.tabText, paymentMode === 'card' && styles.tabTextActive]}>Card</Text>
              </TouchableOpacity>
            </View>
            
            {paymentMode !== 'cash' && (
              <>
                <Text style={styles.label}>{paymentMode === 'upi' ? 'UPI ID:' : 'Card Number:'}</Text>
                <TextInput
                  style={[
                    styles.input, 
                    touched.upiOrCardNumber && errors.upiOrCardNumber ? styles.inputError : null,
                    { marginBottom: touched.upiOrCardNumber && errors.upiOrCardNumber ? 4 : 16 }
                  ]}
                  placeholder={paymentMode === 'upi' ? "Enter UPI ID" : "Enter card number"}
                  placeholderTextColor="#888"
                  value={upiOrCardNumber}
                  onChangeText={(text) => {
                    setUpiOrCardNumber(text);
                    if (touched.upiOrCardNumber) validateField('upiOrCardNumber');
                  }}
                  onBlur={() => handleBlur('upiOrCardNumber')}
                  keyboardType={paymentMode === 'card' ? "numeric" : "default"}
                  editable={!isSubmitLoading}
                />
                {touched.upiOrCardNumber && errors.upiOrCardNumber && (
                  <Text style={styles.errorText}>{errors.upiOrCardNumber}</Text>
                )}
              </>
            )}
            
            <Text style={styles.label}>Amount (INR):</Text>
            <TextInput
              style={[
                styles.input, 
                touched.amount && errors.amount ? styles.inputError : null,
                { marginBottom: touched.amount && errors.amount ? 4 : 16 }
              ]}
              placeholder="Enter amount"
              placeholderTextColor="#888"
              value={amount}
              onChangeText={(text) => {
                setAmount(text);
                if (touched.amount) validateField('amount');
              }}
              onBlur={() => handleBlur('amount')}
              keyboardType="numeric"
              editable={!isSubmitLoading}
            />
            {touched.amount && errors.amount && (
              <Text style={styles.errorText}>{errors.amount}</Text>
            )}
            
            <Text style={styles.label}>Workout Type:</Text>
            <TextInput
              style={[
                styles.input, 
                touched.workoutType && errors.workoutType ? styles.inputError : null,
                { marginBottom: touched.workoutType && errors.workoutType ? 4 : 16 }
              ]}
              placeholder="Enter workout type (e.g., Cardio, Weight Training)"
              placeholderTextColor="#888"
              value={workoutType}
              onChangeText={(text) => {
                setWorkoutType(text);
                if (touched.workoutType) validateField('workoutType');
              }}
              onBlur={() => handleBlur('workoutType')}
              editable={!isSubmitLoading}
            />
            {touched.workoutType && errors.workoutType && (
              <Text style={styles.errorText}>{errors.workoutType}</Text>
            )}
            
            <View style={styles.switchContainer}>
              <Text style={styles.switchLabel}>Personal Training:</Text>
              <Switch
                value={personalTraining}
                onValueChange={setPersonalTraining}
                trackColor={{ false: '#d0d0d0', true: '#2ecc71' }}
                thumbColor={personalTraining ? '#fff' : '#f4f3f4'}
                ios_backgroundColor="#d0d0d0"
                disabled={isSubmitLoading}
              />
            </View>
            
            <Animated.View 
              style={{ 
                transform: [{ scale: submitButtonScale }],
              }}
            >
              <TouchableOpacity 
                style={styles.submitButton} 
                onPress={createMembership}
                disabled={isSubmitLoading}
              >
                {isSubmitLoading ? (
                  <View style={styles.submitLoading}>
                    <Animated.View style={{ transform: [{ rotate: spin }] }}>
                      <Icon name="circle-o-notch" size={20} color="#fff" />
                    </Animated.View>
                    <Text style={styles.submitButtonText}>Creating...</Text>
                  </View>
                ) : (
                  <Text style={styles.submitButtonText}>Create Membership</Text>
                )}
              </TouchableOpacity>
            </Animated.View>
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
  submitLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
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