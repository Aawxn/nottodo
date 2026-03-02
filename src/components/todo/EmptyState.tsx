/**
 * EmptyState — Shown when no tasks match the current filters
 *
 * Displays a friendly message encouraging the user to create tasks.
 * Adapts its message based on whether there are no tasks at all,
 * or no tasks matching the current filter.
 */

import React from 'react';
import {StyleSheet, View, Text} from 'react-native';
import Animated, {FadeIn} from 'react-native-reanimated';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Colors from '../../constants/colors';
import {fontSize, fontWeight, spacing} from '../../constants/theme';
import {useAppSelector} from '../../store/hooks';

interface EmptyStateProps {
  hasFilters: boolean;
}

const EmptyState: React.FC<EmptyStateProps> = ({hasFilters}) => {
  const theme = useAppSelector(state => state.ui.theme);
  const colors = Colors[theme];

  return (
    <Animated.View entering={FadeIn.duration(500)} style={styles.container}>
      {/* Decorative icon */}
      <Ionicons
        name={hasFilters ? 'search-outline' : 'clipboard-outline'}
        size={56}
        color={colors.textTertiary}
        style={styles.iconSpacing}
      />

      <Text style={[styles.title, {color: colors.text}]}>
        {hasFilters ? 'No matching tasks' : 'No tasks yet'}
      </Text>

      <Text style={[styles.subtitle, {color: colors.textSecondary}]}>
        {hasFilters
          ? 'Try adjusting your filters or search query'
          : 'Tap the + button to create your first task'}
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: 60,
  },
  iconSpacing: {
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: fontSize.md,
    textAlign: 'center',
    lineHeight: 22,
  },
});

export default EmptyState;
