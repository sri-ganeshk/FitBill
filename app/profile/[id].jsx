import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Linking } from 'react-native';
import axios from 'axios';
import { useLocalSearchParams } from 'expo-router';
import { useAuthStore } from "@/store/auth";
const apiUrl = process.env.EXPO_PUBLIC_API_URL;

const ProfileScreen = () => {
  const { id: gymId } = useLocalSearchParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    axios.get(`${apiUrl}/profile?gym_id=${gymId}`, {
      headers: {
        authorization: `Bearer ${user.token}`,
      }
    })
      .then(response => {
        setProfile(response.data);
      })
      .catch(err => {
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [gymId]);

  if (loading) {
    return (
      <View style={styles.centeredContainer}>
        <ActivityIndicator size="large" color="#1e90ff" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centeredContainer}>
        <Text style={styles.errorText}>Error: {error}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{profile.name}</Text>
      </View>
      
      <View style={styles.profileContainer}>
        <TouchableOpacity 
          style={styles.phoneContainer} 
          onPress={() => Linking.openURL(`tel:${profile.phone_number}`)}
        >
          <Text style={styles.phoneLabel}>Phone Number:</Text>
          <Text style={styles.phoneNumber}>{profile.phone_number}</Text>
        </TouchableOpacity>
        <View style={styles.infoRow}>
        <Text style={styles.infoLabel}> Gym Id : {profile.gym_id}</Text>
          </View>
        <View style={styles.infoRow}>
          
          <Text style={styles.infoLabel}>Status:</Text>
          <View style={[
            styles.statusBadge, 
            {backgroundColor: profile.status ? '#e1f5fe' : '#ffebee'}
          ]}>
            <Text style={[
              styles.statusText, 
              {color: profile.status ? '#0277bd' : '#c62828'}
            ]}>
              {profile.status ? 'Active' : 'Inactive'}
            </Text>
          </View>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Membership End:</Text>
          <Text style={styles.infoValue}>
            {profile.end_date ? new Date(profile.end_date).toLocaleDateString('en-GB') : 'N/A'}
          </Text>
        </View>
      </View>
      
      <View style={styles.sectionContainer}>
        <Text style={styles.sectionTitle}>Membership Transactions</Text>
        
        {profile.membership_transactions && profile.membership_transactions.length > 0 ? (
          profile.membership_transactions.map((membership, index) => (
            <View key={index} style={styles.membershipCard}>
              <View style={styles.membershipHeader}>
                <Text style={styles.membershipDate}>
                  {new Date(membership.transaction_date).toLocaleDateString('en-GB')}
                </Text>
                <Text style={styles.membershipAmount}>₹{membership.amount}/-</Text>
              </View>
              
              <View style={styles.divider} />
              
              <View style={styles.membershipDetails}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Duration:</Text>
                  <Text style={styles.detailValue}>{membership.duration} month(s)</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Start Date:</Text>
                  <Text style={styles.detailValue}>
                    {new Date(membership.start_date).toLocaleDateString('en-GB')}
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Bill Date:</Text>
                  <Text style={styles.detailValue}>
                    {new Date(membership.bill_date).toLocaleDateString('en-GB')}
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Payment Mode:</Text>
                  <Text style={styles.detailValue}>{membership.payment_mode}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Payment Details:</Text>
                  <Text style={styles.detailValue}>{membership.payment_details}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Workout Type:</Text>
                  <Text style={styles.detailValue}>{membership.workout_type}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Personal Training:</Text>
                  <Text style={[
                    styles.detailValue,
                    {color: membership.personal_training ? '#0277bd' : '#757575'}
                  ]}>
                    {membership.personal_training ? 'Yes' : 'No'}
                  </Text>
                </View>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No membership transactions found.</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centeredContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  header: {
    backgroundColor: '#1e90ff',
    padding: 20,
    paddingTop: 40,
    paddingBottom: 20,
    marginBottom: 16,
    elevation: 4,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
  },
  profileContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    elevation: 2,
  },
  phoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: '#e3f2fd',
    padding: 10,
    borderRadius: 8,
  },
  phoneLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#0d47a1',
    marginRight: 6,
  },
  phoneNumber: {
    fontSize: 16,
    color: '#1976d2',
    textDecorationLine: 'underline',
    fontWeight: '500',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  infoLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#424242',
    width: '40%',
  },
  infoValue: {
    fontSize: 16,
    color: '#212121',
    fontWeight: '400',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
  },
  sectionContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1e90ff',
    marginBottom: 16,
  },
  membershipCard: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    overflow: 'hidden',
  },
  membershipHeader: {
    backgroundColor: '#e3f2fd',
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  membershipDate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0d47a1',
  },
  membershipAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0d47a1',
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
  },
  membershipDetails: {
    padding: 12,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#757575',
    width: '40%',
    fontWeight: '500',
  },
  detailValue: {
    fontSize: 14,
    color: '#212121',
    flex: 1,
  },
  emptyState: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#757575',
    textAlign: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#e53935',
    textAlign: 'center',
  },
});

export default ProfileScreen;