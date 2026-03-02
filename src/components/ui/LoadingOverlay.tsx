/**
 * LoadingOverlay — Full-screen glass loading indicator
 *
 * Shown during authentication or initial data fetch.
 * Features: blurred background, spinning indicator, and subtle text.
 */

import React from 'react';
import {StyleSheet, View, Text, ActivityIndicator} from 'react-native';
import Colors from '../../constants/colors';
import {fontSize} from '../../constants/theme';
import {useAppSelector} from '../../store/hooks';

interface LoadingOverlayProps {
  message?: string;
  visible: boolean;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  message = 'Loading...',
  visible,
}) => {
  const theme = useAppSelector(state => state.ui.theme);
  const colors = Colors[theme];

  if (!visible) {return null;}

  return (
    <View style={[styles.overlay, {backgroundColor: Colors.glass.overlay}]}>
      <View style={[styles.card, {backgroundColor: colors.surface}]}>
        <ActivityIndicator size="large" color={Colors.accent.cyan} />
        <Text style={[styles.message, {color: colors.text}]}>{message}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  card: {
    padding: 32,
    borderRadius: 20,
    alignItems: 'center',
    minWidth: 150,
  },
  message: {
    marginTop: 16,
    fontSize: fontSize.sm,
    fontWeight: '500',
  },
});

export default LoadingOverlay;
