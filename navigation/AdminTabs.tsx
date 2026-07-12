import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../lib/theme';

// Admin screens
import AdminHomeScreen from '../screens/admin/AdminHomeScreen';
import UsersScreen from '../screens/admin/UsersScreen';
import ChildrenScreen from '../screens/admin/ChildrenScreen';
import ClassesScreen from '../screens/admin/ClassesScreen';
import ExpensesScreen from '../screens/admin/ExpensesScreen';
import InvoicesScreen from '../screens/admin/InvoicesScreen';
import PaymentsScreen from '../screens/admin/PaymentsScreen';
import AttendanceScreen from '../screens/admin/AttendanceScreen';
import ActivitiesScreen from '../screens/admin/ActivitiesScreen';
import ProfitAnalysisScreen from '../screens/admin/ProfitAnalysisScreen';
import AdditionalPaymentsScreen from '../screens/admin/AdditionalPaymentsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AdminHome" component={AdminHomeScreen} />
      <Stack.Screen name="Users" component={UsersScreen} />
      <Stack.Screen name="Children" component={ChildrenScreen} />
      <Stack.Screen name="Classes" component={ClassesScreen} />
      <Stack.Screen name="Expenses" component={ExpensesScreen} />
      <Stack.Screen name="Invoices" component={InvoicesScreen} />
      <Stack.Screen name="Payments" component={PaymentsScreen} />
      <Stack.Screen name="Attendance" component={AttendanceScreen} />
      <Stack.Screen name="Activities" component={ActivitiesScreen} />
      <Stack.Screen name="ProfitAnalysis" component={ProfitAnalysisScreen} />
      <Stack.Screen name="AdditionalPayments" component={AdditionalPaymentsScreen} />
    </Stack.Navigator>
  );
}

function FinanceStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ExpensesMain" component={ExpensesScreen} />
      <Stack.Screen name="InvoicesMain" component={InvoicesScreen} />
      <Stack.Screen name="PaymentsMain" component={PaymentsScreen} />
      <Stack.Screen name="AdditionalPaymentsMain" component={AdditionalPaymentsScreen} />
    </Stack.Navigator>
  );
}

function ReportsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ProfitMain" component={ProfitAnalysisScreen} />
      <Stack.Screen name="AttendanceMain" component={AttendanceScreen} />
    </Stack.Navigator>
  );
}

export default function AdminTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string;
          if (route.name === 'HomeTab') iconName = focused ? 'home' : 'home-outline';
          else if (route.name === 'FinanceTab') iconName = focused ? 'wallet' : 'wallet-outline';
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
      <Tab.Screen name="FinanceTab" component={FinanceStack} options={{ title: 'Finance' }} />
      <Tab.Screen name="ReportsTab" component={ReportsStack} options={{ title: 'Reports' }} />
      <Tab.Screen name="ProfileTab" component={AdminHomeScreen} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
}
