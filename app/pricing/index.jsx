import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, FlatList, Dimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const plans = [
  { id: '1', duration: '1 month', total: '₹599', monthly: '₹599/month', savings: '', color: '#3b82f6' },      // Blue
  { id: '2', duration: '6 months', total: '₹3299', monthly: '₹549/month', savings: '₹295', color: '#8b5cf6' }, // Purple
  { id: '3', duration: '12 months', total: '₹5999', monthly: '₹499/month', savings: '₹1189', color: '#10b981' } // Green
];

const { width } = Dimensions.get('window');

const PlansScreen = () => {
  const [selectedPlan, setSelectedPlan] = useState(null);

  const renderPlan = ({ item }) => {
    const isSelected = selectedPlan === item.id;
    
    return (
      <TouchableOpacity 
        style={[
          styles.card, 
          isSelected && { borderColor: item.color, borderWidth: 2 }
        ]}
        onPress={() => setSelectedPlan(item.id)}
        activeOpacity={0.9}
      >
        <View style={styles.cardHeader}>
          <Text style={[styles.title, { color: item.color }]}>{item.duration}</Text>
          {item.savings ? (
            <View style={[styles.savingsPill, { backgroundColor: item.color + '20' }]}>
              <Text style={[styles.savingsText, { color: item.color }]}>Save {item.savings}</Text>
            </View>
          ) : null}
        </View>
        
        <View style={styles.priceContainer}>
          <Text style={styles.price}>{item.total}</Text>
          <Text style={styles.detail}>{item.monthly}</Text>
        </View>

        <TouchableOpacity 
          style={[styles.button, { backgroundColor: item.color }]}
          activeOpacity={0.8}
        >
          <MaterialCommunityIcons name="airplane" size={16} color="#fff" />
          <Text style={styles.buttonText}> GET STARTED</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Choose Your Plan</Text>
        <Text style={styles.headerSubtitle}>Select the option that works best for you</Text>
      </View>
      <FlatList
        data={plans}
        renderItem={renderPlan}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212', // Dark background color
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff', // Updated to white for better contrast
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#d1d5db', // Light gray for better readability
  },
  list: {
    padding: 16,
  },
  card: {
    backgroundColor: '#121200', // Updated to a dark gray for better contrast
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    width: '100%',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
    borderWidth: 1,
    borderColor: '#374151', // Darker border for consistency
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff', // White for better visibility
  },
  priceContainer: {
    marginBottom: 16,
  },
  price: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff', // White for better contrast
    marginBottom: 4,
  },
  detail: {
    fontSize: 15,
    color: '#d1d5db', // Light gray for better readability
  },
  savingsPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  savingsText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#ffffff', // White for better visibility
  },
  button: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#ffffff', // White text for buttons
    fontWeight: 'bold',
    fontSize: 15,
  },
});

export default PlansScreen;