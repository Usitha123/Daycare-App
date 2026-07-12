import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../lib/AuthContext';
import LoginScreen from '../screens/auth/LoginScreen';
import AdminTabs from './AdminTabs';
import ManagerTabs from './ManagerTabs';
import TeacherTabs from './TeacherTabs';
import CaregiverTabs from './CaregiverTabs';
import ParentTabs from './ParentTabs';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const { userRole, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8fafc' }}>
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!userRole ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          <>
            {userRole === 'admin' && <Stack.Screen name="Admin" component={AdminTabs} />}
            {userRole === 'manager' && <Stack.Screen name="Manager" component={ManagerTabs} />}
            {userRole === 'teacher' && <Stack.Screen name="Teacher" component={TeacherTabs} />}
            {userRole === 'caregiver' && <Stack.Screen name="Caregiver" component={CaregiverTabs} />}
            {userRole === 'parent' && <Stack.Screen name="Parent" component={ParentTabs} />}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
