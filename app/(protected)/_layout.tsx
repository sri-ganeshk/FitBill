import { useEffect } from 'react';
import { Redirect, Tabs } from 'expo-router';
import { Dumbbell, Users, Settings, UserPlus } from 'lucide-react-native';
import { useAuthStore } from '@/store/auth';
import { useMembersStore } from '@/store/members';
import { StyleSheet, View, Text } from 'react-native';

export default function ProtectedLayout() {
  const user = useAuthStore((state) => state.user);
  const { initialize } = useMembersStore();

  useEffect(() => {
    // When the protected layout mounts and user is authenticated,
    // initialize the members store
    if (user && user.token) {
      console.log("Protected layout: Initializing members store");
      initialize(user.token);
    }
  }, [user?.token]); // Re-run if token changes

  if (!user) {
    return <Redirect href="/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#FFFFFF',
        tabBarInactiveTintColor: '#94A3B8',
        tabBarStyle: {
          backgroundColor: '#121212',
          borderTopWidth: 0,
        },
        tabBarLabelStyle: {
          color: '#FFFFFF'
        }
      }}>
      <Tabs.Screen
        name="dashboard"
        options={{
          headerShown: false,
          title: 'Dashboard',
          tabBarIcon: ({ focused }) => (
            <Dumbbell size={24} color={focused ? '#FFFFFF' : '#94A3B8'} strokeWidth={2.5} />
          ),
        }}
      />
      <Tabs.Screen
        name="members"
        options={{
          title: 'Members',
          tabBarIcon: ({ focused }) => (
            <Users size={24} color={focused ? '#FFFFFF' : '#94A3B8'} strokeWidth={2.5} />
          ),
        }}
      />
      <Tabs.Screen
        name="add-membership"
        options={{
          title: 'Add Member',
          tabBarIcon: ({ focused }) => (
            <UserPlus size={24} color={focused ? '#FFFFFF' : '#94A3B8'} strokeWidth={2.5} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ focused }) => (
            <Settings size={24} color={focused ? '#FFFFFF' : '#94A3B8'} strokeWidth={2.5} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  absoluteFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
});