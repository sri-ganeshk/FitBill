import React from "react";
import { View, TextInput, StyleSheet } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";

export default function SearchBar({ value, onChangeText, accentColor }) {
  return (
    <Animated.View entering={FadeInDown.duration(500)} style={styles.searchContainer}>
      <View style={styles.searchWrapper}>
        <Ionicons name="search" size={20} color={accentColor} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or gym ID"
          value={value}
          onChangeText={onChangeText}
          placeholderTextColor="#AAAAAA"
        />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  searchWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: "#2C2C2C",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#333333",
    height: 42,
    paddingHorizontal: 6,
  },
  searchIcon: {
    paddingLeft: 12,
    paddingRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    color: "#FFFFFF",
    fontSize: 15,
  },
});