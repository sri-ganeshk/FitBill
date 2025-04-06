import React from "react";
import { 
  Modal, 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  TouchableWithoutFeedback, 
  StyleSheet,
  Keyboard 
} from "react-native";

export default function CustomDayModal({
  visible,
  value,
  onChange,
  onSubmit,
  onClose,
  accentColor,
  accentDarkColor
}) {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={() => {
        Keyboard.dismiss();
        onClose();
      }}>
        <View style={styles.modalOverlay}>
          <TouchableWithoutFeedback onPress={() => {}}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Custom Day Range</Text>
              <Text style={styles.modalSubtitle}>
                Enter the number of days to find expiring memberships
              </Text>
              
              <TextInput
                style={styles.modalInput}
                keyboardType="numeric"
                placeholder="Enter number of days"
                placeholderTextColor="#777777"
                value={value}
                onChangeText={onChange}
                autoFocus={true}
              />
              
              <View style={styles.modalButtonsContainer}>
                <TouchableOpacity 
                  style={styles.modalCancelButton}
                  onPress={onClose}
                >
                  <Text style={styles.modalCancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={[
                    styles.modalApplyButton,
                    { backgroundColor: accentColor }
                  ]}
                  onPress={onSubmit}
                >
                  <Text style={styles.modalApplyButtonText}>Apply</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#1E1E1E",
    borderRadius: 16,
    padding: 24,
    width: '90%',
    maxWidth: 340,
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: "#FFFFFF",
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: "#AAAAAA",
    textAlign: 'center',
    marginBottom: 20,
  },
  modalInput: {
    backgroundColor: "#2C2C2C",
    width: '100%',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    color: "#FFFFFF",
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#3F3F3F",
    marginBottom: 20,
  },
  modalButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  modalCancelButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: "#2C2C2C",
    flex: 1,
    marginRight: 10,
    alignItems: 'center',
  },
  modalCancelButtonText: {
    color: "#FFFFFF",
    fontWeight: '600',
  },
  modalApplyButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    flex: 1,
    marginLeft: 10,
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 2,
  },
  modalApplyButtonText: {
    color: "#121212",
    fontWeight: '600',
  },
});