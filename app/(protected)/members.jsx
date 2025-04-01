import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';

const Tab = createMaterialTopTabNavigator();
import ActiveMembers from '../../components/active';
import InactiveMembers from '../../components/inactive';
import ExpiringMembers from '../../components/expire';
export default function MyTabs() {
  return (
    <Tab.Navigator>
      <Tab.Screen name="Active" component={ActiveMembers} />
      <Tab.Screen name="Expiring" component={ExpiringMembers} />
      <Tab.Screen name="Inactive" component={InactiveMembers} />

    </Tab.Navigator>
  );
}