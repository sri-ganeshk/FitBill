import { View, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator, RefreshControl } from 'react-native';
import { Text, Surface, Divider } from 'react-native-paper';
import { Users, Search, UserPlus, Clock, Calendar, TrendingUp, Repeat, Plus } from 'lucide-react-native';
import { useState, useEffect } from 'react';
import { useAuthStore } from "@/store/auth";
import axios from 'axios';
import SearchPopup from "../../components/searchpop"
import { useRouter } from 'expo-router';

export default function DashboardScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false); // Added for pull to refresh
  const [showSearchPopup, setShowSearchPopup] = useState(false); 
  const apiUrl = process.env.EXPO_PUBLIC_API_URL;
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const [dashboardData, setDashboardData] = useState({
    gym_owner: {
      name: "",
      gym_name: ""
    },
    current_date: {
      full: "",
      formatted: "",
      year: 0,
      month: 0,
      day: 0,
      hour: 0
    },
    active_members: 0,
    inactive_members: 0,
    expiring_memberships: 0,
    today_transactions: {
      count: 0,
      revenue: 0,
      transactions: []
    },
    recent_transactions: [],
    monthly_data: {
      current_month_revenue: 0,
      current_month_expenses: 0,
      previous_month_expenses: 0,
      expense_percentage_change: 0,
      current_month_name: "",
      previous_month_name: ""
    }
  });
  
  // Format date in dd/mm/yyyy format
  const formatDateToDDMMYYYY = (date) => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Month is 0-indexed
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };
  
  // Fetch dashboard data from API
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${apiUrl}/dashboard`, {
        headers: {
          Authorization: `Bearer ${user.token}`
        }
      });
      
      // Ensure we have the expected data structure 
      const data = {
        ...dashboardData, // Keep default values as fallback
        ...response.data, // Override with API response
        monthly_data: {
          ...dashboardData.monthly_data, // Keep default month data
          ...(response.data.monthly_data || {}) // Override with API data if available
        }
      };
      
      setDashboardData(data);
      
      // Update current date from server data
      if (response.data.current_date && response.data.current_date.full) {
        // Parse the date, ensuring it works with Indian format dd/mm/yyyy
        const dateStr = response.data.current_date.full;
        let parsedDate;
        
        if (/\d{2}\/\d{2}\/\d{4}/.test(dateStr)) {
          // Parse Indian format dd/mm/yyyy
          const [day, month, year] = dateStr.split('/').map(Number);
          parsedDate = new Date(year, month - 1, day);
        } else {
          // Use standard Date parsing for other formats
          parsedDate = new Date(dateStr);
        }
        
        setCurrentDate(parsedDate);
      }
      
      setError(null);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  // Handle pull-to-refresh
  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchDashboardData();
    } finally {
      setRefreshing(false);
    }
  };
  
  useEffect(() => {
    fetchDashboardData();
  }, [apiUrl, user.token]);
  
  // Get time of day for greeting
  const getGreeting = () => {
    const hour = currentDate.getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };
  
  // Format transaction date - now with better error handling and dd/mm/yyyy format for dates
  const formatDate = (dateString) => {
    if (!dateString) return '';
    
    try {
      // Check if this is already a formatted date from the server
      if (typeof dateString === 'string' && dateString.includes(':') && 
          (dateString.includes('AM') || dateString.includes('PM'))) {
        return dateString;
      }
      
      // If not pre-formatted, format it
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return ''; // Invalid date
      
      const hours = date.getHours();
      const minutes = date.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      const hour12 = hours % 12 || 12;
      
      // Format day, month, year in dd/mm/yyyy
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0'); // Month is 0-indexed
      const year = date.getFullYear();
      
      return `${hour12}:${minutes} ${ampm}, ${day}/${month}/${year}`;
    } catch (err) {
      console.error('Date formatting error:', err);
      return '';
    }
  };

  // Use server-provided month names with fallbacks
  const getCurrentMonth = () => {
    return dashboardData?.monthly_data?.current_month_name || 
      new Intl.DateTimeFormat('en-US', { month: 'long' }).format(currentDate);
  }

  const getPreviousMonth = () => {
    if (dashboardData?.monthly_data?.previous_month_name) {
      return dashboardData.monthly_data.previous_month_name;
    }
    
    // Fallback: calculate previous month name
    const prevMonth = new Date(currentDate);
    prevMonth.setMonth(prevMonth.getMonth() - 1);
    return new Intl.DateTimeFormat('en-US', { month: 'long' }).format(prevMonth);
  }

  // Navigation handlers
  const handleAddMember = () => {
    router.push('/add-membership');
  };
  
  const handleViewAllTransactions = () => {
    router.push('/transactions');
  };
  
  const handleAddExpense = () => {
    router.push('/ExpenseScreen');
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#8BDB81" />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  if (error && !refreshing) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={() => {
            fetchDashboardData();
          }}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }
  
  // Use real data for finances with safe defaults
  const financeData = {
    monthly_revenue: dashboardData?.monthly_data?.current_month_revenue || 0,
    current_month_expenses: dashboardData?.monthly_data?.current_month_expenses || 0,
    previous_month_expenses: dashboardData?.monthly_data?.previous_month_expenses || 0,
    expense_percentage: dashboardData?.monthly_data?.expense_percentage_change || 0
  };

  return (
    <View style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#8BDB81']}
            tintColor="#8BDB81"
            title="Pull to refresh"
            titleColor="#AAAAAA"
          />
        }
      >
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{dashboardData?.gym_owner?.gym_name || "VR Fitness"}</Text>
        </View>
        
        <View style={styles.headerContainer}>
          <View>
            <Text style={styles.welcomeText}>{getGreeting()},</Text>
            <Text style={styles.ownerName}>{dashboardData?.gym_owner?.name || "Venkat"}</Text>
          </View>
          
          <View style={styles.dateContainer}>
            <Calendar size={18} color="#AAAAAA" />
            <Text style={styles.dateText}>{formatDateToDDMMYYYY(currentDate)}</Text>
          </View>
        </View>
        
        <View style={styles.statsCardContainer}>
          <Surface style={styles.statsCard}>
            <View style={styles.statItem}>
              <View style={[styles.iconBadge, styles.dueBadge]}>
                <Repeat size={24} color="#121212" />
              </View>
              <View style={styles.statContent}>
                <Text style={styles.statNumber}>{dashboardData?.inactive_members || 0}</Text>
                <Text style={styles.statText}>Due</Text>
              </View>
            </View>
            
            <Divider style={styles.statDivider} />
            
            <View style={styles.statItem}>
              <View style={[styles.iconBadge, styles.expiringBadge]}>
                <Clock size={24} color="#121212" />
              </View>
              <View style={styles.statContent}>
                <Text style={styles.statNumber}>{dashboardData?.expiring_memberships || 0}</Text>
                <Text style={styles.statText}>Expiring</Text>
              </View>
            </View>
            
            <Divider style={styles.statDivider} />
            
            <View style={styles.statItem}>
              <View style={[styles.iconBadge, styles.activeBadge]}>
                <Users size={24} color="#121212" />
              </View>
              <View style={styles.statContent}>
                <Text style={styles.statNumber}>{dashboardData?.active_members || 0}</Text>
                <Text style={styles.statText}>Active</Text>
              </View>
            </View>
          </Surface>
        </View>
        
        <View style={styles.actionButtonsContainer}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={handleAddMember}
          >
            <UserPlus size={22} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>Add Member</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.actionButton} 
            onPress={() => setShowSearchPopup(true)}
          >
            <Search size={22} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>Search</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.financeContainer}>
          <View style={styles.financeCard}>
            <View style={styles.financeHeader}>
              <Text style={styles.financeTitle}>{getCurrentMonth()} Revenue</Text>
              <TrendingUp size={18} color="#8BDB81" />
            </View>
            <Text style={styles.financeAmount}>₹{financeData.monthly_revenue.toLocaleString()}</Text>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, styles.incomeFill]} />
            </View>
            <Text style={styles.transactionCount}>
              {dashboardData?.today_transactions?.count || 0} transactions today
            </Text>
          </View>
          
          <View style={styles.financeCard}>
            <View style={styles.financeHeader}>
              <Text style={styles.financeTitle}>Expenses</Text>
              <TouchableOpacity 
                style={styles.addExpenseButton}
                onPress={handleAddExpense}
              >
                <Plus size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            <Text style={styles.financeAmount}>₹{financeData.current_month_expenses.toLocaleString()}</Text>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, styles.expenseFill, { 
                width: financeData.previous_month_expenses > 0 ? 
                  `${Math.min(100, (financeData.current_month_expenses / financeData.previous_month_expenses * 75))}%` : 
                  '75%' 
              }]} />
            </View>
            <View style={styles.expenseComparisonContainer}>
              <Text style={styles.expenseComparisonText}>
                {financeData.expense_percentage < 0 ? (
                  <Text style={styles.expenseDecrease}>{financeData.expense_percentage}%</Text>
                ) : (
                  <Text style={styles.expenseIncrease}>+{financeData.expense_percentage}%</Text>
                )} vs {getPreviousMonth()}
              </Text>
            </View>
          </View>
        </View>
        
        <View style={styles.transactionsHeaderContainer}>
          <Text style={styles.sectionTitle}>
            Recent Transactions
          </Text>
          <TouchableOpacity 
            style={styles.viewAllButton}
            onPress={handleViewAllTransactions}
          >
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>
        
        {dashboardData?.recent_transactions && 
         dashboardData.recent_transactions.length > 0 ? (
          dashboardData.recent_transactions.map((transaction, index) => (
            <Surface key={index} style={styles.transactionCard}>
              <View style={styles.transactionTop}>
                <View style={styles.transactionNameContainer}>
                  <Text style={styles.transactionName}>
                    {transaction.customer_name}
                  </Text>
                  <View style={styles.paymentTagContainer}>
                    <Text style={styles.paymentTag}>
                      {transaction.payment_mode}
                    </Text>
                  </View>
                </View>
                <Text style={styles.transactionAmount}>
                  ₹{transaction.amount}
                </Text>
              </View>
              
              <View style={styles.transactionBottom}>
                <View style={styles.transactionInfo}>
                  <Text style={styles.transactionLabel}>Plan:</Text>
                  <Text style={styles.transactionValue}>{transaction.workout_type}</Text>
                </View>
                
                <View style={styles.transactionInfo}>
                  <Text style={styles.transactionLabel}>Gym ID:</Text>
                  <Text style={styles.transactionValue}>{transaction.customer_gym_id}</Text>
                </View>
                
                <View style={styles.transactionInfo}>
                  <Text style={styles.transactionLabel}>Date:</Text>
                  <Text style={styles.transactionValue}>
                    {transaction.formatted_bill_date || formatDate(transaction.bill_date)}
                  </Text>
                </View>
              </View>
            </Surface>
          ))
        ) : (
          <View style={styles.noTransactionsContainer}>
            <Text style={styles.noTransactionsText}>No recent transactions</Text>
          </View>
        )}
        
        <View style={styles.spacer} />
      </ScrollView>
      
      <SearchPopup 
        visible={showSearchPopup} 
        onClose={() => setShowSearchPopup(false)} 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // Styles remain the same
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#121212',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#FFFFFF',
    marginTop: 16,
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#121212',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#F67361',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#333333',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  titleContainer: {
    alignItems: 'center',
    paddingTop: 50,
    paddingBottom: 10,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    marginBottom: 10,
  },
  welcomeText: {
    fontSize: 18,
    color: '#AAAAAA',
    fontWeight: '400',
  },
  ownerName: {
    fontSize: 22,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  dateText: {
    fontSize: 14,
    color: '#AAAAAA',
    marginLeft: 6,
  },
  
  // Stats cards
  statsCardContainer: {
    paddingHorizontal: 20,
    marginVertical: 10,
  },
  statsCard: {
    backgroundColor: '#1E1E1E',
    borderRadius: 16,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-around',
    elevation: 4,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  iconBadge: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  dueBadge: {
    backgroundColor: '#FAC054', 
  },
  expiringBadge: {
    backgroundColor: '#F67361',
  },
  activeBadge: {
    backgroundColor: '#8BDB81',
  },
  statContent: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  statText: {
    fontSize: 16,
    color: '#AAAAAA',
    marginTop: 2,
  },
  statDivider: {
    height: '80%',
    width: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignSelf: 'center',
  },
  
  // Action buttons
  actionButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 15,
  },
  actionButton: {
    backgroundColor: '#333333',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 0.48,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  
  // Finance section
  financeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 25,
    marginBottom: 15,
  },
  financeCard: {
    width: '48%',
    backgroundColor: '#1E1E1E',
    borderRadius: 16,
    padding: 16,
    elevation: 4,
  },
  financeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  financeTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#AAAAAA',
  },
  addExpenseButton: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(246, 115, 97, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  financeAmount: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#333333',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  incomeFill: {
    backgroundColor: '#8BDB81',
    width: '100%',
  },
  expenseFill: {
    backgroundColor: '#F67361',
  },
  transactionCount: {
    fontSize: 14,
    color: '#AAAAAA',
    marginTop: 8,
  },
  expenseComparisonContainer: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  expenseComparisonText: {
    fontSize: 14,
    color: '#AAAAAA',
  },
  expenseDecrease: {
    color: '#8BDB81',
    fontWeight: '600',
  },
  expenseIncrease: {
    color: '#F67361',
    fontWeight: '600',
  },
  
  // Transactions section
  transactionsHeaderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  viewAllButton: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  viewAllText: {
    color: '#AAAAAA',
    fontSize: 14,
  },
  transactionCard: {
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#1E1E1E',
    elevation: 2,
  },
  transactionTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  transactionNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  transactionName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginRight: 8,
  },
  paymentTagContainer: {
    backgroundColor: 'rgba(139, 219, 129, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  paymentTag: {
    color: '#8BDB81',
    fontSize: 12,
    fontWeight: '500',
  },
  transactionAmount: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 18,
  },
  transactionBottom: {
    flexDirection: 'column',
    gap: 6,
  },
  transactionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  transactionLabel: {
    color: '#888888',
    fontSize: 14,
    width: 60,
  },
  transactionValue: {
    color: '#CCCCCC',
    fontSize: 14,
  },
  noTransactionsContainer: {
    backgroundColor: '#1E1E1E',
    borderRadius: 16,
    padding: 30,
    margin: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noTransactionsText: {
    color: '#888888',
    fontSize: 16,
  },
  spacer: {
    height: 30,
  }
});