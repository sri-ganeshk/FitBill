import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, TextInput, Modal, AppState, BackHandler } from 'react-native';
import { Text } from 'react-native-paper';
import { Search, X } from 'lucide-react-native';
import axios from 'axios';
import { useAuthStore } from "@/store/auth";
import { router } from 'expo-router';

// Colors matching the ExpiringMembers component
const COLORS = {
  background: "#121212",
  cardBg: "#1E1E1E",
  inputBg: "#2C2C2C",
  border: "#333333",
  textPrimary: "#FFFFFF",
  textSecondary: "#AAAAAA",
  textTertiary: "#777777",
  dueBadge: "#FBC02D",
  dueBadgeDark: "#E9A43C",
  expiringBadge: "#EF5350",
  activeBadge: "#4CAF50",
  accent: "#FFFFFF",
  buttonText: "#121212",
  idBadgeBg: "#2C2C2C",
  idBadgeText: "#FFFFFF",
  searchButtonBg: "#8BDB81",
};

export default function SearchPopup({ visible, onClose }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigatedRef = useRef(false);
  const wasVisibleRef = useRef(false);
  
  const user = useAuthStore((state) => state.user);
  const apiUrl = process.env.EXPO_PUBLIC_API_URL;
  
  // Clear all states
  const resetSearch = () => {
    setSearchQuery('');
    setError(null);
    setLoading(false);
    navigatedRef.current = false;
  };
  
  // Navigate to profile
  const navigateToProfile = (gym_id) => {
    navigatedRef.current = true;
    onClose();
    
    setTimeout(() => {
      router.push(`/profile/${gym_id}`);
    }, 100);
  };
  
  // Handle search
  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setError(null);
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      const response = await axios.get(`${apiUrl}/search/${searchQuery}`, {
        headers: {
          Accept: "application/json",
          authorization: `Bearer ${user.token}`,
        },
        // Don't let axios throw on 404 status
        validateStatus: function (status) {
          return status < 500; // Resolve only if the status code is less than 500
        }
      });
      
      // Check for 404 status code (customer not found)
      if (response.status === 404) {
        setError("Customer not found");
        return;
      }
      
      // If we get here with a successful status code, navigate to profile
      if (response.status === 200 && response.data && response.data.gym_id) {
        navigateToProfile(response.data.gym_id);
      } else {
        // Unexpected response format
        setError("Invalid response from server. Please try again.");
      }
      
    } catch (err) {
      console.error('Search error:', err);
      
      // Handle network or other errors
      if (err.message === 'Network Error') {
        setError("Network error. Please check your connection.");
      } else {
        setError("Failed to perform search. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };
  
  // Handle modal closing and clean up
  const handleCloseModal = () => {
    // Only reset if we haven't navigated to a profile
    if (!navigatedRef.current) {
      resetSearch();
    }
    onClose();
  };
  
  // Track modal visibility changes
  useEffect(() => {
    // When modal becomes visible
    if (visible) {
      // Only reset search if it wasn't previously visible or we didn't navigate
      if (!wasVisibleRef.current || !navigatedRef.current) {
        resetSearch();
      }
      wasVisibleRef.current = true;
    } else {
      // When modal is hidden
      wasVisibleRef.current = false;
    }
  }, [visible]);
  
  // Handle app state changes and back button
  useEffect(() => {
    // Track app state for background/foreground transitions
    const appStateSubscription = AppState.addEventListener('change', nextAppState => {
      // When app comes back to foreground
      if (nextAppState === 'active') {
        // Ensure popup is closed when app is resumed
        if (visible) {
          onClose();
        }
      }
    });
    
    // Handle back button on Android
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      if (visible) {
        handleCloseModal();
        return true;
      }
      return false;
    });
    
    return () => {
      appStateSubscription.remove();
      backHandler.remove();
    };
  }, [visible]);
  
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={handleCloseModal}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Search Members</Text>
            <TouchableOpacity onPress={handleCloseModal} style={styles.closeButton}>
              <X size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.searchContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Search by gym ID..."
              placeholderTextColor="#888888"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            <TouchableOpacity 
              style={styles.searchButton} 
              onPress={handleSearch}
              disabled={loading}
            >
              {loading ? null : <Search size={20} color="#121212" />}
              <Text style={styles.searchButtonText}>
                {loading ? "Searching..." : "Search"}
              </Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.contentContainer}>
            {loading ? (
              <View style={styles.messageContainer}>
                <Text style={styles.loadingText}>Searching...</Text>
              </View>
            ) : error ? (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : (
              <View style={styles.emptyStateContainer}>
                <Text style={styles.emptyStateText}>
                  Search with gym ID
                </Text>
              </View>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: '#1E1E1E',
    borderRadius: 16,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  closeButton: {
    padding: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#333333',
    color: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  searchButton: {
    backgroundColor: COLORS.searchButtonBg,
    borderRadius: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  searchButtonText: {
    color: '#121212',
    fontWeight: '600',
    fontSize: 16,
  },
  contentContainer: {
    padding: 16,
    flexGrow: 1,
  },
  emptyStateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyStateText: {
    color: COLORS.textTertiary,
    fontSize: 13,
    textAlign: 'center',
  },
  errorContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: COLORS.cardBg,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.expiringBadge,
    borderRadius: 8,
  },
  errorText: {
    color: COLORS.expiringBadge,
    fontSize: 14,
  },
  messageContainer: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#AAAAAA',
    fontSize: 16,
  },
});