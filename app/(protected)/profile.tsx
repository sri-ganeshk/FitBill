import { View, Text, StyleSheet, Image } from 'react-native';
import { useAuthStore } from '@/store/auth';

export default function Profile() {
  const user = useAuthStore((state) => state.user);

  return (
    <View style={styles.container}>
      <Image
        source={{ uri: 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=400' }}
        style={styles.avatar}
      />
      <Text style={styles.email}>{user?.phone_number}</Text>
      <View style={styles.infoContainer}>
        <Text style={styles.label}>Account Type</Text>
        <Text style={styles.value}>Standard</Text>
        
        <Text style={styles.label}>Member Since</Text>
        <Text style={styles.value}>January 2024</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 16,
  },
  email: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 24,
    color: '#1a1a1a',
  },
  infoContainer: {
    width: '100%',
    backgroundColor: '#f5f5f5',
    padding: 16,
    borderRadius: 8,
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
    color: '#1a1a1a',
    marginBottom: 16,
  },
});