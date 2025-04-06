import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Linking, TextInput } from 'react-native';
import axios from 'axios';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuthStore } from "@/store/auth";
const apiUrl = process.env.EXPO_PUBLIC_API_URL;
import MembershipCard from "../../components/MembershipCard";
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'react-native-svg';
import Feather from '@expo/vector-icons/Feather';

const ProfileScreen = () => {
  const { id: gymId } = useLocalSearchParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const user = useAuthStore((state) => state.user);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone_number: '',
    gym_id: '',
  });
  useEffect(() => {
    axios.get(`${apiUrl}/profile?gym_id=${gymId}`, {
      headers: {
        authorization: `Bearer ${user.token}`,
      }
    })
      .then(response => {
        setProfile(response.data);
        setForm({
          name: response.data.name,
          phone_number: response.data.phone_number,
          gym_id: response.data.gym_id,
        });
      })
      .catch(err => {
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [gymId]);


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
      <View className="flex-1 items-center justify-center bg-[#121212]">
        <ActivityIndicator size="large" color="#1e90ff" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centeredContainer}>
        <Text className="text-[#e53935] text-lg text-center ">Error: {error}</Text>
      </View>
    );
  }

  //api to handle the save button
  const handleSave = async () => {
    // try {
    //   await axios.put(`${apiUrl}/profile/update`, form, {
    //     headers: {
    //       authorization: `Bearer ${user.token}`,
    //     }
    //   });
    //   setProfile({ ...profile, ...form });
    //   setEditMode(false);
    // } catch (err) {
    //   alert("Failed to update profile: " + err.message);
    // }
  };


  return (
    <SafeAreaProvider>
      <SafeAreaView className="flex-1 bg-[#121212]">
        <View className="flex-row items-center p-4 rounded-b-xl">
          <TouchableOpacity onPress={() => router.back()} style={{ zIndex: 1 }}>
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <View className="grow"></View>
          <Text className="text-[#fff] text-2xl font-bold">Profile</Text>
          <View className="grow"></View>
        </View>

        <ScrollView className="flex-1 bg-[#121212] px-6" >
          <View className="flex-row"><Text className="text-xl text-[#fff] font-bold ">Personal Information</Text>
            <View className="grow"></View>
            {/* edit / save button */}

            <TouchableOpacity onPress={editMode ? handleSave : () => setEditMode(true)}>
              <Feather name={editMode ? "check" : "edit"} size={20} color="#777777" />
            </TouchableOpacity>


          </View>
          <View className="mb-5 mt-3 flex-col gap-[0.02rem] rounded-xl ">
            <View className="flex-row items-center gap-2 border bg-[#1E1E1E] border-[#AAAAAA] px-4 py-3 rounded-t-xl">
              <Text className="text-white text-lg font-medium">Name:</Text>
              <View className="grow"></View>
              {editMode ? (
                <TextInput
                  className="text-lg text-white font-extrabold tracking-wider"
                  value={form.name}
                  onChangeText={(text) => setForm({ ...form, name: text })}
                  multiline={false}
                />
              ) : (
                <Text className="text-lg text-[#fff] font-extrabold tracking-wider">{profile.name}</Text>
              )}

            </View>
            <View className="flex-row items-center gap-2 border border-[#AAAAAA] bg-[#1E1E1E] px-4 py-3">
              <Text className="text-lg font-medium text-[#fff] "> Gym Id</Text>
              <View className="grow"></View>
              {editMode ? (
                <TextInput
                  className="text-lg text-white font-extrabold tracking-wider"
                  value={form.gym_id}
                  onChangeText={(text) => setForm({ ...form, gym_id: text })}
                  multiline={false}
                />
              ) : (
                <Text className="text-lg text-[#fff] font-extrabold tracking-wider">{profile.gym_id}</Text>
              )}

            </View>
            <TouchableOpacity
              className="flex-row gap-2 items-center border border-[#AAAAAA] bg-[#1E1E1E] px-4 py-3"
              onPress={() => Linking.openURL(`tel:${profile.phone_number}`)}
            >
              <Text className="text-white text-lg font-medium">Phone Number</Text>
              <View className="grow"></View>

              {editMode ? (
                <TextInput
                  className="text-lg text-white font-extrabold tracking-wider"
                  value={form.phone_number}
                  onChangeText={(text) => setForm({ ...form, phone_number: text })}
                  multiline={false}
                />
              ) : (
                <Text className="text-lg text-[#fff] font-extrabold tracking-wider">{profile.phone_number}</Text>
              )}


            </TouchableOpacity>
            <TouchableOpacity
              className="flex-row gap-2 items-center border border-[#AAAAAA] bg-[#1E1E1E] px-4 py-3 "
              onPress={() => Linking.openURL(`whatsapp://send?phone=${profile.phone_number}`)}
            >
              <Image
                source={{ uri: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6b/WhatsApp.svg/767px-WhatsApp.svg.png' }}
                style={{ width: 24, height: 24, marginRight: 8 }}
              />
              <Text className="text-white text-lg font-medium">Whatsapp</Text>
              <View className="grow"></View>
              {editMode ? (
                <TextInput
                  className="text-lg text-white font-extrabold tracking-wider"
                  value={form.phone_number}
                  onChangeText={(text) => setForm({ ...form, phone_number: text })}
                  multiline={false}
                />
              ) : (
                <Text className="text-lg text-[#fff] font-extrabold tracking-wider">{profile.phone_number}</Text>
              )}

            </TouchableOpacity>

            <View className="flex-row items-center gap-2 border border-[#AAAAAA] bg-[#1E1E1E] px-4 py-3 rounded-b-xl">
              <Text className="text-lg text-[#fff] font-medium">Membership End</Text>
              <View className="grow"></View>
              <Text
                className={`text-lg font-medium ${profile.end_date
                  ? (() => {
                    const endDate = new Date(profile.end_date);
                    const currentDate = new Date();
                    const diffInDays = Math.ceil((endDate - currentDate) / (1000 * 60 * 60 * 24));
                    if (diffInDays >= 30) return 'text-[#4caf50]'; // Green for far from expiry
                    if (diffInDays < 30) return 'text-[#ffeb3b]'; // Yellow for close to expiry
                    else return 'text-[#e53935]'; // Red for expired
                  })()
                  : 'text-[#fff]'
                  }`}
              >
                {profile.end_date ? new Date(profile.end_date).toLocaleDateString('en-GB') : 'N/A'}
              </Text>
            </View>
          </View>

          <View className="mb-5 mt-3 flex-col gap-4 p-4 ">
            <Text className="text-xl font-bold text-[#fff]">Membership Transactions</Text>

            {profile.membership_transactions && profile.membership_transactions.length > 0 ? (
              profile.membership_transactions.map((membership, index) => (
                <MembershipCard key={index} membership={membership} />
              ))
            ) : (
              <View className="flex-1 items-center justify-center bg-[rgba(119,119,119,0.1)] rounded-[8px] px-4 py-2">
                <Text className=" text-lg text-[#fff] text-center">No membership transactions found.</Text>
              </View>
            )}
          </View>
        </ScrollView >
      </SafeAreaView>
    </SafeAreaProvider >
  );
};


export default ProfileScreen;