/**
 * Auth Stack Navigator
 *
 * Contains the Login and Register screens.
 * Shown when the user is NOT authenticated.
 * Uses a native stack navigator for native-feeling transitions.
 */

import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import type {AuthStackParamList} from '../types/navigation';

const Stack = createNativeStackNavigator<AuthStackParamList>();

const AuthStack: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false, // We use custom glass-styled headers
        animation: 'slide_from_right',
        contentStyle: {backgroundColor: 'transparent'},
      }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
};

export default AuthStack;
