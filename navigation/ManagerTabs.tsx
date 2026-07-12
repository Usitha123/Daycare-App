import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../lib/theme';
import ManagerHomeScreen from '../screens/manager/ManagerHomeScreen';
import ChildrenScreen from '../screens/manager/ChildrenScreen';
import StaffScreen from '../screens/manager/StaffScreen';
import ReportsScreen from '../screens/manager/ReportsScreen';
import ProfitAnalysisScreen from '../screens/manager/ProfitAnalysisScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ManagerHome" component={ManagerHomeScreen} />
      <Stack.Screen name="Children" component={ChildrenScreen} />
      <Stack.Screen name="Staff" component={StaffScreen} />
      <Stack.Screen name="Reports" component={ReportsScreen} />
      <Stack.Screen name="ProfitAnalysis" component={ProfitAnalysisScreen} />
    </Stack.Navigator>
  );
}

export default function ManagerTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string;
          if (route.name === 'HomeTab') iconName = focused ? 'home' : 'home-outline';
          else if (route.name === 'StaffTab') iconName = focused ? 'people' : 'people-outline';
          else if (route.name === 'ReportsTab') iconName = focused ? 'bar-chart' : 'bar-chart-outline';
          else if (route.name === 'ProfileTab') iconName = focused ? 'person' : 'person-outline';
          else iconName = 'ellipse';
          return <Ionicons name={iconName as any} size={size} color={color} />;
        },
        tabBarActiveTintColor: Colors.light.primary,
        tabBarInactiveTintColor: Colors.light.textMuted,
        tabBarStyle: { borderTopColor: Colors.light.surfaceBorder, paddingBottom: 4, height: 60 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeStack} options={{ title: 'Home' }} />
      <Tab.Screen name="StaffTab" component={StaffScreen} options={{ title: 'Staff' }} />
      <Tab.Screen name="ReportsTab" component={ReportsScreen} options={{ title: 'Reports' }} />
      <Tab.Screen name="ProfileTab" component={ManagerHomeScreen} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
}
