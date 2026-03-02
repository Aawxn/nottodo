/**
 * GlassChip — Selectable chip/pill component
 *
 * Used for filter chips, category selectors, and tag display.
 * Clean flat design with subtle color fill when selected.
 */

import React from 'react';
import {StyleSheet, Text, Pressable, View} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import Colors from '../../constants/colors';
import {borderRadius, fontSize, spacing} from '../../constants/theme';
import {useAppSelector} from '../../store/hooks';

interface GlassChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  color?: string;
  size?: 'sm' | 'md';
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const GlassChip: React.FC<GlassChipProps> = ({
  label,
  selected = false,
  onPress,
  color,
  size = 'sm',
}) => {
  const theme = useAppSelector(state => state.ui.theme);
  const colors = Colors[theme];

  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{scale: scale.value}],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.94, {damping: 15, stiffness: 200});
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, {damping: 15, stiffness: 200});
  };

  const chipColor = color || Colors.accent.cyan;

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.chip,
        size === 'md' && styles.chipMd,
        {
          backgroundColor: selected ? `${chipColor}18` : colors.inputBackground,
          borderColor: selected ? chipColor : colors.surfaceBorder,
          borderWidth: 1,
        },
        animatedStyle,
      ]}>
      <Text
        style={[
          styles.label,
          size === 'md' && styles.labelMd,
          {color: selected ? chipColor : colors.textSecondary},
        ]}>
        {label}
      </Text>
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.full,
    marginRight: spacing.sm,
    marginBottom: spacing.xs,
  },
  chipMd: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  label: {
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
  labelMd: {
    fontSize: fontSize.sm,
  },
});

export default GlassChip;
