import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { SafeAreaView } from 'react-native';
import ActiveMembers from '../../components/active';
import InactiveMembers from '../../components/inactive';
import ExpiringMembers from '../../components/expire';

const Tab = createMaterialTopTabNavigator();

export default function MyTabs() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Tab.Navigator
        screenOptions={{
          tabBarStyle: { // allows overlapping
            top: 0,              // adjust as needed
            left: 0,
            right: 0,
            backgroundColor: 'transparent', // or any background color
            elevation: 0,        // for Android to remove shadow
          },
        }}
      >
        <Tab.Screen name="Active" component={ActiveMembers} />
        <Tab.Screen name="Expiring" component={ExpiringMembers} />
        <Tab.Screen name="Inactive" component={InactiveMembers} />
      </Tab.Navigator>
    </SafeAreaView>
  );
}