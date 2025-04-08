import React, { useState, useEffect } from 'react';
import { View, Text, Modal, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet, Alert, ScrollView } from 'react-native';
import { Ionicons, MaterialIcons, MaterialCommunityIcons, FontAwesome } from '@expo/vector-icons';
import axios from 'axios';
const apiUrl = process.env.EXPO_PUBLIC_API_URL;

// Colors from the profile screen
const COLORS = {
  background: "#121212",
  cardBg: "#1E1E1E",
  inputBg: "#2C2C2C",
  border: "#333333",
  textPrimary: "#FFFFFF",
  textSecondary: "#AAAAAA",
  textTertiary: "#777777",
  dueBadge: "#FBC02D",
  dueBadgeDark: "#E9A43C",
  expiringBadge: "#EF5350",
  activeBadge: "#4CAF50",
  accent: "#1e90ff",
  buttonText: "#121212",
};

// Helper function to format date as DD/MM/YYYY
const formatDisplayDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-GB'); // DD/MM/YYYY format
};

// Helper function to convert DD/MM/YYYY to YYYY-MM-DD
const formatInputDate = (dateString) => {
  if (!dateString) return '';
  const parts = dateString.split('/');
  if (parts.length === 3) {
    // Convert from DD/MM/YYYY to YYYY-MM-DD
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  return dateString;
};

const RenewMembershipModal = ({ visible, onClose, latestMembership, gymId, token, onSuccess, customerEndDate }) => {
  // Initialize form with latest membership data
  const [form, setForm] = useState({
    duration: latestMembership?.duration?.toString() || "1",
    amount: latestMembership?.amount?.toString() || "",
    workout_type: latestMembership?.workout_type || "both",
    payment_mode: latestMembership?.payment_mode || "cash",
    personal_training: latestMembership?.personal_training || false,
    payment_details: "",
    start_date: "" // Will be initialized in useEffect
  });
  
  const [loading, setLoading] = useState(false);
  const [showCustomWorkoutType, setShowCustomWorkoutType] = useState(
    latestMembership?.workout_type !== "cardio" && 
    latestMembership?.workout_type !== "strength" && 
    latestMembership?.workout_type !== "both"
  );
  const [customWorkoutType, setCustomWorkoutType] = useState(
    showCustomWorkoutType ? latestMembership?.workout_type || "" : ""
  );
  const [errorMessage, setErrorMessage] = useState('');
  const [startDateError, setStartDateError] = useState(false);

  // Initialize start date when modal opens
  useEffect(() => {
    if (visible) {
      // Reset error states
      setErrorMessage('');
      setStartDateError(false);
      
      // Default start date is either the customer's end date (if in future) or today
      let defaultStartDate;
      const today = new Date();
      
      if (customerEndDate) {
        const endDate = new Date(customerEndDate);
        if (endDate > today) {
          defaultStartDate = formatDisplayDate(endDate);
        } else {
          defaultStartDate = formatDisplayDate(today);
        }
      } else {
        defaultStartDate = formatDisplayDate(today);
      }
      
      setForm(prevForm => ({ 
        ...prevForm,
        start_date: defaultStartDate
      }));
    }
  }, [visible, customerEndDate]);

  const paymentModeOptions = ['cash', 'upi', 'card', 'other'];
  const workoutTypeOptions = ['cardio', 'strength', 'both', 'custom'];

  // Handle form changes
  const handleChange = (field, value) => {
    // Clear errors when user makes changes
    if (field === 'start_date') {
      setStartDateError(false);
    }
    setErrorMessage('');
    
    if (field === 'workout_type' && value === 'custom') {
      setShowCustomWorkoutType(true);
    } else if (field === 'workout_type') {
      setShowCustomWorkoutType(false);
    }
    setForm({ ...form, [field]: value });
  };

  // Toggle personal training boolean
  const togglePersonalTraining = () => {
    setForm({ ...form, personal_training: !form.personal_training });
  };

  // Validate date format (DD/MM/YYYY)
  const isValidDateFormat = (dateString) => {
    // Check if format is DD/MM/YYYY
    const regex = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;
    if (!regex.test(dateString)) return false;
    
    // Check if it's a valid date
    const parts = dateString.split('/');
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const year = parseInt(parts[2], 10);
    
    const date = new Date(year, month, day);
    return date.getDate() === day && 
           date.getMonth() === month && 
           date.getFullYear() === year;
  };

  // Submit renewal request
  const handleRenew = async () => {
    // Reset error state
    setErrorMessage('');
    setStartDateError(false);
    
    // Form validation
    if (!form.duration || !form.amount || !form.payment_mode || !form.start_date) {
      setErrorMessage('Duration, amount, payment mode, and start date are required');
      return;
    }

    if (!isValidDateFormat(form.start_date)) {
      setStartDateError(true);
      setErrorMessage('Please enter a valid date in DD/MM/YYYY format');
      return;
    }

    // Validate payment details if not cash
    if (form.payment_mode !== 'cash' && !form.payment_details) {
      setErrorMessage('Payment details are required for UPI/Card/Other payment modes');
      return;
    }

    // Determine workout type value to send
    let finalWorkoutType = form.workout_type;
    if (form.workout_type === 'custom' && customWorkoutType.trim()) {
      finalWorkoutType = customWorkoutType.trim().toLowerCase();
    } else if (form.workout_type === 'custom' && !customWorkoutType.trim()) {
      setErrorMessage('Please enter a custom workout type or select a predefined one');
      return;
    }

    setLoading(true);
    
    try {
      // Convert DD/MM/YYYY to YYYY-MM-DD for API
      const apiStartDate = formatInputDate(form.start_date);
      
      const response = await axios.post(`${apiUrl}/renew_membership`, {
        gym_id: gymId,
        duration: parseInt(form.duration),
        amount: parseFloat(form.amount),
        workout_type: finalWorkoutType,
        payment_mode: form.payment_mode,
        personal_training: form.personal_training,
        payment_details: form.payment_details || "",
        start_date: apiStartDate // Send in YYYY-MM-DD format
      }, {
        headers: {
          authorization: `Bearer ${token}`,
        },
      });

      if (response.data.success) {
        Alert.alert('Success', 'Membership renewed successfully');
        onClose();
        if (onSuccess) {
          onSuccess(); // Refresh profile data
        }
      }
    } catch (error) {
      console.error('Error renewing membership:', error);
      let errorMsg = 'Failed to renew membership';
      
      if (error.response && error.response.data) {
        if (error.response.data.error) {
          errorMsg = error.response.data.error;
          
          // Handle specific validation errors
          if (errorMsg.includes('Start date must be on or after')) {
            setStartDateError(true);
          }
        }
      }
      
      setErrorMessage(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Get icon for payment mode
  const getPaymentModeIcon = (mode) => {
    switch (mode) {
      case 'cash': return <FontAwesome name="money" size={16} color={form.payment_mode === mode ? COLORS.buttonText : COLORS.textPrimary} />;
      case 'upi': return <FontAwesome name="qrcode" size={16} color={form.payment_mode === mode ? COLORS.buttonText : COLORS.textPrimary} />;
      case 'card': return <FontAwesome name="credit-card" size={16} color={form.payment_mode === mode ? COLORS.buttonText : COLORS.textPrimary} />;
      case 'other': return <MaterialIcons name="payments" size={16} color={form.payment_mode === mode ? COLORS.buttonText : COLORS.textPrimary} />;
      default: return null;
    }
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Renew Membership</Text>
            <TouchableOpacity onPress={onClose} disabled={loading}>
              <Ionicons name="close" size={24} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          
          {/* Error message display */}
          {errorMessage ? (
            <View style={styles.errorContainer}>
              <MaterialIcons name="error-outline" size={20} color={COLORS.expiringBadge} />
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}
          
          <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
            {/* Start Date (New field) */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Start Date (DD/MM/YYYY)</Text>
              <TextInput
                style={[
                  styles.input,
                  startDateError && { borderColor: COLORS.expiringBadge, borderWidth: 1 }
                ]}
                value={form.start_date}
                onChangeText={(text) => handleChange('start_date', text)}
                placeholder="DD/MM/YYYY"
                placeholderTextColor={COLORS.textTertiary}
                editable={!loading}
              />
              <Text style={styles.helperText}>
                Default is the end of current membership or today
              </Text>
            </View>
            
            {/* Duration */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Duration (months)</Text>
              <TextInput
                style={styles.input}
                value={form.duration}
                onChangeText={(text) => handleChange('duration', text)}
                keyboardType="numeric"
                placeholderTextColor={COLORS.textTertiary}
                editable={!loading}
              />
            </View>
            
            {/* Amount */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Amount (₹)</Text>
              <TextInput
                style={styles.input}
                value={form.amount}
                onChangeText={(text) => handleChange('amount', text)}
                keyboardType="numeric"
                placeholderTextColor={COLORS.textTertiary}
                editable={!loading}
              />
            </View>
            
            {/* Payment Mode - Updated to match MembershipScreen style */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Payment Mode</Text>
              <View style={styles.tabContainer}>
                {paymentModeOptions.map((option) => (
                  <TouchableOpacity
                    key={option}
                    style={[styles.tab, form.payment_mode === option && styles.tabActive]}
                    onPress={() => handleChange('payment_mode', option)}
                    disabled={loading}
                  >
                    {getPaymentModeIcon(option)}
                    <Text style={[styles.tabText, form.payment_mode === option && styles.tabTextActive]}>
                      {option.charAt(0).toUpperCase() + option.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Payment Details - Show conditionally like in MembershipScreen */}
            {form.payment_mode !== 'cash' && (
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>
                  {form.payment_mode === 'upi' ? 'UPI ID:' : 
                   form.payment_mode === 'card' ? 'Card Number:' : 
                   'Payment Details:'}
                  <Text style={styles.requiredField}> *</Text>
                </Text>
                <TextInput
                  style={styles.input}
                  value={form.payment_details}
                  onChangeText={(text) => handleChange('payment_details', text)}
                  placeholder={
                    form.payment_mode === 'upi' ? "Enter UPI ID" : 
                    form.payment_mode === 'card' ? "Enter card number" :
                    "Enter payment details"
                  }
                  keyboardType={form.payment_mode === 'card' ? "numeric" : "default"}
                  placeholderTextColor={COLORS.textTertiary}
                  editable={!loading}
                />
              </View>
            )}
            
            {/* Workout Type */}
            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Workout Type</Text>
              <View style={styles.optionsContainer}>
                {workoutTypeOptions.map((option) => (
                  <TouchableOpacity
                    key={option}
                    style={[
                      styles.optionButton,
                      form.workout_type === option && styles.selectedOption
                    ]}
                    onPress={() => handleChange('workout_type', option)}
                    disabled={loading}
                  >
                    <Text style={[
                      styles.optionText,
                      form.workout_type === option && styles.selectedOptionText
                    ]}>
                      {option.charAt(0).toUpperCase() + option.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              
              {/* Custom Workout Type Input */}
              {showCustomWorkoutType && (
                <TextInput
                  style={[styles.input, { marginTop: 8 }]}
                  value={customWorkoutType}
                  onChangeText={setCustomWorkoutType}
                  placeholder="Enter custom workout type"
                  placeholderTextColor={COLORS.textTertiary}
                  editable={!loading}
                />
              )}
            </View>
            
            {/* Personal Training */}
            <View style={styles.switchContainer}>
              <Text style={styles.switchLabel}>Personal Training</Text>
              <TouchableOpacity
                style={[
                  styles.toggleButton,
                  { backgroundColor: form.personal_training ? 'rgba(76, 175, 80, 0.2)' : 'rgba(239, 83, 80, 0.2)' }
                ]}
                onPress={togglePersonalTraining}
                disabled={loading}
              >
                <View style={[
                  styles.toggleIndicator,
                  { backgroundColor: form.personal_training ? COLORS.activeBadge : COLORS.expiringBadge }
                ]} />
                <Text style={[
                  styles.toggleText,
                  { color: form.personal_training ? COLORS.activeBadge : COLORS.expiringBadge }
                ]}>
                  {form.personal_training ? 'Included' : 'Not Included'}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
          
          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={onClose}
              disabled={loading}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.modalButton, styles.renewButton]}
              onPress={handleRenew}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color={COLORS.dueBadge} />
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <MaterialCommunityIcons name="autorenew" size={18} color={COLORS.dueBadge} style={{ marginRight: 6 }} />
                  <Text style={styles.renewButtonText}>Renew </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 83, 80, 0.1)',
    padding: 12,
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(239, 83, 80, 0.3)'
  },
  errorText: {
    color: COLORS.expiringBadge,
    marginLeft: 8,
    flex: 1,
    fontSize: 14
  },
  requiredField: {
    color: COLORS.expiringBadge
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  modalContent: {
    backgroundColor: COLORS.background,
    width: '100%',
    maxHeight: '90%',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
  },
  modalBody: {
    padding: 16,
    maxHeight: 500,
  },
  formGroup: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  requiredField: {
    color: COLORS.expiringBadge,
  },
  input: {
    backgroundColor: COLORS.inputBg,
    borderRadius: 8,
    padding: 12,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  helperText: {
    fontSize: 12,
    color: COLORS.textTertiary,
    marginTop: 4,
    fontStyle: 'italic'
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  optionButton: {
    backgroundColor: COLORS.inputBg,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    margin: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  selectedOption: {
    backgroundColor: `${COLORS.accent}20`,  // 20% opacity
    borderColor: COLORS.accent,
  },
  optionText: {
    color: COLORS.textSecondary,
  },
  selectedOptionText: {
    color: COLORS.accent,
    fontWeight: '600',
  },
  // Tab style for payment modes (matching MembershipScreen)
  tabContainer: {
    flexDirection: 'row',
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
  // Switch container for personal training
  switchContainer: {
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: 16,
  },
  switchLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.inputBg,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  toggleIndicator: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 10,
  },
  toggleText: {
    fontSize: 16,
    fontWeight: '500',
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  cancelButton: {
    backgroundColor: 'rgba(239, 83, 80, 0.1)',
    marginRight: 8,
    borderWidth: 1,
    borderColor: 'rgba(239, 83, 80, 0.3)',
  },
  cancelButtonText: {
    color: COLORS.expiringBadge,
    fontWeight: '600',
  },
  renewButton: {
    backgroundColor: 'rgba(251, 192, 45, 0.2)',
    marginLeft: 8,
    borderWidth: 1,
    borderColor: COLORS.dueBadge,
  },
  renewButtonText: {
    color: COLORS.dueBadge,
    fontWeight: '600',
  },
});

export default RenewMembershipModal;