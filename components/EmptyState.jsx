import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function EmptyState({ icon, message }) {
  return (
    <View style={styles.noDataContainer}>
      <Ionicons name={icon} size={50} color="#AAAAAA" />
      <Text style={styles.noDataText}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  noDataContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 50,
  },
  noDataText: {
    marginTop: 10,
    fontSize: 16,
    color: "#AAAAAA",
    textAlign: "center",
  },
});