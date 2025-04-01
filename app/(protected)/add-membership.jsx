import React, { useState } from 'react';
import { View, Text, TextInput, Button, Alert, ActivityIndicator } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import axios from 'axios';
import { useAuthStore } from "@/store/auth";
const AddMembership = ({ gymId, gymOwnerToken }) => {
  const { control, handleSubmit, setValue, watch } = useForm();
  const [loading, setLoading] = useState(false);
  const [customer, setCustomer] = useState(null);
  const phoneNumber = watch('phone_number', '');
  const user = useAuthStore((state) => state.user);


  const fetchCustomer = async () => {
    if (!phoneNumber) {
      Alert.alert('Error', 'Please enter a phone number');
      return;
    }
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:3000/get_profile?gym_id=${gymId}`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      setCustomer(response.data);
      setValue('name', response.data.name);
    } catch (error) {
      setCustomer(null);
    }
    setLoading(false);
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const payload = { ...data, gym_id: gymId };
      await axios.post('http://localhost:3000/membership', payload, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      Alert.alert('Success', 'Membership added successfully!');
    } catch (error) {
      Alert.alert('Error', error.response?.data?.error || 'Something went wrong');
    }
    setLoading(false);
  };

  return (
    <View style={{ padding: 20 }}>
      <Text>Search Customer</Text>
      <Controller
        control={control}
        name='gym_id'
        render={({ field: { onChange, value } }) => (
          <TextInput
            placeholder='Enter Gym Id'
            value={value}
            onChangeText={onChange}
            keyboardType='phone-pad'
            style={{ borderWidth: 1, padding: 8, marginBottom: 10 }}
          />
        )}
      />
      <Button title='Search' onPress={fetchCustomer} />

      {loading && <ActivityIndicator size='large' color='blue' />}
      
      {!customer && (
        <>
          <Text>New Customer</Text>
          <Controller
            control={control}
            name='name'
            render={({ field: { onChange, value } }) => (
              <TextInput
                placeholder='Enter Name'
                value={value}
                onChangeText={onChange}
                style={{ borderWidth: 1, padding: 8, marginBottom: 10 }}
              />
            )}
          />
        </>
      )}

      <Text>Membership Details</Text>
      <Controller
        control={control}
        name='duration'
        render={({ field: { onChange, value } }) => (
          <TextInput
            placeholder='Duration (months)'
            value={value}
            onChangeText={onChange}
            keyboardType='numeric'
            style={{ borderWidth: 1, padding: 8, marginBottom: 10 }}
          />
        )}
      />
      <Button title='Add Membership' onPress={handleSubmit(onSubmit)} />
    </View>
  );
};

export default AddMembership;
