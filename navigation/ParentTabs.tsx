import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../lib/theme';
import ParentHomeScreen from '../screens/parent/ParentHomeScreen';
import ChildrenScreen from '../screens/parent/ChildrenScreen';
import ActivitiesScreen from '../screens/parent/ActivitiesScreen';
import InvoicesScreen from '../screens/parent/InvoicesScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ParentHome" component={ParentHomeScreen} />
      <Stack.Screen name="Children" component={ChildrenScreen} />
      <Stack.Screen name="Activities" component={ActivitiesScreen} />
      <Stack.Screen name="Invoices" component={InvoicesScreen} />
    </Stack.Navigator>
  );
}

export default function ParentTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string;
          if (route.name === 'HomeTab') iconName = focused ? 'home' : 'home-outline';
          else if (route.name === 'InvoicesTab') iconName = focused ? 'receipt' : 'receipt-outline';
          else if (route.name === 'ActivitiesTab') iconName = focused ? 'book' : 'book-outline';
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
      <Tab.Screen name="InvoicesTab" component={InvoicesScreen} options={{ title: 'Invoices' }} />
      <Tab.Screen name="ActivitiesTab" component={ActivitiesScreen} options={{ title: 'Activities' }} />
      <Tab.Screen name="ProfileTab" component={ParentHomeScreen} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
}
