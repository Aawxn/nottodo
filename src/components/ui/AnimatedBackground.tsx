/**
 * AnimatedBackground — Clean Minimal Background
 *
 * A simple solid-colored background that follows the theme.
 * Provides consistent background across all screens.
 */

import React from 'react';
import {StyleSheet, View, StatusBar} from 'react-native';
import Colors from '../../constants/colors';
import {useAppSelector} from '../../store/hooks';

interface AnimatedBackgroundProps {
  children: React.ReactNode;
}

const AnimatedBackground: React.FC<AnimatedBackgroundProps> = ({children}) => {
  const theme = useAppSelector(state => state.ui.theme);
  const colors = Colors[theme];
  const isDark = theme === 'dark';

  return (
    <View style={[styles.container, {backgroundColor: colors.backgroundEnd}]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.backgroundEnd}
      />
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default AnimatedBackground;
