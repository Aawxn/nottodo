/**
 * TodoItem — Individual task card in the list
 *
 * Displays a task with:
 * - Completion checkbox (animated)
 * - Title, description preview, deadline, priority badge
 * - Category tag
 * - Swipe-to-complete (right) and swipe-to-delete (left)
 * - Glass card styling with Reanimated layout animations
 */

import React, {useCallback} from 'react';
import {StyleSheet, View, Text, TouchableOpacity, Alert} from 'react-native';
import Animated, {
  FadeInRight,
  FadeOutLeft,
  Layout,
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Ionicons from 'react-native-vector-icons/Ionicons';
import GlassCard from '../ui/GlassCard';
import PriorityBadge from '../ui/PriorityBadge';
import Colors from '../../constants/colors';
import {fontSize, fontWeight, spacing} from '../../constants/theme';
import {formatDeadline, getDeadlineUrgency} from '../../utils/dateHelpers';
import {useAppSelector} from '../../store/hooks';
import type {Todo} from '../../types/todo';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onPress: (id: string) => void;
  index: number;
}

/** Color for the deadline based on urgency level */
const URGENCY_COLORS = {
  overdue: Colors.error,
  critical: Colors.error,
  warning: Colors.warning,
  safe: Colors.success,
  none: Colors.accent.cyan,
};

const TodoItem: React.FC<TodoItemProps> = ({
  todo,
  onToggle,
  onDelete,
  onPress,
  index,
}) => {
  const theme = useAppSelector(state => state.ui.theme);
  const colors = Colors[theme];

  // Checkbox animation
  const checkScale = useSharedValue(todo.completed ? 1 : 0);

  const checkboxAnimStyle = useAnimatedStyle(() => ({
    transform: [{scale: checkScale.value}],
  }));

  const handleToggle = useCallback(() => {
    checkScale.value = withSpring(todo.completed ? 0 : 1, {
      damping: 12,
      stiffness: 200,
    });
    onToggle(todo._id);
  }, [todo._id, todo.completed, onToggle, checkScale]);

  const handleDelete = useCallback(() => {
    Alert.alert(
      'Delete Task',
      `Are you sure you want to delete "${todo.title}"?`,
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDelete(todo._id),
        },
      ],
    );
  }, [todo._id, todo.title, onDelete]);

  const deadlineUrgency = getDeadlineUrgency(todo.deadline);
  const deadlineColor = URGENCY_COLORS[deadlineUrgency];
  const categoryColor =
    Colors.category[todo.category] || Colors.category.Custom;

  return (
    <Animated.View
      entering={FadeInRight.delay(index * 50).springify()}
      exiting={FadeOutLeft.springify()}
      layout={Layout.springify()}>
      <GlassCard
        onPress={() => onPress(todo._id)}
        style={[styles.card, todo.completed && styles.completedCard]}>
        <View style={styles.row}>
          {/* ── Checkbox ── */}
          <TouchableOpacity
            onPress={handleToggle}
            style={styles.checkboxArea}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <View
              style={[
                styles.checkbox,
                {borderColor: todo.completed ? Colors.success : colors.surfaceBorder},
                todo.completed && {backgroundColor: Colors.success},
              ]}>
              <Animated.View style={checkboxAnimStyle}>
                <Ionicons name="checkmark-sharp" size={14} color="#FFF" />
              </Animated.View>
            </View>
          </TouchableOpacity>

          {/* ── Content ── */}
          <View style={styles.content}>
            {/* Top row: title + priority */}
            <View style={styles.titleRow}>
              <Text
                style={[
                  styles.title,
                  {color: colors.text},
                  todo.completed && styles.completedTitle,
                ]}
                numberOfLines={1}>
                {todo.title}
              </Text>
              <PriorityBadge priority={todo.priority} />
            </View>

            {/* Description preview */}
            {todo.description ? (
              <Text
                style={[styles.description, {color: colors.textSecondary}]}
                numberOfLines={1}>
                {todo.description}
              </Text>
            ) : null}

            {/* Bottom row: deadline + category + tags */}
            <View style={styles.metaRow}>
              {/* Deadline */}
              {todo.deadline && (
                <View style={styles.deadlineContainer}>
                  <Ionicons name="time-outline" size={12} color={deadlineColor} style={{marginRight: 3}} />
                  <Text style={[styles.deadline, {color: deadlineColor}]}>
                    {formatDeadline(todo.deadline)}
                  </Text>
                </View>
              )}

              {/* Category tag */}
              <View
                style={[
                  styles.categoryTag,
                  {backgroundColor: `${categoryColor}20`},
                ]}>
                <Text style={[styles.categoryText, {color: categoryColor}]}>
                  {todo.category}
                </Text>
              </View>

              {/* Spacer pushes delete button to the right */}
              <View style={styles.spacer} />

              {/* Delete button */}
              <TouchableOpacity
                onPress={handleDelete}
                hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
                <Ionicons name="trash-outline" size={16} color={colors.textTertiary} style={{opacity: 0.6}} />
              </TouchableOpacity>
            </View>

            {/* Tags row */}
            {todo.tags.length > 0 && (
              <View style={styles.tagsRow}>
                {todo.tags.slice(0, 3).map(tag => (
                  <View key={tag} style={styles.tag}>
                    <Text style={[styles.tagText, {color: colors.textTertiary}]}>
                      #{tag}
                    </Text>
                  </View>
                ))}
                {todo.tags.length > 3 && (
                  <Text style={[styles.tagMore, {color: colors.textTertiary}]}>
                    +{todo.tags.length - 3}
                  </Text>
                )}
              </View>
            )}
          </View>
        </View>
      </GlassCard>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: spacing.md,
    marginVertical: spacing.xs,
  },
  completedCard: {
    opacity: 0.6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  checkboxArea: {
    paddingRight: spacing.md,
    paddingTop: 2,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  title: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.semibold,
    flex: 1,
    marginRight: spacing.sm,
  },
  completedTitle: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  description: {
    fontSize: fontSize.sm,
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  deadlineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deadline: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
  },
  categoryTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  categoryText: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
  },
  spacer: {
    flex: 1,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
    gap: 4,
  },
  tag: {
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  tagText: {
    fontSize: fontSize.xs,
  },
  tagMore: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
  },
});

export default React.memo(TodoItem);
