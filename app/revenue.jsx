import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from "@/store/auth";
import axios from 'axios';

const API_URL = process.env.EXPO_PUBLIC_API_URL;

export default function RevenueScreen() {
  const [revenueData, setRevenueData] = useState([]);
  const [selectedMonthIndex, setSelectedMonthIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    fetchRevenueData();
  }, []);

  const fetchRevenueData = async () => {
    try {
      const response = await axios.get(`${API_URL}/revenue_details`, {
        headers: {
          'Authorization': `Bearer ${user.token}`,
        }
      });
      
      const data = response.data;
      
      if (data && data.length > 0) {
        setRevenueData(data);
        setSelectedMonthIndex(data.length - 1); // Default to latest month
      } else {
        setRevenueData([]);
      }
      
      setLoading(false);
    } catch (error) {
      console.error("Error fetching revenue data:", error);
      setLoading(false);
    }
  };

  const changeMonth = (direction) => {
    setSelectedMonthIndex((prevIndex) => {
      let newIndex = prevIndex + direction;
      if (newIndex < 0) newIndex = 0;
      if (newIndex >= revenueData.length) newIndex = revenueData.length - 1;
      return newIndex;
    });
  };

  // Simple function to format currency
  const formatCurrency = (amount) => {
    return `₹${amount.toFixed(2)}`;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0052CC" />
      </View>
    );
  }

  if (!revenueData || revenueData.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No revenue data available</Text>
      </View>
    );
  }

  // Now we're sure revenueData exists and has at least one item
  const selectedMonth = revenueData[selectedMonthIndex];
  
  // Double-check that selectedMonth and its transactions property exist
  if (!selectedMonth || !selectedMonth.transactions) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Invalid data format received from server</Text>
      </View>
    );
  }
  
  const transactions = selectedMonth.transactions;

  // Prepare data for daily revenue chart
  const dailyRevenue = {};
  transactions.forEach((transaction) => {
    const day = new Date(transaction.bill_date).getDate();
    dailyRevenue[day] = (dailyRevenue[day] || 0) + transaction.amount;
  });

  const chartData = Object.keys(dailyRevenue).map(day => ({
    day: parseInt(day),
    revenue: dailyRevenue[day]
  })).sort((a, b) => a.day - b.day); // Sort by day

  // Find max revenue for scaling bars
  const maxRevenue = chartData.length > 0 
    ? Math.max(...chartData.map(item => item.revenue)) 
    : 1000;

  return (
    <SafeAreaView style={styles.safeContainer}>
    <View style={styles.container}>
      {/* Month Selector */}
      <View style={styles.monthSelector}>
        <TouchableOpacity onPress={() => changeMonth(-1)} disabled={selectedMonthIndex === 0}>
          <Ionicons 
            name="chevron-back-circle" 
            size={40} 
            color={selectedMonthIndex === 0 ? "#E0E0FF" : "#0052CC"} 
          />
        </TouchableOpacity>

        <Text style={styles.monthText}>{selectedMonth.month}</Text>

        <TouchableOpacity onPress={() => changeMonth(1)} disabled={selectedMonthIndex === revenueData.length - 1}>
          <Ionicons 
            name="chevron-forward-circle" 
            size={40} 
            color={selectedMonthIndex === revenueData.length - 1 ? "#E0E0FF" : "#0052CC"} 
          />
        </TouchableOpacity>
      </View>

      {/* Revenue Display */}
      <View style={styles.revenueCard}>
        <Text style={styles.revenueLabel}>Total Revenue</Text>
        <Text style={styles.revenueAmount}>{formatCurrency(selectedMonth.revenue)}</Text>
      </View>

      {/* Simple Bar Chart for Day-wise Revenue */}
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>Daily Revenue</Text>
        {chartData.length > 0 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.chartInner}>
              {chartData.map((item, index) => {
                // Calculate bar height proportional to max revenue (max height 150)
                const barHeight = Math.max(
                  20, // Minimum bar height
                  (item.revenue / maxRevenue) * 150
                );
                
                return (
                  <View key={index} style={styles.barContainer}>
                    <Text style={styles.barValue}>{formatCurrency(item.revenue)}</Text>
                    <View style={[styles.bar, { height: barHeight }]} />
                    <Text style={styles.barLabel}>{item.day}</Text>
                  </View>
                );
              })}
            </View>
          </ScrollView>
        ) : (
          <Text style={styles.noChartData}>No daily data available</Text>
        )}
      </View>

      {/* Transactions List */}
      <Text style={styles.listTitle}>Transactions</Text>
      <FlatList
        data={transactions}
        keyExtractor={(item, index) => item.id ? item.id.toString() : `transaction-${index}`}
        renderItem={({ item }) => (
          <View style={styles.transactionCard}>
            <View style={styles.transactionHeader}>
              <Text style={styles.paymentMode}>{item.payment_mode.toUpperCase()}</Text>
              <Text style={styles.transactionAmount}>{formatCurrency(item.amount)}</Text>
            </View>
            
            {/* Member Info Row */}
            <View style={styles.memberRow}>
              <Text style={styles.memberInfo}>
                <Text style={styles.memberLabel}>ID: </Text>
                <Text style={styles.memberValue}>{item.gym_id}</Text>
              </Text>
              {item.customer_name && (
                <Text style={styles.memberInfo}>
                  <Text style={styles.memberLabel}>Name: </Text>
                  <Text style={styles.memberValue}>{item.customer_name}</Text>
                </Text>
              )}
            </View>
            
            <View style={styles.transactionDetail}>
              <Text style={styles.detailText}>Workout: {item.workout_type}</Text>
              <Text style={styles.detailText}>{new Date(item.bill_date).toDateString()}</Text>
            </View>
            
            <View style={styles.additionalDetails}>
              <Text style={styles.detailText}>Duration: {item.duration} month{item.duration !== 1 ? 's' : ''}</Text>
              {item.customer_phone && (
                <Text style={styles.detailText}>Phone: {item.customer_phone}</Text>
              )}
            </View>
            
            {item.personal_training && (
              <View style={styles.personalTrainingTag}>
                <Text style={styles.personalTrainingText}>Personal Training</Text>
              </View>
            )}
          </View>
        )}
        style={styles.transactionList}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No transactions for this month</Text>
        }
      />
    </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: 'white',
    padding: 0,
  },
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "white",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
  },
  emptyText: {
    fontSize: 16,
    color: '#0052CC',
    textAlign: 'center',
    padding: 20,
  },
  monthSelector: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    paddingVertical: 8,
    backgroundColor: 'white',
  },
  monthText: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#0052CC",
  },
  revenueCard: {
    backgroundColor: '#0052CC',
    borderRadius: 10,
    padding: 16,
    marginBottom: 20,
    alignItems: 'center',
  },
  revenueLabel: {
    fontSize: 16,
    color: 'white',
    marginBottom: 8,
  },
  revenueAmount: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
  },
  chartContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    borderColor: '#0052CC',
    borderWidth: 1,
    padding: 10,
    marginBottom: 20,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0052CC',
    textAlign: 'center',
    marginBottom: 8,
  },
  chartInner: {
    flexDirection: 'row',
    height: 200,
    alignItems: 'flex-end',
    paddingVertical: 10,
    paddingHorizontal: 5,
  },
  barContainer: {
    alignItems: 'center',
    marginHorizontal: 8,
    width: 50,
  },
  bar: {
    width: 30,
    backgroundColor: '#0052CC',
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },
  barLabel: {
    color: '#0052CC',
    marginTop: 5,
    fontSize: 12,
  },
  barValue: {
    color: '#0052CC',
    fontSize: 10,
    marginBottom: 5,
  },
  noChartData: {
    textAlign: 'center',
    color: '#0052CC',
    padding: 30,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0052CC',
    marginBottom: 10,
  },
  transactionList: {
    flex: 1,
  },
  transactionCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#0052CC',
    marginBottom: 10,
    padding: 12,
    elevation: 2,
    shadowColor: '#0052CC',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  paymentMode: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0052CC',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0052CC',
  },
  memberRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0FF',
    paddingBottom: 8,
  },
  memberInfo: {
    fontSize: 14,
    color: '#0052CC',
  },
  memberLabel: {
    fontWeight: 'bold',
    color: '#0052CC',
  },
  memberValue: {
    color: '#0052CC',
  },
  transactionDetail: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  additionalDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  detailText: {
    fontSize: 14,
    color: '#0052CC',
    marginVertical: 2,
  },
  personalTrainingTag: {
    backgroundColor: '#E0E0FF',
    alignSelf: 'flex-start',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginTop: 8,
  },
  personalTrainingText: {
    fontSize: 12,
    color: '#0052CC',
  }
});