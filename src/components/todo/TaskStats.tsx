/**
 * TaskStats — Dashboard card showing task statistics
 *
 * Displays: total tasks, completed count, overdue count, due today count.
 * Uses glass card styling with color-coded stat values.
 */

import React from 'react';
import {StyleSheet, View, Text} from 'react-native';
import GlassCard from '../ui/GlassCard';
import Colors from '../../constants/colors';
import {fontSize, fontWeight, spacing} from '../../constants/theme';
import {useAppSelector} from '../../store/hooks';

interface TaskStatsProps {
  total: number;
  completed: number;
  overdue: number;
  dueToday: number;
}

interface StatItemProps {
  value: number;
  label: string;
  color: string;
}

const StatItem: React.FC<StatItemProps & {labelColor: string}> = ({value, label, color, labelColor}) => (
  <View style={styles.statItem}>
    <Text style={[styles.statValue, {color}]}>{value}</Text>
    <Text style={[styles.statLabel, {color: labelColor}]}>{label}</Text>
  </View>
);

const TaskStats: React.FC<TaskStatsProps> = ({
  total,
  completed,
  overdue,
  dueToday,
}) => {
  const theme = useAppSelector(state => state.ui.theme);
  const colors = Colors[theme];

  // Calculate completion percentage for the progress indicator
  const completionPercent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <GlassCard style={styles.card} borderGlow>
      {/* Progress summary */}
      <View style={styles.progressRow}>
        <View>
          <Text style={[styles.progressPercent, {color: Colors.accent.cyan}]}>
            {completionPercent}%
          </Text>
          <Text style={[styles.progressLabel, {color: colors.textSecondary}]}>
            Complete
          </Text>
        </View>

        {/* Progress bar */}
        <View style={[styles.progressBarBg, {backgroundColor: colors.surface}]}>
          <View
            style={[
              styles.progressBarFill,
              {
                width: `${completionPercent}%`,
                backgroundColor: Colors.accent.cyan,
              },
            ]}
          />
        </View>
      </View>

      {/* Stats grid */}
      <View style={styles.statsRow}>
        <StatItem value={total} label="Total" color={Colors.accent.cyan} labelColor={colors.textSecondary} />
        <StatItem value={completed} label="Done" color={Colors.success} labelColor={colors.textSecondary} />
        <StatItem value={overdue} label="Overdue" color={Colors.error} labelColor={colors.textSecondary} />
        <StatItem value={dueToday} label="Today" color={Colors.warning} labelColor={colors.textSecondary} />
      </View>
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: spacing.md,
    marginVertical: spacing.sm,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  progressPercent: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.heavy,
  },
  progressLabel: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
  },
  progressBarBg: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
  },
  statLabel: {
    fontSize: fontSize.xs,
    marginTop: 2,
  },
});

export default TaskStats;
