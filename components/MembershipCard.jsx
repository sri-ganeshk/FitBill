import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, TextInput, Alert, ScrollView } from 'react-native';
import { Ionicons, MaterialIcons, FontAwesome } from '@expo/vector-icons';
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
  expiringBadge: "#EF5350",
  activeBadge: "#4CAF50",
  accent: "#1e90ff",
  buttonText: "#121212",
};

// Helper function to format dates as DD/MM/YYYY
const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-GB'); // DD/MM/YYYY format
};

// Helper function to convert DD/MM/YYYY to YYYY-MM-DD
const formatApiDate = (dateString) => {
  if (!dateString) return '';
  // If already in YYYY-MM-DD format, return as is
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return dateString;
  }
  
  // Convert DD/MM/YYYY to YYYY-MM-DD
  const parts = dateString.split('/');
  if (parts.length === 3) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  return dateString;
};

const MembershipCard = ({ membership, token, onTransactionUpdate, isLatest }) => {
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editForm, setEditForm] = useState({
    duration: membership.duration.toString(),
    start_date: new Date(membership.start_date).toISOString().split('T')[0], // YYYY-MM-DD for input
    payment_mode: membership.payment_mode,
    amount: membership.amount.toString(),
    workout_type: membership.workout_type,
    custom_workout_type: '',
    personal_training: membership.personal_training,
    payment_details: membership.payment_details || '',
  });
  
  const [loading, setLoading] = useState(false);
  const [showCustomWorkoutType, setShowCustomWorkoutType] = useState(
    membership.workout_type !== "cardio" && 
    membership.workout_type !== "strength" && 
    membership.workout_type !== "both"
  );
  const [errorMessage, setErrorMessage] = useState('');
  const [startDateError, setStartDateError] = useState(false);

  const paymentModeOptions = ['cash', 'upi', 'card', 'other'];
  const workoutTypeOptions = ['cardio', 'strength', 'both', 'custom'];

  // Reset error states when opening modal
  const handleOpenEditModal = () => {
    setErrorMessage('');
    setStartDateError(false);
    setEditModalVisible(true);
  };

  // Handle form changes
  const handleChange = (field, value) => {
    // Clear error states when user makes changes
    if (field === 'start_date') {
      setStartDateError(false);
    }
    setErrorMessage('');
    
    if (field === 'workout_type' && value === 'custom') {
      setShowCustomWorkoutType(true);
      if (showCustomWorkoutType && editForm.custom_workout_type === '') {
        // If switching to custom, initialize with current workout_type if it's not a standard option
        setEditForm({
          ...editForm,
          [field]: value,
          custom_workout_type: 
            !['cardio', 'strength', 'both', 'custom'].includes(membership.workout_type) 
              ? membership.workout_type 
              : ''
        });
      } else {
        setEditForm({ ...editForm, [field]: value });
      }
    } else if (field === 'workout_type') {
      setShowCustomWorkoutType(false);
      setEditForm({ ...editForm, [field]: value });
    } else {
      setEditForm({ ...editForm, [field]: value });
    }
  };

  // Toggle personal training boolean
  const togglePersonalTraining = () => {
    setEditForm({ ...editForm, personal_training: !editForm.personal_training });
  };

  // Convert date string to DD/MM/YYYY format for display
  const displayDate = (dateString) => {
    return formatDate(dateString);
  };

  // Get icon for payment mode
  const getPaymentModeIcon = (mode) => {
    switch (mode) {
      case 'cash': return <FontAwesome name="money" size={16} color={editForm.payment_mode === mode ? COLORS.buttonText : COLORS.textPrimary} />;
      case 'upi': return <FontAwesome name="qrcode" size={16} color={editForm.payment_mode === mode ? COLORS.buttonText : COLORS.textPrimary} />;
      case 'card': return <FontAwesome name="credit-card" size={16} color={editForm.payment_mode === mode ? COLORS.buttonText : COLORS.textPrimary} />;
      case 'other': return <MaterialIcons name="payments" size={16} color={editForm.payment_mode === mode ? COLORS.buttonText : COLORS.textPrimary} />;
      default: return null;
    }
  };

  // Handle saving changes
  const handleSave = async () => {
    // Reset error states
    setErrorMessage('');
    setStartDateError(false);
    
    if (!isLatest) {
      Alert.alert('Cannot Edit', 'Only the most recent transaction can be edited.');
      setEditModalVisible(false);
      return;
    }
    
    // Form validation
    if (!editForm.duration || !editForm.start_date || !editForm.payment_mode || !editForm.amount) {
      setErrorMessage('All fields are required');
      return;
    }

    // Validate payment details if not cash
    if (editForm.payment_mode !== 'cash' && !editForm.payment_details) {
      setErrorMessage('Payment details are required for UPI/Card/Other payment modes');
      return;
    }

    // Determine workout type value to send
    let finalWorkoutType = editForm.workout_type;
    if (editForm.workout_type === 'custom' && editForm.custom_workout_type.trim()) {
      finalWorkoutType = editForm.custom_workout_type.trim().toLowerCase();
    } else if (editForm.workout_type === 'custom' && !editForm.custom_workout_type.trim()) {
      setErrorMessage('Please enter a custom workout type or select a predefined one');
      return;
    }

    setLoading(true);
    try {
      // Ensure start_date is in YYYY-MM-DD format
      const formattedStartDate = formatApiDate(editForm.start_date);
      
      await axios.put(`${apiUrl}/edit_transaction`, {
        transaction_id: membership.id,
        duration: parseInt(editForm.duration),
        start_date: formattedStartDate,
        payment_mode: editForm.payment_mode,
        payment_details: editForm.payment_details || '',
        amount: parseFloat(editForm.amount),
        workout_type: finalWorkoutType,
        personal_training: editForm.personal_training,
      }, {
        headers: {
          authorization: `Bearer ${token}`,
        },
      });

      setEditModalVisible(false);
      // Refresh the profile data to show updated transaction
      if (onTransactionUpdate) {
        onTransactionUpdate();
      }
    } catch (error) {
      console.error('Error updating transaction:', error);
      let errorMsg = 'Failed to update transaction';
      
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

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.dateContainer}>
          <Text style={styles.dateLabel}>Transaction Date</Text>
          <Text style={styles.date}>{displayDate(membership.transaction_date)}</Text>
        </View>
        
        {isLatest && (
          <TouchableOpacity
            style={styles.editButton}
            onPress={handleOpenEditModal}
          >
            <MaterialIcons name="edit" size={20} color={COLORS.accent} />
          </TouchableOpacity>
        )}
      </View>
      
      <View style={styles.cardBody}>
        <View style={styles.row}>
          <View style={styles.column}>
            <Text style={styles.label}>Duration</Text>
            <Text style={styles.value}>{membership.duration} {membership.duration === 1 ? 'month' : 'months'}</Text>
          </View>
          <View style={styles.column}>
            <Text style={styles.label}>Start Date</Text>
            <Text style={styles.value}>{displayDate(membership.start_date)}</Text>
          </View>
        </View>
        
        <View style={styles.row}>
          <View style={styles.column}>
            <Text style={styles.label}>Amount</Text>
            <Text style={[styles.value, { fontWeight: '600' }]}>₹{membership.amount}</Text>
          </View>
          <View style={styles.column}>
            <Text style={styles.label}>Payment</Text>
            <Text style={styles.value}>{membership.payment_mode}</Text>
          </View>
        </View>
        
        <View style={styles.row}>
          <View style={styles.column}>
            <Text style={styles.label}>Workout Type</Text>
            <Text style={styles.value}>
              {membership.workout_type.charAt(0).toUpperCase() + membership.workout_type.slice(1)}
            </Text>
          </View>
          <View style={styles.column}>
            <Text style={styles.label}>Personal Training</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={[
                styles.trainingIndicator, 
                { backgroundColor: membership.personal_training ? COLORS.activeBadge : 'transparent' }
              ]} />
              <Text style={styles.value}>
                {membership.personal_training ? 'Included' : 'Not included'}
              </Text>
            </View>
          </View>
        </View>
      </View>
      
      {/* Edit Transaction Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={editModalVisible}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Transaction</Text>
              <TouchableOpacity onPress={() => setEditModalVisible(false)}>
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
              {/* Duration */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Duration (months)</Text>
                <TextInput
                  style={styles.input}
                  value={editForm.duration}
                  onChangeText={(text) => handleChange('duration', text)}
                  keyboardType="numeric"
                  placeholderTextColor={COLORS.textTertiary}
                />
              </View>
              
              {/* Start Date */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Start Date (YYYY-MM-DD)</Text>
                <TextInput
                  style={[
                    styles.input,
                    startDateError && { borderColor: COLORS.expiringBadge, borderWidth: 1 }
                  ]}
                  value={editForm.start_date}
                  onChangeText={(text) => handleChange('start_date', text)}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={COLORS.textTertiary}
                />
                {startDateError && (
                  <Text style={styles.helperErrorText}>
                    Start date must not overlap with previous membership
                  </Text>
                )}
              </View>
              
              {/* Amount */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Amount (₹)</Text>
                <TextInput
                  style={styles.input}
                  value={editForm.amount}
                  onChangeText={(text) => handleChange('amount', text)}
                  keyboardType="numeric"
                  placeholderTextColor={COLORS.textTertiary}
                />
              </View>
              
              {/* Payment Mode - Updated to tab style */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Payment Mode</Text>
                <View style={styles.tabContainer}>
                  {paymentModeOptions.map((option) => (
                    <TouchableOpacity
                      key={option}
                      style={[styles.tab, editForm.payment_mode === option && styles.tabActive]}
                      onPress={() => handleChange('payment_mode', option)}
                    >
                      {getPaymentModeIcon(option)}
                      <Text style={[styles.tabText, editForm.payment_mode === option && styles.tabTextActive]}>
                        {option.charAt(0).toUpperCase() + option.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Payment Details - Show conditionally based on payment mode */}
              {editForm.payment_mode !== 'cash' && (
                <View style={styles.formGroup}>
                  <Text style={styles.formLabel}>
                    {editForm.payment_mode === 'upi' ? 'UPI ID:' : 
                     editForm.payment_mode === 'card' ? 'Card Number:' : 
                     'Payment Details:'}
                    <Text style={styles.requiredField}> *</Text>
                  </Text>
                  <TextInput
                    style={styles.input}
                    value={editForm.payment_details}
                    onChangeText={(text) => handleChange('payment_details', text)}
                    placeholder={
                      editForm.payment_mode === 'upi' ? "Enter UPI ID" : 
                      editForm.payment_mode === 'card' ? "Enter card number" :
                      "Enter payment details"
                    }
                    keyboardType={editForm.payment_mode === 'card' ? "numeric" : "default"}
                    placeholderTextColor={COLORS.textTertiary}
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
                        editForm.workout_type === option && styles.selectedOption
                      ]}
                      onPress={() => handleChange('workout_type', option)}
                    >
                      <Text style={[
                        styles.optionText,
                        editForm.workout_type === option && styles.selectedOptionText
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
                    value={editForm.custom_workout_type}
                    onChangeText={(text) => handleChange('custom_workout_type', text)}
                    placeholder="Enter custom workout type"
                    placeholderTextColor={COLORS.textTertiary}
                  />
                )}
              </View>
              
              {/* Personal Training */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Personal Training</Text>
                <TouchableOpacity
                  style={[
                    styles.toggleButton,
                    { backgroundColor: editForm.personal_training ? 'rgba(76, 175, 80, 0.2)' : 'rgba(239, 83, 80, 0.2)' }
                  ]}
                  onPress={togglePersonalTraining}
                >
                  <View style={[
                    styles.toggleIndicator,
                    { backgroundColor: editForm.personal_training ? COLORS.activeBadge : COLORS.expiringBadge }
                  ]} />
                  <Text style={[
                    styles.toggleText,
                    { color: editForm.personal_training ? COLORS.activeBadge : COLORS.expiringBadge }
                  ]}>
                    {editForm.personal_training ? 'Included' : 'Not Included'}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
            
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setEditModalVisible(false)}
                disabled={loading}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSave}
                disabled={loading}
              >
                <Text style={styles.saveButtonText}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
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
  helperErrorText: {
    color: COLORS.expiringBadge,
    fontSize: 12,
    marginTop: 4
  },
  requiredField: {
    color: COLORS.expiringBadge
  },
  card: {
    backgroundColor: COLORS.cardBg,
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(30, 30, 30, 0.8)',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  dateContainer: {
    flexDirection: 'column',
  },
  dateLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  date: {
    fontSize: 16,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  editButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(30, 144, 255, 0.1)',
  },
  cardBody: {
    padding: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  column: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
    color: COLORS.textPrimary,
  },
  trainingIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  
  // Modal styles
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
  // Tab style for payment modes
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
  // Workout type options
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
  saveButton: {
    backgroundColor: 'rgba(76, 175, 80, 0.2)',
    marginLeft: 8,
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.3)',
  },
  saveButtonText: {
    color: COLORS.activeBadge,
    fontWeight: '600',
  },
});

export default MembershipCard;