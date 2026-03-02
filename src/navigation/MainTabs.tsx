/**
 * Main Tab Navigator
 *
 * Clean bottom tab navigator with Home, Add (center), Settings.
 */

import React from 'react';
import {StyleSheet, View, Platform} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';
import HomeScreen from '../screens/home/HomeScreen';
import AddTodoScreen from '../screens/todo/AddTodoScreen';
import SettingsScreen from '../screens/settings/SettingsScreen';
import Colors from '../constants/colors';
import {useAppSelector} from '../store/hooks';
import type {MainTabParamList} from '../types/navigation';

const Tab = createBottomTabNavigator<MainTabParamList>();

/** Tab icon using Ionicons */
const TabIcon: React.FC<{name: string; focused: boolean; isCenter?: boolean}> = ({
  name,
  focused,
  isCenter,
}) => {
  const theme = useAppSelector(state => state.ui.theme);
  const colors = Colors[theme];

  if (isCenter) {
    return (
      <View style={[styles.centerButton, {backgroundColor: Colors.accent.cyan}]}>
        <Ionicons name="add" size={28} color="#FFF" />
      </View>
    );
  }

  const iconName =
    name === 'Home'
      ? focused ? 'home' : 'home-outline'
      : focused ? 'settings' : 'settings-outline';

  return (
    <View style={styles.iconContainer}>
      <Ionicons
        name={iconName}
        size={22}
        color={focused ? Colors.accent.cyan : colors.textTertiary}
      />
    </View>
  );
};

const MainTabs: React.FC = () => {
  const theme = useAppSelector(state => state.ui.theme);
  const colors = Colors[theme];

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          position: 'absolute',
          backgroundColor: colors.tabBar,
          borderTopWidth: 1,
          borderTopColor: colors.surfaceBorder,
          height: Platform.OS === 'ios' ? 88 : 68,
          paddingBottom: Platform.OS === 'ios' ? 28 : 8,
          paddingTop: 8,
          elevation: 0,
        },
        tabBarShowLabel: true,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        tabBarActiveTintColor: Colors.accent.cyan,
        tabBarInactiveTintColor: colors.textTertiary,
      }}>
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Tasks',
          tabBarIcon: ({focused}) => <TabIcon name="Home" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="AddTodo"
        component={AddTodoScreen}
        options={{
          tabBarLabel: '',
          tabBarIcon: ({focused}) => (
            <TabIcon name="AddTodo" focused={focused} isCenter />
          ),
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Settings',
          tabBarIcon: ({focused}) => (
            <TabIcon name="Settings" focused={focused} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 4,
  },
  centerButton: {
    position: 'absolute',
    top: -20,
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
});

export default MainTabs;
