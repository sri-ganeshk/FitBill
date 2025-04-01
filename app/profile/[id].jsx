import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Linking } from 'react-native';
import axios from 'axios';
import { useLocalSearchParams } from 'expo-router';
import { useAuthStore } from "@/store/auth";

const ProfileScreen = () => {
  const {id :gymId}= useLocalSearchParams()
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    // Replace with your actual local server URL if different
    axios.get(`http://localhost:3000/profile?gym_id=${gymId}`,{
        headers: {
            authorization : `Bearer ${user.token}`,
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
        <ActivityIndicator size="large" color="#0000ff" />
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
      <View style={styles.profileContainer}>
        <Text style={styles.title}>{profile.name}</Text>
        <TouchableOpacity onPress={() => Linking.openURL(`tel:${profile.phone_number}`)}>
          <Text style={styles.info}>Phone Number: {profile.phone_number}</Text>
        </TouchableOpacity>
        <Text style={styles.info}>Status: {profile.status ? 'Active' : 'Inactive'}</Text>
        <Text style={styles.info}>
          Membership End Date: {profile.end_date ? new Date(profile.end_date).toLocaleDateString('en-GB') : 'N/A'}
        </Text>
      </View>
      <View style={styles.membershipsContainer}>
        <Text style={styles.subtitle}>Membership Transactions</Text>
        {profile.membership_transactions && profile.membership_transactions.length > 0 ? (
          profile.membership_transactions.map((membership, index) => (
            <View key={index} style={styles.membershipItem}>
              <Text style={styles.membershipInfo}>
                Transaction Date: {new Date(membership.transaction_date).toLocaleDateString('en-GB')}
              </Text>
              <Text style={styles.membershipInfo}>Duration: {membership.duration} month(s)</Text>
              <Text style={styles.membershipInfo}>
                Start Date: {new Date(membership.start_date).toLocaleDateString('en-GB')}
              </Text>
              <Text style={styles.membershipInfo}>
                Bill Date: {new Date(membership.bill_date).toLocaleDateString('en-GB')}
              </Text>
              <Text style={styles.membershipInfo}>Payment Mode: {membership.payment_mode}</Text>
              <Text>Payment Details : {membership.payment_details} </Text>
              <Text style={styles.membershipInfo}>Amount: Rs {membership.amount}/-</Text>
              <Text style={styles.membershipInfo}>Workout Type: {membership.workout_type}</Text>
              <Text style={styles.membershipInfo}>
                Personal Training: {membership.personal_training ? 'Yes' : 'No'}
              </Text>
              
            </View>
          ))
        ) : (
          <Text style={styles.info}>No membership transactions found.</Text>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    padding: 16,
  },
  centeredContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  profileContainer: {
    backgroundColor: '#f0f8ff', // Light blue background for profile details
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
  },
  membershipsContainer: {
    backgroundColor: '#f0f8ff',
    padding: 16,
    borderRadius: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000080', // Navy blue text
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000080',
    marginBottom: 12,
  },
  info: {
    fontSize: 16,
    color: '#000000',
    marginBottom: 4,
  },
  membershipItem: {
    backgroundColor: '#ffffff',
    borderColor: '#000080',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  membershipInfo: {
    fontSize: 14,
    color: '#000000',
  },
  errorText: {
    fontSize: 16,
    color: 'red',
  },
});

export default ProfileScreen;
