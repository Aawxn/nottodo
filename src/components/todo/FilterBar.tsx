/**
 * FilterBar — Horizontal scrollable filter chips
 *
 * Allows filtering tasks by status (All, Active, Completed, Overdue)
 * and by category. Uses GlassChip components in a horizontal scroll.
 */

import React from 'react';
import {StyleSheet, View, ScrollView, Text} from 'react-native';
import GlassChip from '../ui/GlassChip';
import Colors from '../../constants/colors';
import {fontSize, spacing} from '../../constants/theme';
import {useAppSelector} from '../../store/hooks';
import {FilterStatus, Category} from '../../types/todo';

interface FilterBarProps {
  currentStatus: FilterStatus;
  currentCategory: Category | null;
  onStatusChange: (status: FilterStatus) => void;
  onCategoryChange: (category: Category | null) => void;
}

const STATUS_OPTIONS: {label: string; value: FilterStatus}[] = [
  {label: 'All', value: FilterStatus.ALL},
  {label: 'Active', value: FilterStatus.ACTIVE},
  {label: 'Completed', value: FilterStatus.COMPLETED},
  {label: 'Overdue', value: FilterStatus.OVERDUE},
];

const CATEGORY_OPTIONS: {label: string; value: Category; color: string}[] = [
  {label: 'Work', value: Category.WORK, color: Colors.category.Work},
  {label: 'Personal', value: Category.PERSONAL, color: Colors.category.Personal},
  {label: 'Shopping', value: Category.SHOPPING, color: Colors.category.Shopping},
  {label: 'Health', value: Category.HEALTH, color: Colors.category.Health},
  {label: 'Education', value: Category.EDUCATION, color: Colors.category.Education},
  {label: 'Finance', value: Category.FINANCE, color: Colors.category.Finance},
];

const FilterBar: React.FC<FilterBarProps> = ({
  currentStatus,
  currentCategory,
  onStatusChange,
  onCategoryChange,
}) => {
  const theme = useAppSelector(state => state.ui.theme);
  const colors = Colors[theme];

  return (
    <View style={styles.container}>
      {/* Status filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {STATUS_OPTIONS.map(option => (
          <GlassChip
            key={option.value}
            label={option.label}
            selected={currentStatus === option.value}
            onPress={() => onStatusChange(option.value)}
            color={Colors.accent.cyan}
          />
        ))}
      </ScrollView>

      {/* Category filters */}
      <Text style={[styles.sectionLabel, {color: colors.textTertiary}]}>
        Categories
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        <GlassChip
          label="All"
          selected={currentCategory === null}
          onPress={() => onCategoryChange(null)}
        />
        {CATEGORY_OPTIONS.map(option => (
          <GlassChip
            key={option.value}
            label={option.label}
            selected={currentCategory === option.value}
            onPress={() =>
              onCategoryChange(
                currentCategory === option.value ? null : option.value,
              )
            }
            color={option.color}
          />
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.sm,
  },
  scrollContent: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  sectionLabel: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    marginLeft: spacing.md,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
});

export default FilterBar;
