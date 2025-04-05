import React, { useState, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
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

// Color palette for dark theme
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

// Define Zod validation schema (unchanged)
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
  startDate: z.date(),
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
  idCardNumber: z.string().optional(), // Optional ID card number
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
  const [gymIdExists, setGymIdExists] = useState(false);
  const [isCheckingGymId, setIsCheckingGymId] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [name, setName] = useState('');
  const [duration, setDuration] = useState('');
  const [startDate, setStartDate] = useState(new Date());
  const [startDateInput, setStartDateInput] = useState(formatDate(new Date()));
  const [showCalendar, setShowCalendar] = useState(false);
  const [paymentMode, setPaymentMode] = useState('cash');
  const [amount, setAmount] = useState('');
  const [upiOrCardNumber, setUpiOrCardNumber] = useState('');
  const [workoutType, setWorkoutType] = useState('');
  const [personalTraining, setPersonalTraining] = useState(false);
  const [idCardNumber, setIdCardNumber] = useState('');

  // Form validation state
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const [customAlertVisible, setCustomAlertVisible] = useState(false);
  const [alertTitle, setAlertTitle] = useState('');
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState('success');
  
  // Loading states
  const [isSubmitLoading, setIsSubmitLoading] = useState(false);
  
  // Animation values
  const submitButtonScale = new Animated.Value(1);
  const checkIdButtonScale = new Animated.Value(1);
  const submitSpinValue = new Animated.Value(0);

  // Helper to format Date to YYYY-MM-DD
  function formatDate(date) {
    return date.toISOString().split('T')[0];
  }

  // Animate check ID button
  const animateCheckIdButton = () => {
    Animated.sequence([
      Animated.timing(checkIdButtonScale, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(checkIdButtonScale, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  // Check if gym ID exists - now using dedicated endpoint
  const checkGymIdExists = async () => {
    if (!gymId || gymId.length < 1) {
      showCustomAlert('Input Required', 'Please enter a Gym ID to check', 'info');
      return;
    }
    
    try {
      setIsCheckingGymId(true);
      animateCheckIdButton();
      
      // Using the new dedicated endpoint for checking gym ID
      const response = await fetch(`${apiUrl}/check_gym_id?gym_id=${gymId}`, {
        headers: {
          authorization: `Bearer ${user.token}`,
        },
      });
      
      const data = await response.json();
      setIsCheckingGymId(false);
      
      if (response.status === 200) {
        if (data.exists) {
          // ID exists
          setGymIdExists(true);
          showCustomAlert('ID Already Exists', 'This Gym ID already exists. This screen is only for adding new users.', 'error');
        } else {
          // ID is available
          setGymIdExists(false);
          showCustomAlert('ID Available', 'This Gym ID is available for use.', 'success');
        }
      } else {
        showCustomAlert('Error', data.error || 'Failed to check gym ID', 'error');
      }
    } catch (error) {
      setIsCheckingGymId(false);
      console.error('Error checking gym ID:', error);
      showCustomAlert('Error', 'Failed to check Gym ID availability. Please try again.', 'error');
    }
  };

  // Handle gym ID change
  const handleGymIdChange = (text) => {
    setGymId(text);
    if (touched.gymId) validateField('gymId');
    // Reset existence flag when user changes the ID
    if (gymIdExists) setGymIdExists(false);
  };

  // Mark field as touched
  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    validateField(field);
  };

  // Validate a single field (unchanged)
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
      idCardNumber,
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

  // Validate all form fields (unchanged)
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
      idCardNumber,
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

  // Button animation functions (unchanged)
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

  // Spin animation for submit button (unchanged)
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

  // Show custom styled alert (unchanged)
  const showCustomAlert = (title, message, type = 'info') => {
    setAlertTitle(title);
    setAlertMessage(message);
    setAlertType(type);
    setCustomAlertVisible(true);
  };

  // Handle calendar day press (unchanged)
  const onDayPress = (day) => {
    const selectedDate = new Date(day.dateString);
    setStartDate(selectedDate);
    setStartDateInput(formatDate(selectedDate));
    setShowCalendar(false);
    validateField('startDate');
  };

  // Handle date input blur (unchanged)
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
    
    setStartDate(parsedDate);
    setStartDateInput(formatDate(parsedDate));
    validateField('startDate');
  };

  // Create membership - also check ID if not already checked
  const createMembership = async () => {
    // Check if gym ID already exists if not already checked
    if (!gymId || gymId.length < 1) {
      showCustomAlert('Error', 'Please enter a Gym ID', 'error');
      return;
    }
    
    // If we haven't checked the ID yet, check it first
    if (!isCheckingGymId && !gymIdExists) {
      try {
        setIsCheckingGymId(true);
        
        const response = await fetch(`${apiUrl}/check_gym_id?gym_id=${gymId}`, {
          headers: {
            authorization: `Bearer ${user.token}`,
          },
        });
        
        const data = await response.json();
        setIsCheckingGymId(false);
        
        if (response.status === 200 && data.exists) {
          // ID exists
          setGymIdExists(true);
          showCustomAlert('Error', 'This Gym ID already exists. Please use a different ID.', 'error');
          return;
        }
      } catch (error) {
        setIsCheckingGymId(false);
        console.error('Error checking gym ID:', error);
      }
    }
    
    // Don't proceed if ID exists
    if (gymIdExists) {
      showCustomAlert('Error', 'This Gym ID already exists. This screen is only for adding new users.', 'error');
      return;
    }
    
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
        start_date: formatDate(startDate),
        payment_mode: paymentMode,
        amount: amount,
        workout_type: workoutType,
        personal_training: personalTraining,
      };
      
      // Add UPI ID or card number if payment mode is not cash
      if (paymentMode !== 'cash') {
        payload.payment_details = upiOrCardNumber;
      }
      
      // Add ID card number if provided
      if (idCardNumber) {
        payload.id_card_number = idCardNumber;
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
      showCustomAlert('Success', 'New member added successfully!', 'success');
      
      // Clear the form and errors
      resetForm();
    } catch (error) {
      showCustomAlert('Error', error.message, 'error');
      setIsSubmitLoading(false);
    }
  };
  
  // Reset form after successful submission (unchanged)
  const resetForm = () => {
    setGymId('');
    setGymIdExists(false);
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
    setIdCardNumber('');
    setErrors({});
    setTouched({});
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Custom Alert Modal (unchanged) */}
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
      
        <View style={styles.cardContainer}>
          <Text style={styles.screenTitle}>Add New Member</Text>
          
          {/* Gym ID input with Check button */}
          <Text style={styles.label}>Gym ID:</Text>
          <View style={styles.row}>
            <View style={styles.flexInput}>
              <TextInput
                style={[
                  styles.input, 
                  touched.gymId && errors.gymId ? styles.inputError : null,
                  gymIdExists ? styles.inputWarning : null,
                  { marginBottom: 0 }
                ]}
                placeholder="Enter Gym ID"
                placeholderTextColor={COLORS.textTertiary}
                value={gymId}
                onChangeText={handleGymIdChange}
                onBlur={() => handleBlur('gymId')}
                editable={!isSubmitLoading && !isCheckingGymId}
              />
            </View>
            <Animated.View 
              style={{ 
                transform: [{ scale: checkIdButtonScale }],
                marginLeft: 12,
              }}
            >
              <TouchableOpacity 
                style={styles.checkButton} 
                onPress={checkGymIdExists}
                disabled={isCheckingGymId || isSubmitLoading}
              >
                {isCheckingGymId ? (
                  <ActivityIndicator size="small" color={COLORS.buttonText} />
                ) : (
                  <Text style={styles.checkButtonText}>Check ID</Text>
                )}
              </TouchableOpacity>
            </Animated.View>
          </View>
          {touched.gymId && errors.gymId && (
            <Text style={styles.errorText}>{errors.gymId}</Text>
          )}
          {gymIdExists && (
            <Text style={styles.warningText}>This Gym ID already exists. Please use a different ID.</Text>
          )}
          
          {/* Rest of form is unchanged */}
          <Text style={styles.label}>Phone Number:</Text>
          <TextInput
            style={[
              styles.input, 
              touched.phoneNumber && errors.phoneNumber ? styles.inputError : null,
            ]}
            placeholder="Enter phone number"
            placeholderTextColor={COLORS.textTertiary}
            value={phoneNumber}
            onChangeText={(text) => {
              setPhoneNumber(text);
              if (touched.phoneNumber) validateField('phoneNumber');
            }}
            onBlur={() => handleBlur('phoneNumber')}
            keyboardType="phone-pad"
            editable={!isSubmitLoading}
          />
          {touched.phoneNumber && errors.phoneNumber && (
            <Text style={styles.errorText}>{errors.phoneNumber}</Text>
          )}
          
          <Text style={styles.label}>Name:</Text>
          <TextInput
            style={[
              styles.input, 
              touched.name && errors.name ? styles.inputError : null,
            ]}
            placeholder="Enter full name"
            placeholderTextColor={COLORS.textTertiary}
            value={name}
            onChangeText={(text) => {
              setName(text);
              if (touched.name) validateField('name');
            }}
            onBlur={() => handleBlur('name')}
            editable={!isSubmitLoading}
          />
          {touched.name && errors.name && (
            <Text style={styles.errorText}>{errors.name}</Text>
          )}
          
          <Text style={styles.label}>ID Card Number (Optional):</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter ID card number (optional)"
            placeholderTextColor={COLORS.textTertiary}
            value={idCardNumber}
            onChangeText={setIdCardNumber}
            editable={!isSubmitLoading}
          />
          
          <Text style={styles.label}>Duration (months):</Text>
          <TextInput
            style={[
              styles.input, 
              touched.duration && errors.duration ? styles.inputError : null,
            ]}
            placeholder="Enter duration in months"
            placeholderTextColor={COLORS.textTertiary}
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
                ]}
                value={startDateInput}
                onChangeText={setStartDateInput}
                onBlur={handleDateInputBlur}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={COLORS.textTertiary}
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
              <Icon name="calendar" size={20} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>
          
          <Text style={styles.label}>Payment Mode:</Text>
          <View style={styles.tabContainer}>
            <TouchableOpacity 
              style={[styles.tab, paymentMode === 'cash' && styles.tabActive]}
              onPress={() => {
                setPaymentMode('cash');
                setErrors(prev => {
                  const newErrors = { ...prev };
                  delete newErrors.upiOrCardNumber;
                  return newErrors;
                });
              }}
              disabled={isSubmitLoading}
            >
              <Icon name="money" size={16} color={paymentMode === 'cash' ? COLORS.buttonText : COLORS.textPrimary} />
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
              <Icon name="qrcode" size={16} color={paymentMode === 'upi' ? COLORS.buttonText : COLORS.textPrimary} />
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
              <Icon name="credit-card" size={16} color={paymentMode === 'card' ? COLORS.buttonText : COLORS.textPrimary} />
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
                ]}
                placeholder={paymentMode === 'upi' ? "Enter UPI ID" : "Enter card number"}
                placeholderTextColor={COLORS.textTertiary}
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
            ]}
            placeholder="Enter amount"
            placeholderTextColor={COLORS.textTertiary}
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
            ]}
            placeholder="Enter workout type (e.g., Cardio, Weight Training)"
            placeholderTextColor={COLORS.textTertiary}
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
              trackColor={{ false: COLORS.border, true: COLORS.accent }}
              thumbColor={personalTraining ? '#fff' : '#f4f3f4'}
              ios_backgroundColor={COLORS.border}
              disabled={isSubmitLoading}
            />
          </View>
          
          <Animated.View 
            style={{ 
              transform: [{ scale: submitButtonScale }],
            }}
          >
            <TouchableOpacity 
              style={[
                styles.submitButton,
                gymIdExists ? styles.disabledButton : null
              ]} 
              onPress={createMembership}
              disabled={isSubmitLoading || gymIdExists}
            >
              {isSubmitLoading ? (
                <View style={styles.submitLoading}>
                  <Animated.View style={{ transform: [{ rotate: spin }] }}>
                    <Icon name="circle-o-notch" size={20} color={COLORS.buttonText} />
                  </Animated.View>
                  <Text style={styles.submitButtonText}>Adding Member...</Text>
                </View>
              ) : (
                <Text style={styles.submitButtonText}>Add New Member</Text>
              )}
            </TouchableOpacity>
          </Animated.View>
        </View>
      </ScrollView>
      
      {/* Calendar Modal (unchanged) */}
      <Modal visible={showCalendar} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.calendarModalContent}>
            <Text style={styles.modalHeader}>Select Start Date</Text>
            <Calendar
              onDayPress={onDayPress}
              markedDates={{
                [startDateInput]: { selected: true, marked: true, selectedColor: COLORS.accent },
              }}
              theme={{
                calendarBackground: COLORS.cardBg,
                textSectionTitleColor: COLORS.textPrimary,
                todayTextColor: COLORS.accent,
                dayTextColor: COLORS.textPrimary,
                selectedDayBackgroundColor: COLORS.accent,
                selectedDayTextColor: COLORS.buttonText,
                arrowColor: COLORS.accent,
                monthTextColor: COLORS.textPrimary,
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
    backgroundColor: COLORS.background
  },
  scrollContainer: { 
    padding: 16,
    paddingBottom: 30
  },
  cardContainer: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  screenTitle: { 
    fontSize: 24, 
    fontWeight: 'bold', 
    color: COLORS.textPrimary,
    marginBottom: 20,
    textAlign: 'center',
  },
  label: { 
    marginBottom: 8, 
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: Platform.OS === 'ios' ? 12 : 10,
    marginBottom: 16,
    fontSize: 16,
    backgroundColor: COLORS.inputBg,
    color: COLORS.textPrimary,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  inputIcon: {
    position: 'absolute',
    right: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  flexInput: {
    flex: 1,
  },
  calendarButton: {
    backgroundColor: COLORS.border,
    padding: 12,
    marginLeft: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    width: 46,
    height: 46,
  },
  // Check ID button style
  checkButton: {
    backgroundColor: COLORS.accent,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    height: 46,
  },
  checkButtonText: {
    color: COLORS.buttonText,
    fontWeight: 'bold',
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  calendarModalContent: {
    backgroundColor: COLORS.cardBg,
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
    color: COLORS.textPrimary,
  },
  modalCloseButton: {
    backgroundColor: COLORS.accent,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  modalCloseButtonText: {
    color: COLORS.buttonText,
    fontWeight: '600',
    fontSize: 16,
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    backgroundColor: COLORS.inputBg,
    gap: 8,
  },
  tabActive: {
    backgroundColor: COLORS.accent,
  },
  tabText: {
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  tabTextActive: {
    color: COLORS.buttonText,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    marginBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  switchLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.textSecondary,
  },
  submitButton: {
    backgroundColor: COLORS.accent,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  disabledButton: {
    backgroundColor: COLORS.border,
    opacity: 0.7,
  },
  submitButtonText: {
    color: COLORS.buttonText,
    fontWeight: 'bold',
    fontSize: 16,
  },
  submitLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  alertContainer: {
    width: '80%',
    backgroundColor: COLORS.cardBg,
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
    backgroundColor: COLORS.activeBadge,
  },
  errorHeader: {
    backgroundColor: COLORS.expiringBadge,
  },
  infoHeader: {
    backgroundColor: '#3498db',
  },
  alertHeaderText: {
    color: COLORS.buttonText,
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
    color: COLORS.textPrimary,
  },
  alertButton: {
    paddingVertical: 12,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  successButton: {
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
  },
  errorButton: {
    backgroundColor: 'rgba(239, 83, 80, 0.1)',
  },
  infoButton: {
    backgroundColor: 'rgba(52, 152, 219, 0.1)',
  },
  alertButtonText: {
    fontWeight: 'bold',
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  errorText: {
    color: COLORS.expiringBadge,
    fontSize: 12,
    marginBottom: 12,
    marginTop: -12,
  },
  warningText: {
    color: COLORS.dueBadge,
    fontSize: 13,
    marginBottom: 16,
    marginTop: -10,
  },
  inputError: {
    borderColor: COLORS.expiringBadge,
  },
  inputWarning: {
    borderColor: COLORS.dueBadge,
  },
});

export default MembershipScreen;