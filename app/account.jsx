import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet, Animated } from 'react-native';
import axios from 'axios';
import { useAuthStore } from "@/store/auth";

const AccountScreen = () => {
  const user = useAuthStore((state) => state.user);
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone_number: '', gym_name: '' });
  const fadeAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    const fetchAccountDetails = async () => {
      try {
        const response = await axios.get('http://localhost:3000/account', {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        });
        setAccount(response.data);
        setFormData({
          name: response.data.name,
          phone_number: response.data.phone_number,
          gym_name: response.data.gym_name,
        });
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }).start();
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchAccountDetails();
  }, []);

  const handleUpdate = async () => {
    try {
      const response = await axios.put('http://localhost:3000/account', formData, {
        headers: {
          Authorization: `Bearer ${user.token}`,
          'Content-Type': 'application/json',
        },
      });
      setAccount(response.data);
      setEditing(false);
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <ActivityIndicator size="large" color="#007BFF" />;
  if (error) return <Text style={styles.error}>{error}</Text>;

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}> 
      <Text style={styles.title}>Account Details</Text>
      {editing ? (
        <>
          <TouchableOpacity style={styles.backButton} onPress={() => setEditing(false)}>
            <Text style={styles.backButtonText}>Back</Text>
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            value={formData.name}
            onChangeText={(text) => setFormData({ ...formData, name: text })}
            placeholder="Name"
            placeholderTextColor="#007BFF"
          />
          <TextInput
            style={styles.input}
            value={formData.phone_number}
            onChangeText={(text) => setFormData({ ...formData, phone_number: text })}
            placeholder="Phone Number"
            placeholderTextColor="#007BFF"
            keyboardType="phone-pad"
          />
          <TextInput
            style={styles.input}
            value={formData.gym_name}
            onChangeText={(text) => setFormData({ ...formData, gym_name: text })}
            placeholder="Gym Name"
            placeholderTextColor="#007BFF"
          />
          <TouchableOpacity style={styles.button} onPress={handleUpdate}>
            <Text style={styles.buttonText}>Save</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <Text style={styles.info}>Name: {account.name}</Text>
          <Text style={styles.info}>Phone: {account.phone_number}</Text>
          <Text style={styles.info}>Gym Name: {account.gym_name}</Text>
          <TouchableOpacity style={styles.editButton} onPress={() => setEditing(true)}>
            <Text style={styles.buttonText}>Edit</Text>
          </TouchableOpacity>
        </>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#007BFF',
    marginBottom: 15,
  },
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#007BFF',
    padding: 10,
    marginVertical: 8,
    borderRadius: 8,
    backgroundColor: '#f0f8ff',
  },
  button: {
    backgroundColor: '#007BFF',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  info: {
    fontSize: 16,
    marginVertical: 4,
    color: '#333',
  },
  error: {
    color: 'red',
    fontSize: 16,
  },
  backButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#007BFF',
    padding: 8,
    borderRadius: 5,
  },
  backButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  editButton: {
    backgroundColor: '#007BFF',
    padding: 12,
    borderRadius: 8,
    marginTop: 10,
    alignItems: 'center',
  },
});

export default AccountScreen;
