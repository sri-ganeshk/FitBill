import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Modal, Alert, Text, TextInput } from 'react-native';
import { Calendar, Plus, ChevronDown, Filter, X } from 'lucide-react-native';
import { useAuthStore } from "@/store/auth";
import axios from 'axios';
import { Calendar as CalendarComponent } from 'react-native-calendars';

export default function ExpenseScreen() {
  const user = useAuthStore((state) => state.user);
  const apiUrl = process.env.EXPO_PUBLIC_API_URL;

  const [loading, setLoading] = useState(true);
  const [allExpenses, setAllExpenses] = useState([]); // Store all expenses
  const [expenses, setExpenses] = useState([]); // Filtered expenses to display
  const [showAddModal, setShowAddModal] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  
  // Form states
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [category, setCategory] = useState('Maintenance');
  const [showCategoryPopup, setShowCategoryPopup] = useState(false);
  const [currentExpenseId, setCurrentExpenseId] = useState(null);
  
  // Filter states
  const [filterStartDate, setFilterStartDate] = useState(new Date(new Date().getFullYear(), 0, 1)); // January 1st of current year
  const [filterEndDate, setFilterEndDate] = useState(new Date());
  const [filterCategory, setFilterCategory] = useState('All');
  const [showFilterStartDatePicker, setShowFilterStartDatePicker] = useState(false);
  const [showFilterEndDatePicker, setShowFilterEndDatePicker] = useState(false);
  const [showFilterCategoryPopup, setShowFilterCategoryPopup] = useState(false);
  
  // Custom categories
  const [categories, setCategories] = useState([
    'Maintenance', 
    'Equipment', 
    'Utilities', 
    'Rent', 
    'Salary', 
    'Marketing', 
    'Supplements', 
    'Other'
  ]);
  const [newCategory, setNewCategory] = useState('');
  const [showAddCategoryInput, setShowAddCategoryInput] = useState(false);

  // Format date in YYYY-MM-DD format for calendar component
  const formatDateForCalendar = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Get all expenses from API
  const fetchAllExpenses = async () => {
    try {
      setLoading(true);
      // Fetch all expenses without any filters
      const response = await axios.get(`${apiUrl}/expenses`, {
        headers: {
          Authorization: `Bearer ${user.token}`
        }
      });
      
      setAllExpenses(response.data);
      
      // Apply initial filters
      applyFilters(response.data);
      
      setLoading(false);
    } catch (err) {
      console.error('Error fetching expenses:', err);
      setLoading(false);
      Alert.alert('Error', 'Failed to load expenses. Please try again.');
    }
  };

  // Apply filters locally
  const applyFilters = (expensesToFilter = allExpenses) => {
    let filtered = [...expensesToFilter];
    
    // Apply category filter if not "All"
    if (filterCategory !== 'All') {
      filtered = filtered.filter(expense => expense.category === filterCategory);
    }
    
    // Apply date filters
    if (filterStartDate && filterEndDate) {
      const startTimestamp = filterStartDate.getTime();
      const endTimestamp = filterEndDate.getTime();
      
      filtered = filtered.filter(expense => {
        const expenseDate = new Date(expense.date).getTime();
        return expenseDate >= startTimestamp && expenseDate <= endTimestamp;
      });
    }
    
    // Sort by date descending
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    setExpenses(filtered);
  };

  // Initial fetch on component mount
  useEffect(() => {
    fetchAllExpenses();
    
    // Load saved custom categories from storage if needed
    // For now, we'll use the hardcoded list
  }, []);

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = monthNames[date.getMonth()];
    const day = date.getDate();
    const year = date.getFullYear();
    
    return `${day} ${month}, ${year}`;
  };
  
  // Add custom category
  const addCustomCategory = () => {
    if (newCategory.trim() === '') {
      Alert.alert('Invalid Input', 'Please enter a category name');
      return;
    }
    
    if (categories.includes(newCategory.trim())) {
      Alert.alert('Duplicate Category', 'This category already exists');
      return;
    }
    
    const updatedCategories = [...categories, newCategory.trim()];
    setCategories(updatedCategories);
    setCategory(newCategory.trim());
    setNewCategory('');
    setShowAddCategoryInput(false);
    
    // Here you could save the updated categories to AsyncStorage or a backend API
  };

  // Submit expense form
  const handleSubmit = async () => {
    // Form validation
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      Alert.alert('Validation Error', 'Please enter a valid amount greater than 0');
      return;
    }
    
    if (!description || description.trim() === '') {
      Alert.alert('Validation Error', 'Please enter a description');
      return;
    }
    
    try {
      const expenseData = {
        amount: parseFloat(amount),
        description,
        category,
        date: date.toISOString()
      };
      
      let updatedExpense;
      
      if (currentExpenseId) {
        // Update existing expense
        const response = await axios.put(`${apiUrl}/expenses/${currentExpenseId}`, expenseData, {
          headers: {
            Authorization: `Bearer ${user.token}`
          }
        });
        updatedExpense = response.data;
        Alert.alert('Success', 'Expense updated successfully');
        
        // Update the expense in our local state
        setAllExpenses(prevExpenses => 
          prevExpenses.map(expense => 
            expense.id === currentExpenseId ? updatedExpense : expense
          )
        );
      } else {
        // Create new expense
        const response = await axios.post(`${apiUrl}/expenses`, expenseData, {
          headers: {
            Authorization: `Bearer ${user.token}`
          }
        });
        updatedExpense = response.data;
        Alert.alert('Success', 'Expense added successfully');
        
        // Add the new expense to our local state
        setAllExpenses(prevExpenses => [...prevExpenses, updatedExpense]);
      }
      
      // Reset form
      setAmount('');
      setDescription('');
      setCategory('Maintenance');
      setDate(new Date());
      setCurrentExpenseId(null);
      
      // Close modal and reapply filters
      setShowAddModal(false);
      applyFilters();
    } catch (err) {
      console.error('Error submitting expense:', err);
      Alert.alert('Error', 'Failed to save expense. Please try again.');
    }
  };
  
  // Delete expense
  const handleDelete = async (id) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to delete this expense?',
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await axios.delete(`${apiUrl}/expenses/${id}`, {
                headers: {
                  Authorization: `Bearer ${user.token}`
                }
              });
              Alert.alert('Success', 'Expense deleted successfully');
              
              // Remove the expense from our local state
              setAllExpenses(prevExpenses => 
                prevExpenses.filter(expense => expense.id !== id)
              );
              
              // Reapply filters
              applyFilters(allExpenses.filter(expense => expense.id !== id));
            } catch (err) {
              console.error('Error deleting expense:', err);
              Alert.alert('Error', 'Failed to delete expense. Please try again.');
            }
          }
        }
      ]
    );
  };
  
  // Edit expense (load data into form)
  const handleEdit = (expense) => {
    setAmount(expense.amount.toString());
    setDescription(expense.description);
    setCategory(expense.category);
    setDate(new Date(expense.date));
    setCurrentExpenseId(expense.id);
    setShowAddModal(true);
  };
  
  // Apply filters
  const handleApplyFilters = () => {
    // Validate date range
    if (filterStartDate > filterEndDate) {
      Alert.alert('Invalid Date Range', 'Start date cannot be after end date');
      return;
    }
    
    applyFilters();
    setShowFilterModal(false);
  };
  
  // Reset filters
  const handleResetFilters = () => {
    setFilterCategory('All');
    setFilterStartDate(new Date(new Date().getFullYear(), 0, 1));
    setFilterEndDate(new Date());
    
    // Show all expenses
    setExpenses([...allExpenses]);
    setShowFilterModal(false);
  };
  
  // Calculate total expenses (from filtered expenses)
  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.headerTitle}>Expenses</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => {
            setAmount('');
            setDescription('');
            setCategory('Maintenance');
            setDate(new Date());
            setCurrentExpenseId(null);
            setShowAddModal(true);
          }}
        >
          <Plus size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
      
      <View style={styles.summaryContainer}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Total Expenses</Text>
          <Text style={styles.summaryAmount}>₹{totalExpenses.toLocaleString()}</Text>
        </View>
        
        <TouchableOpacity 
          style={styles.filterButton}
          onPress={() => setShowFilterModal(true)}
        >
          <Filter size={20} color="#FFFFFF" />
          <Text style={styles.filterButtonText}>Filter</Text>
        </TouchableOpacity>
      </View>
      
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#8BDB81" />
          <Text style={styles.loadingText}>Loading expenses...</Text>
        </View>
      ) : expenses.length > 0 ? (
        <ScrollView style={styles.expenseList}>
          {expenses.map((expense) => (
            <View key={expense.id} style={styles.expenseCard}>
              <View style={styles.expenseHeader}>
                <View>
                  <Text style={styles.expenseCategory}>{expense.category}</Text>
                  <Text style={styles.expenseDate}>{formatDate(expense.date)}</Text>
                </View>
                <Text style={styles.expenseAmount}>₹{expense.amount.toLocaleString()}</Text>
              </View>
              
              <Text style={styles.expenseDescription}>{expense.description}</Text>
              
              <View style={styles.expenseActions}>
                <TouchableOpacity 
                  style={styles.editButton}
                  onPress={() => handleEdit(expense)}
                >
                  <Text style={styles.editButtonText}>Edit</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.deleteButton}
                  onPress={() => handleDelete(expense.id)}
                >
                  <Text style={styles.deleteButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No expenses found</Text>
          <Text style={styles.emptySubText}>
            {allExpenses.length > 0 
              ? "Try adjusting your filters to see more expenses" 
              : "Add your first expense by tapping the + button"}
          </Text>
        </View>
      )}
      
      {/* Add/Edit Expense Modal */}
      <Modal
        visible={showAddModal}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {currentExpenseId ? 'Edit Expense' : 'Add Expense'}
              </Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <X size={24} color="#AAAAAA" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Amount (₹)</Text>
              <TextInput
                value={amount}
                onChangeText={setAmount}
                keyboardType="numeric"
                style={[
                  styles.input,
                  amount !== '' && (isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) ? styles.inputError : {}
                ]}
                placeholderTextColor="#888888"
                placeholder="Enter amount"
              />
            </View>
            
            <TouchableOpacity 
              style={styles.selectorContainer}
              onPress={() => setShowCategoryPopup(true)}
            >
              <Text style={styles.inputLabel}>Category</Text>
              <View style={styles.selectorValueContainer}>
                <Text style={styles.selectorValue}>{category}</Text>
                <ChevronDown size={18} color="#AAAAAA" />
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.selectorContainer}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.inputLabel}>Date</Text>
              <View style={styles.selectorValueContainer}>
                <Text style={styles.selectorValue}>{formatDate(date)}</Text>
                <Calendar size={18} color="#AAAAAA" />
              </View>
            </TouchableOpacity>
            
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Description</Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                style={[
                  styles.input, 
                  styles.textArea,
                  description !== '' && description.trim() === '' ? styles.inputError : {}
                ]}
                placeholderTextColor="#888888"
                placeholder="Enter description"
                multiline={true}
                numberOfLines={3}
              />
            </View>
            
            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => setShowAddModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[
                  styles.saveButton,
                  (!amount || !description || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) 
                    ? styles.disabledButton : {}
                ]}
                onPress={handleSubmit}
                disabled={!amount || !description || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0}
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      
      {/* Date Picker Modal (Expense) */}
      <Modal
        visible={showDatePicker}
        transparent={true}
        animationType="fade"
      >
        <View style={styles.popupContainer}>
          <View style={styles.calendarPopup}>
            <View style={styles.popupHeader}>
              <Text style={styles.popupTitle}>Select Date</Text>
              <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                <X size={20} color="#AAAAAA" />
              </TouchableOpacity>
            </View>
            
            <CalendarComponent
              current={formatDateForCalendar(date)}
              onDayPress={(day) => {
                const selectedDate = new Date(day.dateString);
                setDate(selectedDate);
                setShowDatePicker(false);
              }}
              markedDates={{
                [formatDateForCalendar(date)]: { selected: true, selectedColor: '#8BDB81' }
              }}
              theme={{
                backgroundColor: '#252525',
                calendarBackground: '#252525',
                textSectionTitleColor: '#AAAAAA',
                selectedDayBackgroundColor: '#8BDB81',
                selectedDayTextColor: '#FFFFFF',
                todayTextColor: '#8BDB81',
                dayTextColor: '#FFFFFF',
                textDisabledColor: '#555555',
                dotColor: '#8BDB81',
                selectedDotColor: '#FFFFFF',
                arrowColor: '#8BDB81',
                monthTextColor: '#FFFFFF',
                indicatorColor: '#8BDB81',
                textDayFontWeight: '300',
                textMonthFontWeight: 'bold',
                textDayHeaderFontWeight: '500',
              }}
              // Maximum date is today (can't add expenses for future dates)
              maxDate={formatDateForCalendar(new Date())}
            />

            <TouchableOpacity 
              style={styles.calendarConfirmButton}
              onPress={() => setShowDatePicker(false)}
            >
              <Text style={styles.calendarConfirmButtonText}>Confirm</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Filter Start Date Picker Modal */}
      <Modal
        visible={showFilterStartDatePicker}
        transparent={true}
        animationType="fade"
      >
        <View style={styles.popupContainer}>
          <View style={styles.calendarPopup}>
            <View style={styles.popupHeader}>
              <Text style={styles.popupTitle}>Select Start Date</Text>
              <TouchableOpacity onPress={() => setShowFilterStartDatePicker(false)}>
                <X size={20} color="#AAAAAA" />
              </TouchableOpacity>
            </View>
            
            <CalendarComponent
              current={formatDateForCalendar(filterStartDate)}
              onDayPress={(day) => {
                const selectedDate = new Date(day.dateString);
                setFilterStartDate(selectedDate);
                setShowFilterStartDatePicker(false);
              }}
              markedDates={{
                [formatDateForCalendar(filterStartDate)]: { selected: true, selectedColor: '#8BDB81' }
              }}
              theme={{
                backgroundColor: '#252525',
                calendarBackground: '#252525',
                textSectionTitleColor: '#AAAAAA',
                selectedDayBackgroundColor: '#8BDB81',
                selectedDayTextColor: '#FFFFFF',
                todayTextColor: '#8BDB81',
                dayTextColor: '#FFFFFF',
                textDisabledColor: '#555555',
                dotColor: '#8BDB81',
                selectedDotColor: '#FFFFFF',
                arrowColor: '#8BDB81',
                monthTextColor: '#FFFFFF',
                indicatorColor: '#8BDB81',
                textDayFontWeight: '300',
                textMonthFontWeight: 'bold',
                textDayHeaderFontWeight: '500',
              }}
              // Maximum date is today
              maxDate={formatDateForCalendar(new Date())}
            />

            <TouchableOpacity 
              style={styles.calendarConfirmButton}
              onPress={() => setShowFilterStartDatePicker(false)}
            >
              <Text style={styles.calendarConfirmButtonText}>Confirm</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      
      {/* Filter End Date Picker Modal */}
      <Modal
        visible={showFilterEndDatePicker}
        transparent={true}
        animationType="fade"
      >
        <View style={styles.popupContainer}>
          <View style={styles.calendarPopup}>
            <View style={styles.popupHeader}>
              <Text style={styles.popupTitle}>Select End Date</Text>
              <TouchableOpacity onPress={() => setShowFilterEndDatePicker(false)}>
                <X size={20} color="#AAAAAA" />
              </TouchableOpacity>
            </View>
            
            <CalendarComponent
              current={formatDateForCalendar(filterEndDate)}
              onDayPress={(day) => {
                const selectedDate = new Date(day.dateString);
                setFilterEndDate(selectedDate);
                setShowFilterEndDatePicker(false);
              }}
              markedDates={{
                [formatDateForCalendar(filterEndDate)]: { selected: true, selectedColor: '#8BDB81' }
              }}
              theme={{
                backgroundColor: '#252525',
                calendarBackground: '#252525',
                textSectionTitleColor: '#AAAAAA',
                selectedDayBackgroundColor: '#8BDB81',
                selectedDayTextColor: '#FFFFFF',
                todayTextColor: '#8BDB81',
                dayTextColor: '#FFFFFF',
                textDisabledColor: '#555555',
                dotColor: '#8BDB81',
                selectedDotColor: '#FFFFFF',
                arrowColor: '#8BDB81',
                monthTextColor: '#FFFFFF',
                indicatorColor: '#8BDB81',
                textDayFontWeight: '300',
                textMonthFontWeight: 'bold',
                textDayHeaderFontWeight: '500',
              }}
              // Maximum date is today
              maxDate={formatDateForCalendar(new Date())}
            />

            <TouchableOpacity 
              style={styles.calendarConfirmButton}
              onPress={() => setShowFilterEndDatePicker(false)}
            >
              <Text style={styles.calendarConfirmButtonText}>Confirm</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      
      {/* Category Selection Popup */}
      <Modal
        visible={showCategoryPopup}
        transparent={true}
        animationType="fade"
      >
        <View style={styles.popupContainer}>
          <View style={styles.popup}>
            <View style={styles.popupHeader}>
              <Text style={styles.popupTitle}>Select Category</Text>
              <TouchableOpacity onPress={() => setShowCategoryPopup(false)}>
                <X size={20} color="#AAAAAA" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.categoryList}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryItem,
                    category === cat ? styles.selectedCategoryItem : {}
                  ]}
                  onPress={() => {
                    setCategory(cat);
                    setShowCategoryPopup(false);
                  }}
                >
                  <Text style={[
                    styles.categoryItemText,
                    category === cat ? styles.selectedCategoryItemText : {}
                  ]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            
            {showAddCategoryInput ? (
              <View style={styles.addCategoryContainer}>
                <TextInput
                  style={styles.addCategoryInput}
                  value={newCategory}
                  onChangeText={setNewCategory}
                  placeholder="New category name"
                  placeholderTextColor="#888888"
                />
                <View style={styles.addCategoryActions}>
                  <TouchableOpacity 
                    style={styles.cancelCategoryButton}
                    onPress={() => {
                      setShowAddCategoryInput(false);
                      setNewCategory('');
                    }}
                  >
                    <Text style={styles.cancelCategoryButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[
                      styles.addCategoryButton,
                      !newCategory.trim() ? styles.disabledButton : {}
                    ]}
                    onPress={addCustomCategory}
                    disabled={!newCategory.trim()}
                  >
                    <Text style={styles.addCategoryButtonText}>Add</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.createCategoryButton}
                onPress={() => setShowAddCategoryInput(true)}
              >
                <Plus size={16} color="#8BDB81" />
                <Text style={styles.createCategoryButtonText}>Add Custom Category</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>
      
      {/* Filter Category Popup */}
      <Modal
        visible={showFilterCategoryPopup}
        transparent={true}
        animationType="fade"
      >
        <View style={styles.popupContainer}>
          <View style={styles.popup}>
            <View style={styles.popupHeader}>
              <Text style={styles.popupTitle}>Select Category</Text>
              <TouchableOpacity onPress={() => setShowFilterCategoryPopup(false)}>
                <X size={20} color="#AAAAAA" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.categoryList}>
              <TouchableOpacity
                style={[
                  styles.categoryItem,
                  filterCategory === 'All' ? styles.selectedCategoryItem : {}
                ]}
                onPress={() => {
                  setFilterCategory('All');
                  setShowFilterCategoryPopup(false);
                }}
              >
                <Text style={[
                  styles.categoryItemText,
                  filterCategory === 'All' ? styles.selectedCategoryItemText : {}
                ]}>
                  All
                </Text>
              </TouchableOpacity>
              
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryItem,
                    filterCategory === cat ? styles.selectedCategoryItem : {}
                  ]}
                  onPress={() => {
                    setFilterCategory(cat);
                    setShowFilterCategoryPopup(false);
                  }}
                >
                  <Text style={[
                    styles.categoryItemText,
                    filterCategory === cat ? styles.selectedCategoryItemText : {}
                  ]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
      
      {/* Filter Modal */}
      <Modal
        visible={showFilterModal}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter Expenses</Text>
              <TouchableOpacity onPress={() => setShowFilterModal(false)}>
                <X size={24} color="#AAAAAA" />
              </TouchableOpacity>
            </View>
            
            <TouchableOpacity 
              style={styles.selectorContainer}
              onPress={() => setShowFilterCategoryPopup(true)}
            >
              <Text style={styles.inputLabel}>Category</Text>
              <View style={styles.selectorValueContainer}>
                <Text style={styles.selectorValue}>{filterCategory}</Text>
                <ChevronDown size={18} color="#AAAAAA" />
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.selectorContainer}
              onPress={() => setShowFilterStartDatePicker(true)}
            >
              <Text style={styles.inputLabel}>Start Date</Text>
              <View style={styles.selectorValueContainer}>
                <Text style={styles.selectorValue}>{formatDate(filterStartDate)}</Text>
                <Calendar size={18} color="#AAAAAA" />
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.selectorContainer}
              onPress={() => setShowFilterEndDatePicker(true)}
            >
              <Text style={styles.inputLabel}>End Date</Text>
              <View style={styles.selectorValueContainer}>
                <Text style={styles.selectorValue}>{formatDate(filterEndDate)}</Text>
                <Calendar size={18} color="#AAAAAA" />
              </View>
            </TouchableOpacity>
            
            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.resetButton}
                onPress={handleResetFilters}
              >
                <Text style={styles.resetButtonText}>Reset</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.applyButton}
                onPress={handleApplyFilters}
              >
                <Text style={styles.applyButtonText}>Apply</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    paddingTop: 50,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 15,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#8BDB81',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  summaryCard: {
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    padding: 15,
    flex: 0.75,
    elevation: 2,
  },
  summaryLabel: {
    color: '#AAAAAA',
    fontSize: 14,
  },
  summaryAmount: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 4,
  },
  filterButton: {
    backgroundColor: '#333333',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 0.2,
    elevation: 2,
  },
  filterButtonText: {
    color: '#FFFFFF',
    marginLeft: 5,
    fontSize: 14,
  },
  expenseList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  expenseCard: {
    backgroundColor: '#1E1E1E',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    elevation: 2,
  },
  expenseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  expenseCategory: {
    color: '#8BDB81',
    fontSize: 16,
    fontWeight: '600',
  },
  expenseDate: {
    color: '#AAAAAA',
    fontSize: 14,
    marginTop: 2,
  },
  expenseAmount: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  expenseDescription: {
    color: '#FFFFFF',
    fontSize: 15,
    marginBottom: 12,
  },
  expenseActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  editButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: 'rgba(139, 219, 129, 0.15)',
    marginRight: 10,
  },
  editButtonText: {
    color: '#8BDB81',
    fontWeight: '500',
  },
  deleteButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: 'rgba(246, 115, 97, 0.15)',
  },
  deleteButtonText: {
    color: '#F67361',
    fontWeight: '500',
  },
  
  // Modal styles
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#1E1E1E',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 30,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  inputContainer: {
    marginBottom: 15,
  },
  inputLabel: {
    color: '#AAAAAA',
    fontSize: 14,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    padding: 12,
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#444444',
  },
  inputError: {
    borderColor: '#F67361',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  selectorContainer: {
    marginBottom: 15,
  },
  selectorValueContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: '#444444',
  },
  selectorValue: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 15,
  },
  cancelButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#444444',
    marginRight: 10,
  },
  cancelButtonText: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  saveButton: {
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#8BDB81',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  disabledButton: {
    opacity: 0.5,
  },
  resetButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#444444',
    marginRight: 10,
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  applyButton: {
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#8BDB81',
  },
  applyButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  
  // Popup styles
  popupContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 20,
  },
  popup: {
    backgroundColor: '#252525',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxHeight: '70%',
  },
  calendarPopup: {
    backgroundColor: '#252525',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  popupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  popupTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  categoryList: {
    maxHeight: 300,
  },
  categoryItem: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 8,
    marginBottom: 5,
  },
  selectedCategoryItem: {
    backgroundColor: 'rgba(139, 219, 129, 0.2)',
  },
  categoryItemText: {
    color: '#FFFFFF',
    fontSize: 16,
  },
  selectedCategoryItemText: {
    color: '#8BDB81',
    fontWeight: '600',
  },
  createCategoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 15,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(139, 219, 129, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(139, 219, 129, 0.3)',
  },
  createCategoryButtonText: {
    color: '#8BDB81',
    marginLeft: 8,
    fontWeight: '500',
  },
  addCategoryContainer: {
    marginTop: 15,
  },
  addCategoryInput: {
    backgroundColor: '#2A2A2A',
    borderRadius: 8,
    padding: 12,
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#444444',
    marginBottom: 10,
  },
  addCategoryActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  cancelCategoryButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
    marginRight: 10,
  },
  cancelCategoryButtonText: {
    color: '#AAAAAA',
  },
  addCategoryButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: 'rgba(139, 219, 129, 0.15)',
  },
  addCategoryButtonText: {
    color: '#8BDB81',
    fontWeight: '500',
  },
  
  // Calendar styles
  calendarConfirmButton: {
    backgroundColor: '#8BDB81',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginTop: 15,
  },
  calendarConfirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  
  // Loading and empty states
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#AAAAAA',
    marginTop: 10,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '500',
    marginBottom: 8,
  },
  emptySubText: {
    color: '#AAAAAA',
    fontSize: 14,
    textAlign: 'center',
  },
});