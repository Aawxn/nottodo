/**
 * TodoDetailScreen — Full task detail view
 *
 * Modal screen showing complete task details with:
 * - Full title and description
 * - Priority badge, category, and tags
 * - Formatted deadline with urgency color-coding
 * - Toggle completion button (animated)
 * - Edit mode for inline editing
 * - Delete button with confirmation
 * - Glass card styling with gradient header
 */

import React, {useState, useCallback, useMemo} from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import Animated, {FadeInUp, FadeInDown} from 'react-native-reanimated';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AnimatedBackground from '../../components/ui/AnimatedBackground';
import GlassCard from '../../components/ui/GlassCard';
import GlassButton from '../../components/ui/GlassButton';
import GlassInput from '../../components/ui/GlassInput';
import GlassChip from '../../components/ui/GlassChip';
import PriorityBadge from '../../components/ui/PriorityBadge';
import {useTodos} from '../../hooks/useTodos';
import {
  formatFullDate,
  formatDeadline,
  getDeadlineUrgency,
  formatRelativeDate,
} from '../../utils/dateHelpers';
import Colors from '../../constants/colors';
import {fontSize, fontWeight, spacing, borderRadius} from '../../constants/theme';
import {useAppSelector} from '../../store/hooks';
import type {RootStackParamList} from '../../types/navigation';
import {Priority, Category} from '../../types/todo';

type DetailRoute = RouteProp<RootStackParamList, 'TodoDetail'>;

const URGENCY_COLORS = {
  overdue: Colors.error,
  critical: Colors.error,
  warning: Colors.warning,
  safe: Colors.success,
  none: Colors.accent.cyan,
};

const TodoDetailScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<DetailRoute>();
  const {todoId} = route.params;
  const theme = useAppSelector(state => state.ui.theme);
  const colors = Colors[theme];

  // Get the todo from the store
  const allTodos = useAppSelector(state => state.todos.todos);
  const todo = useMemo(
    () => allTodos.find(t => t._id === todoId),
    [allTodos, todoId],
  );

  const {toggle, remove, update} = useTodos();

  // Edit mode state
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo?.title || '');
  const [editDescription, setEditDescription] = useState(
    todo?.description || '',
  );

  if (!todo) {
    return (
      <AnimatedBackground>
        <View style={styles.notFound}>
          <Text style={[styles.notFoundText, {color: colors.text}]}>
            Task not found
          </Text>
          <GlassButton
            title="Go Back"
            onPress={() => navigation.goBack()}
            variant="outline"
          />
        </View>
      </AnimatedBackground>
    );
  }

  const deadlineUrgency = getDeadlineUrgency(todo.deadline);
  const deadlineColor = URGENCY_COLORS[deadlineUrgency];
  const categoryColor =
    Colors.category[todo.category] || Colors.category.Custom;

  // ── Handlers ──
  const handleToggle = useCallback(async () => {
    try {
      await toggle(todo._id);
    } catch (err) {
      Alert.alert('Error', 'Failed to update task status');
    }
  }, [todo._id, toggle]);

  const handleDelete = useCallback(() => {
    Alert.alert(
      'Delete Task',
      'This action cannot be undone. Are you sure?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await remove(todo._id);
              navigation.goBack();
            } catch (err) {
              Alert.alert('Error', 'Failed to delete task');
            }
          },
        },
      ],
    );
  }, [todo._id, remove, navigation]);

  const handleSaveEdit = useCallback(async () => {
    try {
      await update(todo._id, {
        title: editTitle.trim(),
        description: editDescription.trim(),
      });
      setIsEditing(false);
    } catch (err) {
      Alert.alert('Error', 'Failed to update task');
    }
  }, [todo._id, editTitle, editDescription, update]);

  return (
    <AnimatedBackground>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* ── Close button ── */}
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.closeButton}>
          <Ionicons name="close" size={24} color={colors.textSecondary} />
        </TouchableOpacity>

        {/* ── Header with gradient accent ── */}
        <Animated.View entering={FadeInUp.delay(100).springify()}>
          <GlassCard style={styles.headerCard} borderGlow>
            <View
              style={[styles.headerGradient, {backgroundColor: `${categoryColor}18`}]}
            />

            <View style={styles.headerContent}>
              {/* Completion status */}
              <View style={styles.statusRow}>
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor: todo.completed
                        ? Colors.success
                        : Colors.warning,
                    },
                  ]}
                />
                <Text style={[styles.statusText, {color: colors.textSecondary}]}>
                  {todo.completed ? 'Completed' : 'In Progress'}
                </Text>
              </View>

              {/* Title */}
              {isEditing ? (
                <GlassInput
                  label="Title"
                  value={editTitle}
                  onChangeText={setEditTitle}
                />
              ) : (
                <Text
                  style={[
                    styles.title,
                    {color: colors.text},
                    todo.completed && styles.completedTitle,
                  ]}>
                  {todo.title}
                </Text>
              )}

              {/* Priority + Category row */}
              <View style={styles.badgeRow}>
                <PriorityBadge priority={todo.priority} size="md" />
                <View
                  style={[
                    styles.categoryBadge,
                    {backgroundColor: `${categoryColor}20`},
                  ]}>
                  <Text style={[styles.categoryText, {color: categoryColor}]}>
                    {todo.category}
                  </Text>
                </View>
              </View>
            </View>
          </GlassCard>
        </Animated.View>

        {/* ── Details Card ── */}
        <Animated.View entering={FadeInUp.delay(200).springify()}>
          <GlassCard style={styles.detailsCard}>
            {/* Description */}
            <Text style={[styles.sectionLabel, {color: colors.textSecondary}]}>
              Description
            </Text>
            {isEditing ? (
              <GlassInput
                label="Description"
                value={editDescription}
                onChangeText={setEditDescription}
                multiline
                numberOfLines={4}
              />
            ) : (
              <Text style={[styles.descriptionText, {color: colors.text}]}>
                {todo.description || 'No description provided'}
              </Text>
            )}

            {/* Scheduled Date/Time */}
            <Text style={[styles.sectionLabel, {color: colors.textSecondary}]}>
              Scheduled
            </Text>
            <View style={styles.detailRow}>
              <Ionicons name="calendar-outline" size={18} color={colors.textSecondary} style={{marginTop: 2}} />
              <Text style={[styles.detailValue, {color: colors.text}]}>
                {formatFullDate(todo.dateTime)}
              </Text>
            </View>

            {/* Deadline */}
            {todo.deadline && (
              <>
                <Text
                  style={[styles.sectionLabel, {color: colors.textSecondary}]}>
                  Deadline
                </Text>
                <View style={styles.detailRow}>
                  <Ionicons name="time-outline" size={18} color={deadlineColor} style={{marginTop: 2}} />
                  <View>
                    <Text style={[styles.detailValue, {color: deadlineColor}]}>
                      {formatDeadline(todo.deadline)}
                    </Text>
                    <Text
                      style={[styles.detailSub, {color: colors.textTertiary}]}>
                      {formatFullDate(todo.deadline)}
                    </Text>
                  </View>
                </View>
              </>
            )}

            {/* Completed At */}
            {todo.completedAt && (
              <>
                <Text
                  style={[styles.sectionLabel, {color: colors.textSecondary}]}>
                  Completed
                </Text>
                <View style={styles.detailRow}>
                  <Ionicons name="checkmark-circle" size={18} color={Colors.success} style={{marginTop: 2}} />
                  <Text style={[styles.detailValue, {color: Colors.success}]}>
                    {formatFullDate(todo.completedAt)}
                  </Text>
                </View>
              </>
            )}

            {/* Tags */}
            {todo.tags.length > 0 && (
              <>
                <Text
                  style={[styles.sectionLabel, {color: colors.textSecondary}]}>
                  Tags
                </Text>
                <View style={styles.tagsRow}>
                  {todo.tags.map(tag => (
                    <View
                      key={tag}
                      style={[
                        styles.tagChip,
                        {backgroundColor: `${Colors.accent.purple}20`},
                      ]}>
                      <Text style={styles.tagText}>#{tag}</Text>
                    </View>
                  ))}
                </View>
              </>
            )}

            {/* Created / Updated timestamps */}
            <View style={styles.timestampsRow}>
              <Text style={[styles.timestamp, {color: colors.textTertiary}]}>
                Created {formatRelativeDate(todo.createdAt)}
              </Text>
              <Text style={[styles.timestamp, {color: colors.textTertiary}]}>
                Updated {formatRelativeDate(todo.updatedAt)}
              </Text>
            </View>
          </GlassCard>
        </Animated.View>

        {/* ── Action Buttons ── */}
        <Animated.View
          entering={FadeInDown.delay(300).springify()}
          style={styles.actionsContainer}>
          {isEditing ? (
            <View style={styles.editActions}>
              <GlassButton
                title="Save Changes"
                onPress={handleSaveEdit}
                style={styles.actionButton}
              />
              <GlassButton
                title="Cancel"
                onPress={() => {
                  setIsEditing(false);
                  setEditTitle(todo.title);
                  setEditDescription(todo.description);
                }}
                variant="outline"
                style={styles.actionButton}
              />
            </View>
          ) : (
            <>
              {/* Toggle completion */}
              <GlassButton
                title={todo.completed ? 'Mark as Active' : 'Mark as Complete'}
                onPress={handleToggle}
                gradientColors={
                  todo.completed
                    ? [Colors.accent.amber, Colors.accent.pink]
                    : [Colors.success, Colors.accent.cyan]
                }
                style={styles.actionButton}
              />

              {/* Edit */}
              <GlassButton
                title="Edit Task"
                onPress={() => setIsEditing(true)}
                variant="outline"
                style={styles.actionButton}
              />

              {/* Delete */}
              <GlassButton
                title="Delete Task"
                onPress={handleDelete}
                variant="danger"
                style={styles.actionButton}
              />
            </>
          )}
        </Animated.View>
      </ScrollView>
    </AnimatedBackground>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 40,
    paddingHorizontal: spacing.md,
  },
  closeButton: {
    alignSelf: 'flex-end',
    padding: spacing.sm,
    marginBottom: spacing.sm,
  },
  headerCard: {
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  headerGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  headerContent: {
    position: 'relative',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.sm,
  },
  statusText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.heavy,
    marginBottom: spacing.md,
    lineHeight: 30,
  },
  completedTitle: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  categoryBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
  },
  categoryText: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
  },
  detailsCard: {
    marginBottom: spacing.md,
  },
  sectionLabel: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  descriptionText: {
    fontSize: fontSize.md,
    lineHeight: 24,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  detailValue: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
  },
  detailSub: {
    fontSize: fontSize.xs,
    marginTop: 2,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tagChip: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
  },
  tagText: {
    color: Colors.accent.purple,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
  },
  timestampsRow: {
    marginTop: spacing.lg,
    gap: 4,
  },
  timestamp: {
    fontSize: fontSize.xs,
  },
  actionsContainer: {
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  editActions: {
    gap: spacing.sm,
  },
  actionButton: {
    marginBottom: 0,
  },
  notFound: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.lg,
  },
  notFoundText: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
  },
});

export default TodoDetailScreen;
