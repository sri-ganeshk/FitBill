import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { SafeAreaView, Platform, StatusBar, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ActiveMembers from '../../components/active';
import InactiveMembers from '../../components/inactive';
import ExpiringMembers from '../../components/expire';

const Tab = createMaterialTopTabNavigator();

export default function MyTabs() {
  const insets = useSafeAreaInsets();
  
  return (
    <View style={{ 
      flex: 1, 
      paddingTop: Platform.OS === 'ios' ? insets.top : StatusBar.currentHeight,
      backgroundColor: '#0E121A'
    }}>
      <Tab.Navigator
        screenOptions={{
          tabBarStyle: { 
            backgroundColor: '#0E121A',
            elevation: 0,
            left: 0,
            right: 0,
            top: 0,
          },
          tabBarActiveTintColor: '#fff', // Active tab text color
          tabBarInactiveTintColor: '#808080', // Inactive tab text color
          tabBarIndicatorStyle: {
            backgroundColor: '#fff', // Tab indicator color
            height: 2,
          },
          tabBarLabelStyle: {
            textTransform: 'none', // Prevents automatic uppercase
            fontWeight: '500',
          },
        }}
      >
        <Tab.Screen name="Active" component={ActiveMembers} />
        <Tab.Screen name="Expiring" component={ExpiringMembers} />
        <Tab.Screen name="Inactive" component={InactiveMembers} />
      </Tab.Navigator>
    </View>
  );
}