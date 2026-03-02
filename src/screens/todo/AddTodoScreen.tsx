/**
 * AddTodoScreen — Create a new task
 *
 * Full-featured task creation form with:
 * - Title and description inputs
 * - Priority selector (4 glass pills)
 * - Deadline date-time picker
 * - Scheduled date-time picker
 * - Category selector (predefined chips + custom)
 * - Tags input (chip-based, add with comma/enter)
 * - Save button with validation
 *
 * Wrapped in AnimatedBackground with slide-up entrance animation.
 */

import React, {useState, useCallback} from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
} from 'react-native';
import Animated, {FadeInUp} from 'react-native-reanimated';
import DatePicker from 'react-native-date-picker';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AnimatedBackground from '../../components/ui/AnimatedBackground';
import GlassCard from '../../components/ui/GlassCard';
import GlassInput from '../../components/ui/GlassInput';
import GlassButton from '../../components/ui/GlassButton';
import GlassChip from '../../components/ui/GlassChip';
import {useTodos} from '../../hooks/useTodos';
import {validateTitle, validateDescription} from '../../utils/validators';
import {formatRelativeDate} from '../../utils/dateHelpers';
import Colors from '../../constants/colors';
import {fontSize, fontWeight, spacing, borderRadius} from '../../constants/theme';
import {useAppSelector} from '../../store/hooks';
import {Priority, Category} from '../../types/todo';

const PRIORITIES: {label: string; value: Priority; color: string}[] = [
  {label: 'Low', value: Priority.LOW, color: Colors.priority.low},
  {label: 'Medium', value: Priority.MEDIUM, color: Colors.priority.medium},
  {label: 'High', value: Priority.HIGH, color: Colors.priority.high},
  {label: 'Critical', value: Priority.CRITICAL, color: Colors.priority.critical},
];

const CATEGORIES: {label: string; value: Category}[] = [
  {label: 'Work', value: Category.WORK},
  {label: 'Personal', value: Category.PERSONAL},
  {label: 'Shopping', value: Category.SHOPPING},
  {label: 'Health', value: Category.HEALTH},
  {label: 'Education', value: Category.EDUCATION},
  {label: 'Finance', value: Category.FINANCE},
];

const AddTodoScreen: React.FC = () => {
  const theme = useAppSelector(state => state.ui.theme);
  const colors = Colors[theme];
  const {add, loading} = useTodos();

  // ── Form State ──
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>(Priority.MEDIUM);
  const [category, setCategory] = useState<Category>(Category.PERSONAL);
  const [deadline, setDeadline] = useState<Date | null>(null);
  const [dateTime, setDateTime] = useState<Date>(new Date());
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [showDeadlinePicker, setShowDeadlinePicker] = useState(false);
  const [showDateTimePicker, setShowDateTimePicker] = useState(false);

  // ── Validation ──
  const [errors, setErrors] = useState<{
    title?: string | null;
    description?: string | null;
  }>({});

  /**
   * Add a tag from the tag input field.
   * Triggered on comma, enter, or explicit add button.
   */
  const handleAddTag = useCallback(() => {
    const tag = tagInput.trim().replace(/,$/g, '');
    if (tag && !tags.includes(tag) && tags.length < 10) {
      setTags(prev => [...prev, tag]);
      setTagInput('');
    }
  }, [tagInput, tags]);

  /**
   * Remove a tag by value.
   */
  const handleRemoveTag = useCallback((tagToRemove: string) => {
    setTags(prev => prev.filter(t => t !== tagToRemove));
  }, []);

  /**
   * Validate form and submit the new task.
   */
  const handleSave = useCallback(async () => {
    const titleError = validateTitle(title);
    const descError = validateDescription(description);

    setErrors({title: titleError, description: descError});

    if (titleError || descError) {return;}

    try {
      await add({
        title: title.trim(),
        description: description.trim(),
        priority,
        deadline: deadline ? deadline.toISOString() : null,
        dateTime: dateTime.toISOString(),
        category,
        tags,
      });

      // Reset form
      setTitle('');
      setDescription('');
      setPriority(Priority.MEDIUM);
      setCategory(Category.PERSONAL);
      setDeadline(null);
      setDateTime(new Date());
      setTags([]);
      setTagInput('');

      Alert.alert('Success', 'Task created successfully!');
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Failed to create task');
    }
  }, [title, description, priority, deadline, dateTime, category, tags, add]);

  return (
    <AnimatedBackground>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          {/* ── Header ── */}
          <Animated.View
            entering={FadeInUp.delay(100).springify()}
            style={styles.header}>
            <Text style={[styles.headerTitle, {color: colors.text}]}>
              New Task
            </Text>
            <Text style={[styles.headerSubtitle, {color: colors.textSecondary}]}>
              Fill in the details for your new task
            </Text>
          </Animated.View>

          {/* ── Form Card ── */}
          <Animated.View entering={FadeInUp.delay(200).springify()}>
            <GlassCard style={styles.formCard}>
              {/* Title */}
              <GlassInput
                label="Task Title"
                value={title}
                onChangeText={text => {
                  setTitle(text);
                  if (errors.title) {setErrors(prev => ({...prev, title: null}));}
                }}
                error={errors.title}
                maxLength={100}
              />

              {/* Description */}
              <GlassInput
                label="Description (optional)"
                value={description}
                onChangeText={text => {
                  setDescription(text);
                  if (errors.description) {
                    setErrors(prev => ({...prev, description: null}));
                  }
                }}
                error={errors.description}
                multiline
                numberOfLines={3}
                maxLength={500}
              />

              {/* Priority Selector */}
              <Text style={[styles.sectionLabel, {color: colors.textSecondary}]}>
                Priority
              </Text>
              <View style={styles.priorityRow}>
                {PRIORITIES.map(p => (
                  <GlassChip
                    key={p.value}
                    label={p.label}
                    selected={priority === p.value}
                    onPress={() => setPriority(p.value)}
                    color={p.color}
                    size="md"
                  />
                ))}
              </View>

              {/* Category Selector */}
              <Text style={[styles.sectionLabel, {color: colors.textSecondary}]}>
                Category
              </Text>
              <View style={styles.categoryRow}>
                {CATEGORIES.map(c => (
                  <GlassChip
                    key={c.value}
                    label={c.label}
                    selected={category === c.value}
                    onPress={() => setCategory(c.value)}
                    color={Colors.category[c.value]}
                    size="md"
                  />
                ))}
              </View>

              {/* Scheduled Date/Time */}
              <Text style={[styles.sectionLabel, {color: colors.textSecondary}]}>
                Scheduled Date & Time
              </Text>
              <TouchableOpacity
                onPress={() => setShowDateTimePicker(true)}
                style={[
                  styles.dateButton,
                  {
                    backgroundColor: colors.inputBackground,
                    borderColor: colors.surfaceBorder,
                  },
                ]}>
                <Ionicons name="calendar-outline" size={18} color={colors.textSecondary} style={{marginRight: spacing.sm}} />
                <Text style={[styles.dateText, {color: colors.text}]}>
                  {formatRelativeDate(dateTime.toISOString())}
                </Text>
              </TouchableOpacity>

              <DatePicker
                modal
                mode="datetime"
                open={showDateTimePicker}
                date={dateTime}
                onConfirm={date => {
                  setShowDateTimePicker(false);
                  setDateTime(date);
                }}
                onCancel={() => setShowDateTimePicker(false)}
                theme={theme === 'dark' ? 'dark' : 'light'}
              />

              {/* Deadline */}
              <Text style={[styles.sectionLabel, {color: colors.textSecondary}]}>
                Deadline (optional)
              </Text>
              <View style={styles.deadlineRow}>
                <TouchableOpacity
                  onPress={() => setShowDeadlinePicker(true)}
                  style={[
                    styles.dateButton,
                    styles.deadlineButton,
                    {
                      backgroundColor: colors.inputBackground,
                      borderColor: deadline
                        ? Colors.accent.cyan
                        : colors.surfaceBorder,
                    },
                  ]}>
                  <Ionicons name="time-outline" size={18} color={deadline ? Colors.accent.cyan : colors.textSecondary} style={{marginRight: spacing.sm}} />
                  <Text style={[styles.dateText, {color: colors.text}]}>
                    {deadline
                      ? formatRelativeDate(deadline.toISOString())
                      : 'Set Deadline'}
                  </Text>
                </TouchableOpacity>

                {deadline && (
                  <TouchableOpacity
                    onPress={() => setDeadline(null)}
                    style={styles.clearDeadline}>
                    <Ionicons name="close" size={20} color={Colors.error} />
                  </TouchableOpacity>
                )}
              </View>

              <DatePicker
                modal
                mode="datetime"
                open={showDeadlinePicker}
                date={deadline || new Date()}
                minimumDate={new Date()}
                onConfirm={date => {
                  setShowDeadlinePicker(false);
                  setDeadline(date);
                }}
                onCancel={() => setShowDeadlinePicker(false)}
                theme={theme === 'dark' ? 'dark' : 'light'}
              />

              {/* Tags */}
              <Text style={[styles.sectionLabel, {color: colors.textSecondary}]}>
                Tags (optional)
              </Text>
              <View style={styles.tagsContainer}>
                {tags.map(tag => (
                  <TouchableOpacity
                    key={tag}
                    onPress={() => handleRemoveTag(tag)}
                    style={[
                      styles.tagChip,
                      {backgroundColor: `${Colors.accent.purple}30`},
                    ]}>
                    <Text style={styles.tagChipText}>#{tag} ×</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <GlassInput
                label="Add tag (press comma to add)"
                value={tagInput}
                onChangeText={text => {
                  if (text.includes(',')) {
                    setTagInput(text);
                    setTimeout(handleAddTag, 0);
                  } else {
                    setTagInput(text);
                  }
                }}
                onSubmitEditing={handleAddTag}
              />

              {/* Save Button */}
              <GlassButton
                title="Create Task"
                onPress={handleSave}
                loading={loading}
                style={styles.saveButton}
              />
            </GlassCard>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </AnimatedBackground>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 120,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  headerTitle: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.heavy,
  },
  headerSubtitle: {
    fontSize: fontSize.sm,
    marginTop: spacing.xs,
  },
  formCard: {
    marginHorizontal: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
  },
  sectionLabel: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
  },
  priorityRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.sm,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.sm,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    marginBottom: spacing.sm,
  },
  dateText: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
  },
  deadlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deadlineButton: {
    flex: 1,
  },
  clearDeadline: {
    padding: spacing.md,
    marginLeft: spacing.sm,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: spacing.xs,
  },
  tagChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: borderRadius.full,
    marginRight: 6,
    marginBottom: 6,
  },
  tagChipText: {
    color: Colors.accent.purple,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.semibold,
  },
  saveButton: {
    marginTop: spacing.lg,
  },
});

export default AddTodoScreen;
