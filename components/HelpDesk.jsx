import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Linking
} from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';

// Hard-coded contact information
const contactInfo = {
  phone: "+1 (555) 123-4567",
  email: "support@gymapp.com",
};

// Common help desk FAQs
const helpDeskFAQs = [
  { 
    question: "How do I add a new member?", 
    answer: "Navigate to the Members tab and click the '+' button in the bottom right corner to add a new member." 
  },
  { 
    question: "How do I track attendance?", 
    answer: "In the Members tab, select a member and use the 'Check In' button to mark attendance." 
  },
  { 
    question: "How do I view my revenue reports?", 
    answer: "Go to the Revenue section in Settings to view detailed reports of your earnings." 
  },
  { 
    question: "How do I change my subscription plan?", 
    answer: "Contact our support team to discuss available subscription options and make changes." 
  }
];

const HelpDeskComponent = ({ visible, onClose, colors }) => {
  const [helpQuery, setHelpQuery] = useState('');

  // Function to submit help query
  const submitHelpQuery = () => {
    if (helpQuery.trim() === '') {
      Alert.alert('Error', 'Please enter your question or issue.');
      return;
    }
    
    // Here you would typically send the query to your backend
    // For now, we'll just show a success message
    Alert.alert(
      'Query Submitted',
      'Thank you for your question. Our support team will get back to you within 24 hours.',
      [
        {
          text: 'OK',
          onPress: () => {
            setHelpQuery('');
            onClose();
          }
        }
      ]
    );
  };

  // Function to handle phone call
  const handlePhoneCall = (phoneNumber) => {
    Linking.openURL(`tel:${phoneNumber}`);
  };

  // Function to handle email
  const handleEmail = (email) => {
    Linking.openURL(`mailto:${email}`);
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles(colors).modalOverlay}>
        <View style={styles(colors).helpDeskModalContent}>
          <View style={styles(colors).helpDeskHeader}>
            <Text style={styles(colors).helpDeskTitle}>Help Desk</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles(colors).helpDeskScroll}>
            <Text style={styles(colors).helpDeskSectionTitle}>Frequently Asked Questions</Text>
            
            {helpDeskFAQs.map((faq, index) => (
              <View key={index} style={styles(colors).faqItem}>
                <Text style={styles(colors).faqQuestion}>{faq.question}</Text>
                <Text style={styles(colors).faqAnswer}>{faq.answer}</Text>
              </View>
            ))}
            
            <Text style={styles(colors).helpDeskSectionTitle}>Ask a Question</Text>
            <TextInput
              style={styles(colors).helpDeskInput}
              value={helpQuery}
              onChangeText={setHelpQuery}
              placeholder="Type your question here..."
              placeholderTextColor={colors.textTertiary}
              multiline
              numberOfLines={4}
            />
            
            <TouchableOpacity 
              style={styles(colors).submitButton}
              onPress={submitHelpQuery}
            >
              <Text style={styles(colors).submitButtonText}>Submit Question</Text>
            </TouchableOpacity>
            
            <View style={styles(colors).supportInfo}>
              <Text style={styles(colors).supportTitle}>Contact Support</Text>
              <Text style={styles(colors).supportText}>
                For immediate assistance, contact our support team:
              </Text>
              <TouchableOpacity 
                style={styles(colors).supportContact}
                onPress={() => handlePhoneCall(contactInfo.phone)}
              >
                <Feather name="phone" size={18} color={colors.accent} />
                <Text style={styles(colors).supportContactText}>{contactInfo.phone}</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles(colors).supportContact}
                onPress={() => handleEmail(contactInfo.email)}
              >
                <Feather name="mail" size={18} color={colors.accent} />
                <Text style={styles(colors).supportContactText}>{contactInfo.email}</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = (colors) => StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  helpDeskModalContent: {
    width: '90%',
    height: '80%',
    backgroundColor: colors.cardBg,
    borderRadius: 15,
    padding: 0,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  helpDeskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  helpDeskTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  helpDeskScroll: {
    padding: 20,
  },
  helpDeskSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.accent,
    marginTop: 5,
    marginBottom: 15,
  },
  faqItem: {
    marginBottom: 20,
    backgroundColor: colors.inputBg,
    borderRadius: 8,
    padding: 15,
  },
  faqQuestion: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  faqAnswer: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  helpDeskInput: {
    width: '100%',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 12,
    marginVertical: 10,
    color: colors.textPrimary,
    backgroundColor: colors.inputBg,
    textAlignVertical: 'top',
    minHeight: 100,
  },
  submitButton: {
    backgroundColor: colors.accent,
    padding: 14,
    borderRadius: 8,
    marginVertical: 15,
    alignItems: 'center',
  },
  submitButtonText: {
    color: colors.buttonText,
    fontSize: 16,
    fontWeight: '600',
  },
  supportInfo: {
    backgroundColor: colors.inputBg,
    borderRadius: 8,
    padding: 15,
    marginTop: 10,
    marginBottom: 30,
  },
  supportTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 10,
  },
  supportText: {
    color: colors.textSecondary,
    fontSize: 14,
    marginBottom: 12,
  },
  supportContact: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  supportContactText: {
    color: colors.accent,
    marginLeft: 10,
    fontSize: 14,
  },
});

export default HelpDeskComponent;