import { useEffect } from 'react';
import { Redirect, Tabs } from 'expo-router';
import { Chrome as Home, User, Users, Settings, UserPlus } from 'lucide-react-native';
import { useAuthStore } from '@/store/auth';
import { useMembersStore } from '@/store/members'; // Import our members store
import { BlurView } from 'expo-blur';
import { StyleSheet, View } from 'react-native';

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
        tabBarActiveTintColor: '#fff',
        tabBarInactiveTintColor: 'grey',
        tabBarBackground: () => (
          <BlurView
            tint="dark"
            intensity={30}
            style={StyleSheet.absoluteFill}
          />
        ),
        tabBarStyle: {
          position: 'absolute',
          bottom: 15,
          left: 20,
          right: 20,
          elevation: 4,
          backgroundColor: '#161A2390', // Made slightly transparent
          borderRadius: 15,
          height: 70,
          paddingBottom: 8,
          paddingTop: 8,
          borderWidth: 1,
          borderColor: '#ffffff30',
          overflow: 'hidden', // Add this to contain the blur effect
        },
        headerStyle: {
          backgroundColor: '',
        },
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}>
      <Tabs.Screen
        name="dashboard"
        options={{
          headerShown: false,
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="members"
        options={{
          title: 'Members',
          tabBarIcon: ({ color, size }) => <Users size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="add-membership"
        options={{
          title: 'Add Membership',
          tabBarIcon: ({ color, size }) => <UserPlus size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size }) => <Settings size={size} color={color} />,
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