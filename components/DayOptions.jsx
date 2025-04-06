import React from "react";
import { ScrollView, TouchableOpacity, Text, StyleSheet } from "react-native";

export default function DayOptions({ options, day, onDaySelect, accentColor }) {
  return (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false} 
      style={styles.dayOptionsScroll}
      contentContainerStyle={styles.dayOptionsContainer}
    >
      {options.map((option) => {
        const isActive = 
          day === option || 
          (option === "Custom" && 
           parseInt(day) > 0 && 
           !options.includes(day));
          
        return (
          <TouchableOpacity
            key={option}
            style={[
              styles.dayOption, 
              isActive && [
                styles.activeDayOption, 
                { backgroundColor: accentColor, borderColor: accentColor }
              ]
            ]}
            onPress={() => onDaySelect(option)}
          >
            <Text style={[
              styles.dayOptionText, 
              isActive && styles.activeDayOptionText
            ]}>
              {option === "Custom" ? "Custom" : `${option} days`}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  dayOptionsScroll: {
    marginBottom: 16,
  },
  dayOptionsContainer: {
    paddingVertical: 4,
  },
  dayOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#2C2C2C",
    borderRadius: 24,
    marginRight: 8,
    borderWidth: 1,
    borderColor: "#333333",
  },
  activeDayOption: {
    borderColor: "transparent",
  },
  dayOptionText: {
    fontSize: 13,
    color: "#AAAAAA",
    fontWeight: "500",
  },
  activeDayOptionText: {
    color: "#121212",
    fontWeight: '600',
  },
});