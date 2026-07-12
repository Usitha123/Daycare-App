import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../lib/theme';
import CaregiverHomeScreen from '../screens/caregiver/CaregiverHomeScreen';
import ChildrenScreen from '../screens/caregiver/ChildrenScreen';
import ActivitiesScreen from '../screens/caregiver/ActivitiesScreen';
import TasksScreen from '../screens/caregiver/TasksScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CaregiverHome" component={CaregiverHomeScreen} />
      <Stack.Screen name="Children" component={ChildrenScreen} />
      <Stack.Screen name="Activities" component={ActivitiesScreen} />
      <Stack.Screen name="Tasks" component={TasksScreen} />
    </Stack.Navigator>
  );
}

export default function CaregiverTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: string;
          if (route.name === 'HomeTab') iconName = focused ? 'home' : 'home-outline';
          else if (route.name === 'TasksTab') iconName = focused ? 'checkbox' : 'checkbox-outline';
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
      <Tab.Screen name="TasksTab" component={TasksScreen} options={{ title: 'Tasks' }} />
      <Tab.Screen name="ActivitiesTab" component={ActivitiesScreen} options={{ title: 'Activities' }} />
      <Tab.Screen name="ProfileTab" component={CaregiverHomeScreen} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
}
