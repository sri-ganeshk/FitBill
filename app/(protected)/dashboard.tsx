import { View, Text, StyleSheet } from 'react-native';
import { useAuthStore } from '@/store/auth';

export default function Dashboard() {
  const user = useAuthStore((state) => state.user);

  return (
    <View style={styles.container}>
      <Text style={styles.welcome}>Welcome, {user?.email}!</Text>
      <Text style={styles.description}>
        This is your personal dashboard. You can view your activity and manage your account here.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  welcome: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#1a1a1a',
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
  },
});