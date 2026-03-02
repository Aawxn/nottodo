/**
 * SortSelector — Sort option pills
 *
 * Allows selecting the sort strategy for the task list.
 * Displays options as glass chips in a horizontal scroll.
 */

import React from 'react';
import {StyleSheet, View, ScrollView, Text} from 'react-native';
import GlassChip from '../ui/GlassChip';
import Colors from '../../constants/colors';
import {fontSize, spacing} from '../../constants/theme';
import {useAppSelector} from '../../store/hooks';
import {SortOption} from '../../types/todo';

interface SortSelectorProps {
  currentSort: SortOption;
  onSortChange: (sort: SortOption) => void;
}

const SORT_OPTIONS: {label: string; value: SortOption}[] = [
  {label: 'Smart', value: SortOption.SMART},
  {label: 'Deadline', value: SortOption.DEADLINE},
  {label: 'Priority', value: SortOption.PRIORITY},
  {label: 'Created', value: SortOption.CREATED},
  {label: 'A-Z', value: SortOption.ALPHABETICAL},
];

const SortSelector: React.FC<SortSelectorProps> = ({
  currentSort,
  onSortChange,
}) => {
  const theme = useAppSelector(state => state.ui.theme);
  const colors = Colors[theme];

  return (
    <View style={styles.container}>
      <Text style={[styles.label, {color: colors.textTertiary}]}>Sort by</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        {SORT_OPTIONS.map(option => (
          <GlassChip
            key={option.value}
            label={option.label}
            selected={currentSort === option.value}
            onPress={() => onSortChange(option.value)}
            color={Colors.accent.purple}
          />
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.xs,
  },
  label: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    marginLeft: spacing.md,
    marginBottom: spacing.xs,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.md,
  },
});

export default SortSelector;
