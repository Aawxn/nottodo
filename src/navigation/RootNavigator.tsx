/**
 * Root Navigator
 *
 * The top-level navigator that conditionally renders:
 * - AuthStack (Login/Register) when the user is NOT authenticated
 * - MainTabs + TodoDetail modal when the user IS authenticated
 *
 * Uses React Navigation's recommended pattern: conditional rendering
 * based on auth state. When auth state changes, React Navigation
 * automatically handles the transition — no manual navigation.reset() needed.
 */

import React, {useEffect} from 'react';
import {StatusBar, View, ActivityIndicator} from 'react-native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import AuthStack from './AuthStack';
import MainTabs from './MainTabs';
import TodoDetailScreen from '../screens/todo/TodoDetailScreen';
import {useAppSelector} from '../store/hooks';
import {useAuth} from '../hooks/useAuth';
import Colors from '../constants/colors';
import type {RootStackParamList} from '../types/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();

const RootNavigator: React.FC = () => {
  const {isAuthenticated, loading, restoreSession} = useAuth();
  const theme = useAppSelector(state => state.ui.theme);
  const colors = Colors[theme];

  // Attempt to restore the user's session from MMKV on app launch
  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  return (
    <>
      <StatusBar
        barStyle={theme === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor="transparent"
        translucent
      />

      {loading ? (
        <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.backgroundStart}}>
          <ActivityIndicator size="large" color={Colors.accent.cyan} />
        </View>
      ) : isAuthenticated ? (
        // ── Authenticated: Main app with modal screens ──
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            contentStyle: {backgroundColor: colors.backgroundStart},
          }}>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen
            name="TodoDetail"
            component={TodoDetailScreen}
            options={{
              presentation: 'modal',
              animation: 'slide_from_bottom',
            }}
          />
        </Stack.Navigator>
      ) : (
        // ── Not authenticated: Auth flow ──
        <AuthStack />
      )}
    </>
  );
};

export default RootNavigator;
