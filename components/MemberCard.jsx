import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Linking } from "react-native";
import Animated, { FadeInUp } from "react-native-reanimated";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function MemberCard({
  member,
  cardBorderColor,
  statusText,
  statusColor,
  enableRenewButton = false,
  buttonColor,
  buttonBorderColor
}) {
  // Helper function to format dates to dd/mm/yyyy
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr; // return original if invalid
    return date.toLocaleDateString("en-GB");
  };
  
  const handlePress = (gym_id) => {
    router.push(`/profile/${gym_id}`);
  };

  return (
    <TouchableOpacity onPress={() => handlePress(member.gym_id)}>
      <Animated.View
        style={[
          styles.memberCard,
          { borderLeftColor: cardBorderColor }
        ]}
        entering={FadeInUp.duration(600)}
      >
        <View style={styles.cardHeader}>
          <View style={styles.nameSection}>
            <Text style={styles.memberName}>{member.name}</Text>
            <TouchableOpacity
              style={styles.phoneContainer}
              onPress={() => Linking.openURL(`tel:${member.phone_number}`)}
            >
              <Ionicons name="call" size={14} color="#FFFFFF" />
              <Text style={styles.phoneText}>
                {member.phone_number}
              </Text>
            </TouchableOpacity>
          </View>
          <View style={styles.gymIdContainer}>
            <Text style={styles.gymIdLabel}>ID</Text>
            <Text style={styles.gymIdValue}>{member.gym_id}</Text>
          </View>
        </View>
        
        <View style={styles.bottomRow}>
          <View style={styles.expiryContainer}>
            <Text style={styles.expiryDate}>
              <Ionicons name="calendar" size={13} color="#AAAAAA" /> {" "}
              {formatDate(member.end_date)}
              <Text style={[styles.expiryStatus, { color: statusColor }]}>
                {" "}• {statusText}
              </Text>
            </Text>
          </View>
          
          {enableRenewButton && (
            <TouchableOpacity
              style={[
                styles.renewButton,
                { 
                  backgroundColor: buttonColor,
                  borderColor: buttonBorderColor || buttonColor
                }
              ]}
              onPress={() => router.push(`/add-membership`)}
            >
              <Ionicons name="refresh-circle" size={15} color="#121212" />
              <Text style={styles.renewButtonText}>Renew</Text>
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  memberCard: {
    backgroundColor: "#1E1E1E",
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    borderLeftWidth: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  nameSection: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginBottom: 10,
  },
  phoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: "#252525",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 10,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: "#333333",
  },
  phoneText: {
    fontSize: 13,
    color: "#AAAAAA",
    marginLeft: 4,
  },
  gymIdContainer: {
    backgroundColor: "#2C2C2C",
    borderRadius: 6,
    paddingVertical: 5,
    paddingHorizontal: 7,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: "#333333",
  },
  gymIdLabel: {
    color: "#AAAAAA",
    fontSize: 9,
    fontWeight: "bold",
    opacity: 0.9,
  },
  gymIdValue: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: "#333333",
    paddingTop: 6,
    marginTop: 6,
  },
  expiryContainer: {
    flex: 1,
  },
  expiryDate: {
    fontSize: 12,
    color: "#AAAAAA",
  },
  expiryStatus: {
    fontSize: 12,
    fontWeight: "600",
  },
  renewButton: {
    flexDirection: 'row',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
    borderWidth: 1,
  },
  renewButtonText: {
    color: "#121212",
    fontWeight: 'bold',
    marginLeft: 4,
    fontSize: 12,
  },
});