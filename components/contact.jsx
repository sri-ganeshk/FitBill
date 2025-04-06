import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Linking
} from 'react-native';
import { FontAwesome5, Ionicons, MaterialIcons, Feather } from '@expo/vector-icons';

// Hard-coded contact information
const contactInfo = {
  phone: "+1 (555) 123-4567",
  email: "support@gymapp.com",
  hours: "Mon-Fri: 9 AM - 6 PM",
  address: "123 Fitness Street, Wellness City, WC 98765"
};

const ContactComponent = ({ visible, onClose, colors }) => {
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
        <View style={styles(colors).contactModalContent}>
          <View style={styles(colors).contactHeader}>
            <Text style={styles(colors).contactTitle}>Contact Information</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>
          
          <View style={styles(colors).contactCard}>
            <View style={styles(colors).contactCardHeader}>
              <FontAwesome5 name="headset" size={24} color={colors.accent} />
              <Text style={styles(colors).contactCardTitle}>Customer Support</Text>
            </View>
            
            <TouchableOpacity 
              style={styles(colors).contactItem}
              onPress={() => handlePhoneCall(contactInfo.phone)}
            >
              <View style={styles(colors).contactIconContainer}>
                <MaterialIcons name="phone" size={22} color={colors.textPrimary} />
              </View>
              <View style={styles(colors).contactDetails}>
                <Text style={styles(colors).contactLabel}>Phone</Text>
                <Text style={styles(colors).contactValue}>{contactInfo.phone}</Text>
              </View>
              <Feather name="chevron-right" size={16} color={colors.textSecondary} />
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles(colors).contactItem}
              onPress={() => handleEmail(contactInfo.email)}
            >
              <View style={styles(colors).contactIconContainer}>
                <MaterialIcons name="email" size={22} color={colors.textPrimary} />
              </View>
              <View style={styles(colors).contactDetails}>
                <Text style={styles(colors).contactLabel}>Email</Text>
                <Text style={styles(colors).contactValue}>{contactInfo.email}</Text>
              </View>
              <Feather name="chevron-right" size={16} color={colors.textSecondary} />
            </TouchableOpacity>
            
            <View style={styles(colors).contactItem}>
              <View style={styles(colors).contactIconContainer}>
                <MaterialIcons name="access-time" size={22} color={colors.textPrimary} />
              </View>
              <View style={styles(colors).contactDetails}>
                <Text style={styles(colors).contactLabel}>Hours</Text>
                <Text style={styles(colors).contactValue}>{contactInfo.hours}</Text>
              </View>
            </View>
            
            <View style={styles(colors).contactItem}>
              <View style={styles(colors).contactIconContainer}>
                <MaterialIcons name="location-on" size={22} color={colors.textPrimary} />
              </View>
              <View style={styles(colors).contactDetails}>
                <Text style={styles(colors).contactLabel}>Address</Text>
                <Text style={styles(colors).contactValue}>{contactInfo.address}</Text>
              </View>
            </View>
          </View>
          
          <View style={styles(colors).socialLinks}>
            <Text style={styles(colors).socialTitle}>Connect With Us</Text>
            <View style={styles(colors).socialIcons}>
              <TouchableOpacity style={styles(colors).socialIcon}>
                <FontAwesome5 name="facebook" size={20} color={colors.textPrimary} />
              </TouchableOpacity>
              <TouchableOpacity style={styles(colors).socialIcon}>
                <FontAwesome5 name="twitter" size={20} color={colors.textPrimary} />
              </TouchableOpacity>
              <TouchableOpacity style={styles(colors).socialIcon}>
                <FontAwesome5 name="instagram" size={20} color={colors.textPrimary} />
              </TouchableOpacity>
              <TouchableOpacity style={styles(colors).socialIcon}>
                <FontAwesome5 name="youtube" size={20} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>
          </View>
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
  contactModalContent: {
    width: '90%',
    backgroundColor: colors.cardBg,
    borderRadius: 15,
    paddingBottom: 20,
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
  contactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginBottom: 20,
  },
  contactTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  contactCard: {
    marginHorizontal: 20,
    backgroundColor: colors.inputBg,
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
  },
  contactCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  contactCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginLeft: 15,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  contactIconContainer: {
    width: 40,
    height: 40,
    backgroundColor: colors.background,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  contactDetails: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 12,
    color: colors.textTertiary,
    marginBottom: 2,
  },
  contactValue: {
    fontSize: 14,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  socialLinks: {
    marginHorizontal: 20,
  },
  socialTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 15,
  },
  socialIcons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  socialIcon: {
    width: 50,
    height: 50,
    backgroundColor: colors.inputBg,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 10,
  }
});

export default ContactComponent;