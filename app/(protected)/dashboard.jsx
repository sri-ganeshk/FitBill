import { View, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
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
  
  const [loading, setLoading] = useState(true);
  
  // Function to format number to K, M, B format
  const formatNumber = (num) => {
    if (num >= 1000000000) {
      return (num / 1000000000).toFixed(1).replace(/\.0$/, '') + 'B';
    }
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    }
    return num;
  };
  
  useEffect(() => {
    async function fetchStats() {
      setLoading(true);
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
          expiringCount: expiringResponse.data.count,
          revenueThisMonth: revenueResponse.data.total_revenue,
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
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
          {loading ? (
            <ActivityIndicator size="large" color="#007bff" style={styles.loader} />
          ) : (
            <Text variant="displaySmall" style={styles.statNumber}>
              {formatNumber(stats.totalMembers)}
            </Text>
          )}
        </Surface>

        <Surface style={styles.statCard}>
          <AlertCircle size={32} color="#ffcc00" />
          <Text variant="titleMedium" style={styles.statTitle}>Expiring Soon</Text>
          {loading ? (
            <ActivityIndicator size="large" color="#ffcc00" style={styles.loader} />
          ) : (
            <Text variant="displaySmall" style={styles.statNumber}>
              {stats.expiringCount}
            </Text>
          )}
        </Surface>

        <Surface style={styles.statCard}>
          <TrendingUp size={32} color="#28a745" />
          <Text variant="titleMedium" style={styles.statTitle}>Revenue</Text>
          {loading ? (
            <ActivityIndicator size="large" color="#28a745" style={styles.loader} />
          ) : (
            <Text variant="displaySmall" style={styles.statNumber}>
              ₹{formatNumber(stats.revenueThisMonth)}
            </Text>
          )}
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
          {loading ? (
            <ActivityIndicator size="small" color="#007bff" style={{marginVertical: 10}} />
          ) : (
            <Text variant="bodyMedium" style={styles.cardDescription}>
              {stats.expiringCount} members need to renew their membership this week.
            </Text>
          )}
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
    minHeight: 140,
    justifyContent: 'center',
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
  loader: {
    marginVertical: 8,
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