import React from "react";
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

export default function SortOptions({ options, sortType, onSortChange, accentColor }) {
  return (
    <Animated.View entering={FadeInDown.duration(600)} style={styles.sortContainer}>
      <Text style={styles.sortLabel}>Sort by:</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sortOptions}>
        {options.map((option) => (
          <TouchableOpacity 
            key={option.value}
            style={[
              styles.sortButton, 
              sortType === option.value && [
                styles.activeSortButton, 
                { backgroundColor: accentColor, borderColor: accentColor }
              ]
            ]} 
            onPress={() => onSortChange(option.value)}
          >
            <Text style={[
              styles.sortButtonText, 
              sortType === option.value && styles.activeSortText
            ]}>
              {option.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sortContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sortLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: "#AAAAAA",
    marginRight: 8,
  },
  sortOptions: {
    flexDirection: 'row',
  },
  sortButton: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: "#2C2C2C",
    marginRight: 6,
    borderWidth: 1,
    borderColor: "#333333",
  },
  activeSortButton: {
    borderColor: "transparent",
  },
  sortButtonText: {
    fontSize: 11,
    color: "#AAAAAA",
    fontWeight: '500',
  },
  activeSortText: {
    color: "#121212",
    fontWeight: '600',
  },
});