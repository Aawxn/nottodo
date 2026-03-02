/**
 * GlassButton — Clean Modern Button
 *
 * A solid-color button with press animation.
 * Variants: primary (filled), outline (bordered), danger (red).
 */

import React from 'react';
import {
  StyleSheet,
  Text,
  ActivityIndicator,
  Pressable,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import Colors from '../../constants/colors';
import {borderRadius, fontSize, fontWeight, spacing, shadows} from '../../constants/theme';
import {useAppSelector} from '../../store/hooks';

interface GlassButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'outline' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  style?: ViewStyle;
  gradientColors?: string[];
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const GlassButton: React.FC<GlassButtonProps> = ({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  size = 'md',
  style,
  gradientColors,
}) => {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{scale: scale.value}],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.96, {damping: 15, stiffness: 200});
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, {damping: 15, stiffness: 200});
  };

  const isDisabled = disabled || loading;

  const paddingMap = {
    sm: {paddingVertical: 10, paddingHorizontal: 20},
    md: {paddingVertical: 14, paddingHorizontal: 28},
    lg: {paddingVertical: 18, paddingHorizontal: 36},
  };

  const fontSizeMap = {
    sm: fontSize.sm,
    md: fontSize.md,
    lg: fontSize.lg,
  };

  const bgColor =
    variant === 'danger'
      ? Colors.error
      : variant === 'primary'
      ? gradientColors?.[0] || Colors.accent.cyan
      : 'transparent';

  const textColor =
    variant === 'outline' ? Colors.accent.cyan : '#FFFFFF';

  const borderColor =
    variant === 'outline' ? Colors.accent.cyan : 'transparent';

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={isDisabled}
      style={[
        styles.button,
        paddingMap[size],
        {
          backgroundColor: bgColor,
          borderWidth: variant === 'outline' ? 1.5 : 0,
          borderColor,
        },
        variant === 'primary' && shadows.sm,
        isDisabled && styles.disabled,
        animatedStyle,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <Text
          style={[
            styles.text,
            {color: textColor, fontSize: fontSizeMap[size]},
          ]}>
          {title}
        </Text>
      )}
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  text: {
    fontWeight: fontWeight.semibold,
    letterSpacing: 0.3,
  },
  disabled: {
    opacity: 0.5,
  },
});

export default GlassButton;
