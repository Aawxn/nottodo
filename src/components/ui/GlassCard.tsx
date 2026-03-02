/**
 * GlassCard — Clean Card Component
 *
 * A minimal card with subtle shadow and rounded corners.
 * Replaces the glassmorphism blur effect with a clean, modern look.
 */

import React from 'react';
import {StyleSheet, ViewStyle, Pressable, View} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import Colors from '../../constants/colors';
import {borderRadius, shadows} from '../../constants/theme';
import {useAppSelector} from '../../store/hooks';

interface GlassCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  intensity?: number;
  onPress?: () => void;
  borderGlow?: boolean;
  noPadding?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const GlassCard: React.FC<GlassCardProps> = ({
  children,
  style,
  onPress,
  borderGlow = false,
  noPadding = false,
}) => {
  const theme = useAppSelector(state => state.ui.theme);
  const colors = Colors[theme];

  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{scale: scale.value}],
  }));

  const handlePressIn = () => {
    if (onPress) {
      scale.value = withSpring(0.98, {damping: 15, stiffness: 200});
    }
  };

  const handlePressOut = () => {
    if (onPress) {
      scale.value = withSpring(1, {damping: 15, stiffness: 200});
    }
  };

  const cardStyle = [
    styles.card,
    {
      backgroundColor: colors.surface,
      borderColor: borderGlow ? Colors.accent.cyan + '30' : colors.surfaceBorder,
    },
    style,
  ];

  const content = (
    <View style={[styles.content, noPadding && styles.noPadding]}>
      {children}
    </View>
  );

  if (onPress) {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[...cardStyle, animatedStyle]}>
        {content}
      </AnimatedPressable>
    );
  }

  return <View style={cardStyle}>{content}</View>;
};

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.xl,
    borderWidth: 1,
    ...shadows.sm,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  content: {
    padding: 16,
  },
  noPadding: {
    padding: 0,
  },
});

export default GlassCard;
