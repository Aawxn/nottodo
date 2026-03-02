/**
 * App.tsx — Root application component
 *
 * Wraps the entire app with Redux Provider, React Navigation,
 * GestureHandlerRootView, and StatusBar configuration.
 */

import React from 'react';
import {Provider} from 'react-redux';
import {NavigationContainer} from '@react-navigation/native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {StyleSheet} from 'react-native';
import {store} from './store';
import RootNavigator from './navigation/RootNavigator';

const linking = {
  prefixes: ['nottodo://'],
  config: {
    screens: {
      Main: {
        screens: {
          Home: 'home',
          AddTodo: 'add',
          Settings: 'settings',
        },
      },
      TodoDetail: 'todo/:todoId',
    },
  },
};

const App: React.FC = () => {
  return (
    <GestureHandlerRootView style={styles.root}>
      <Provider store={store}>
        <NavigationContainer
          linking={linking}
          theme={{
            dark: true,
            colors: {
              primary: '#4F8CFF',
              background: '#111218',
              card: '#1F2028',
              text: '#F0F0F5',
              border: '#2A2B36',
              notification: '#EF4444',
            },
          }}>
          <RootNavigator />
        </NavigationContainer>
      </Provider>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

export default App;
