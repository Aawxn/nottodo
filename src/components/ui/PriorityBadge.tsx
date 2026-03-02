/**
 * PriorityBadge — Color-coded priority pill
 *
 * Displays the task priority as a small pill/badge.
 * Critical priority gets an animated pulse effect.
 */

import React, {useEffect} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Colors from '../../constants/colors';
import {Priority} from '../../types/todo';
import {borderRadius, fontSize} from '../../constants/theme';

interface PriorityBadgeProps {
  priority: Priority;
  size?: 'sm' | 'md';
}

const PRIORITY_LABELS: Record<Priority, string> = {
  [Priority.LOW]: 'Low',
  [Priority.MEDIUM]: 'Medium',
  [Priority.HIGH]: 'High',
  [Priority.CRITICAL]: 'Critical',
};

const PriorityBadge: React.FC<PriorityBadgeProps> = ({
  priority,
  size = 'sm',
}) => {
  const color = Colors.priority[priority];
  const pulseOpacity = useSharedValue(1);

  // Pulse animation for critical priority
  useEffect(() => {
    if (priority === Priority.CRITICAL) {
      pulseOpacity.value = withRepeat(
        withSequence(
          withTiming(0.5, {duration: 800}),
          withTiming(1, {duration: 800}),
        ),
        -1, // Infinite
        false,
      );
    }
  }, [priority, pulseOpacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: priority === Priority.CRITICAL ? pulseOpacity.value : 1,
  }));

  return (
    <Animated.View
      style={[
        styles.badge,
        size === 'md' && styles.badgeMd,
        {backgroundColor: `${color}20`, borderColor: `${color}50`},
        animatedStyle,
      ]}>
      {/* Color dot */}
      <View style={[styles.dot, {backgroundColor: color}]} />
      <Text
        style={[
          styles.label,
          size === 'md' && styles.labelMd,
          {color},
        ]}>
        {PRIORITY_LABELS[priority]}
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: borderRadius.full,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  badgeMd: {
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  label: {
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
  labelMd: {
    fontSize: fontSize.sm,
  },
});

export default PriorityBadge;
