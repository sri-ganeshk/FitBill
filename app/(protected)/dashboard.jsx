import { View, StyleSheet, ScrollView } from 'react-native';
import { Card, Text, Button, Surface } from 'react-native-paper';
import { Link } from 'expo-router';
import { Users, TrendingUp, CircleAlert as AlertCircle } from 'lucide-react-native';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuthStore } from "@/store/auth";
export default function DashboardScreen() {
  const user = useAuthStore((state) => state.user);
  const apiUrl = process.env.EXPO_PUBLIC_API_URL

  const [stats, setStats] = useState({
    totalMembers: 0,
    expiringCount: 0,
    revenueThisMonth: 0,
  });
  
  useEffect(() => {
    async function fetchStats() {
      try {
        const revenueResponse = await axios.get(`${apiUrl}/revenue`,{
          headers: {
            authorization : `Bearer ${user.token}`
          }
        });
        const membersResponse = await axios.get(`${apiUrl}/total_active_count`,{
          headers: {
            authorization : `Bearer ${user.token}`
          }
        });
        const expiringResponse = await axios.get(`${apiUrl}/expiring_memberships_count`,{
          headers: {
            authorization : `Bearer ${user.token}`  
          }
        })
        
        setStats({
          totalMembers: membersResponse.data.total_active_count,
          expiringCount: expiringResponse.data.count, // Replace with actual API data when available
          revenueThisMonth: revenueResponse.data.total_revenue,
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    }
    fetchStats();
  }, []);

  return (
    <ScrollView style={styles.container}>
      <Text variant="headlineMedium" style={styles.welcomeText}>
        Welcome Back
      </Text>
      
      <View style={styles.statsContainer}>
        <Surface style={styles.statCard}>
          <Users size={32} color="#007bff" />
          <Text variant="titleMedium" style={styles.statTitle}>Total Members</Text>
          <Text variant="displaySmall" style={styles.statNumber}>
            {stats.totalMembers}
          </Text>
        </Surface>

        <Surface style={styles.statCard}>
          <AlertCircle size={32} color="#ffcc00" />
          <Text variant="titleMedium" style={styles.statTitle}>Expiring Soon</Text>
          <Text variant="displaySmall" style={styles.statNumber}>
            {stats.expiringCount}
          </Text>
        </Surface>

        <Surface style={styles.statCard}>
          <TrendingUp size={32} color="#28a745" />
          <Text variant="titleMedium" style={styles.statTitle}>Revenue</Text>
          <Text variant="displaySmall" style={styles.statNumber}>
            ₹{stats.revenueThisMonth}
          </Text>
        </Surface>
      </View>

      <View style={styles.actionsContainer}>
        <Link href="/(protected)/add-membership" asChild>
          <Button 
            mode="contained" 
            style={styles.actionButton}
            contentStyle={styles.actionButtonContent}
          >
            Add New Member
          </Button>
        </Link>

        <Link href="/(protected)/members" asChild>
          <Button 
            mode="outlined" 
            style={styles.actionButton}
            contentStyle={styles.actionButtonContent}
          >
            View All Members
          </Button>
        </Link>
      </View>

      <Card style={styles.expiringCard}>
        <Card.Content>
          <Text variant="titleLarge" style={styles.cardTitle}>
            Expiring This Week
          </Text>
          <Text variant="bodyMedium" style={styles.cardDescription}>
            {stats.expiringCount} members need to renew their membership this week.
          </Text>
        </Card.Content>
        <Card.Actions>
          <Link href="/members" asChild>
            <Button mode="contained-tonal">View All</Button>
          </Link>
        </Card.Actions>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  welcomeText: {
    padding: 16,
    fontFamily: 'Inter-Bold',
    color: '#007bff',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    flexWrap: 'wrap',
  },
  statCard: {
    width: '30%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: '#f0f8ff',
    elevation: 2,
  },
  statTitle: {
    marginTop: 8,
    textAlign: 'center',
    color: '#666',
    fontFamily: 'Inter-Regular',
  },
  statNumber: {
    color: '#1a1a1a',
    fontFamily: 'Inter-Bold',
  },
  actionsContainer: {
    padding: 16,
    gap: 12,
  },
  actionButton: {
    borderRadius: 8,
  },
  actionButtonContent: {
    height: 48,
  },
  expiringCard: {
    margin: 16,
    borderRadius: 12,
    elevation: 2,
  },
  cardTitle: {
    marginBottom: 8,
    fontFamily: 'Inter-Bold',
  },
  cardDescription: {
    color: '#666',
    fontFamily: 'Inter-Regular',
  },
});
