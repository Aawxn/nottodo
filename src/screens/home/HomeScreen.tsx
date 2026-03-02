/**
 * HomeScreen — Main task list view
 *
 * The primary screen of the app. Displays:
 * - Personalized greeting with user name
 * - Task statistics dashboard card
 * - Search bar with debounced filtering
 * - Filter bar (status + category chips)
 * - Sort selector
 * - Scrollable task list with pull-to-refresh
 * - Empty state when no tasks match
 *
 * All wrapped in the AnimatedBackground for the Liquid Glass effect.
 */

import React, {useEffect, useCallback, useMemo} from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  RefreshControl,
  Platform,
} from 'react-native';
import Animated, {FadeInDown} from 'react-native-reanimated';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import AnimatedBackground from '../../components/ui/AnimatedBackground';
import TaskStats from '../../components/todo/TaskStats';
import SearchBar from '../../components/todo/SearchBar';
import FilterBar from '../../components/todo/FilterBar';
import SortSelector from '../../components/todo/SortSelector';
import TodoItem from '../../components/todo/TodoItem';
import EmptyState from '../../components/todo/EmptyState';
import {useTodos} from '../../hooks/useTodos';
import {useAuth} from '../../hooks/useAuth';
import {getGreeting} from '../../utils/dateHelpers';
import Colors from '../../constants/colors';
import {fontSize, fontWeight, spacing} from '../../constants/theme';
import {useAppSelector} from '../../store/hooks';
import type {RootStackParamList} from '../../types/navigation';
import type {Todo, FilterStatus, Category, SortOption} from '../../types/todo';

type HomeNav = NativeStackNavigationProp<RootStackParamList, 'MainTabs'>;

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<HomeNav>();
  const theme = useAppSelector(state => state.ui.theme);
  const colors = Colors[theme];
  const {user} = useAuth();
  const {
    todos,
    stats,
    loading,
    refreshing,
    filters,
    sortBy,
    fetch,
    toggle,
    remove,
    setFilters,
    setSortBy,
  } = useTodos();

  // Fetch tasks on mount
  useEffect(() => {
    fetch();
  }, [fetch]);

  // ── Handlers ──
  const handleSearch = useCallback(
    (query: string) => {
      setFilters({searchQuery: query});
    },
    [setFilters],
  );

  const handleStatusFilter = useCallback(
    (status: FilterStatus) => {
      setFilters({status});
    },
    [setFilters],
  );

  const handleCategoryFilter = useCallback(
    (category: Category | null) => {
      setFilters({category});
    },
    [setFilters],
  );

  const handleSortChange = useCallback(
    (sort: SortOption) => {
      setSortBy(sort);
    },
    [setSortBy],
  );

  const handleToggle = useCallback(
    (id: string) => {
      toggle(id);
    },
    [toggle],
  );

  const handleDelete = useCallback(
    (id: string) => {
      remove(id);
    },
    [remove],
  );

  const handlePress = useCallback(
    (todoId: string) => {
      navigation.navigate('TodoDetail', {todoId});
    },
    [navigation],
  );

  // Check if any filters are active
  const hasActiveFilters =
    filters.status !== 'all' ||
    filters.category !== null ||
    filters.searchQuery.trim() !== '';

  // ── Render item for FlatList ──
  const renderItem = useCallback(
    ({item, index}: {item: Todo; index: number}) => (
      <TodoItem
        todo={item}
        index={index}
        onToggle={handleToggle}
        onDelete={handleDelete}
        onPress={handlePress}
      />
    ),
    [handleToggle, handleDelete, handlePress],
  );

  const keyExtractor = useCallback((item: Todo) => item._id, []);

  // ── List Header (greeting + stats + filters) ──
  const ListHeader = useMemo(() => (
    <View>
      {/* Greeting */}
      <Animated.View
        entering={FadeInDown.delay(100).springify()}
        style={styles.greetingContainer}>
        <Text style={[styles.greeting, {color: colors.textSecondary}]}>
          {getGreeting()},
        </Text>
        <Text style={[styles.userName, {color: colors.text}]}>
          {user?.displayName || 'there'}
        </Text>
      </Animated.View>

      {/* Task Statistics Dashboard */}
      <TaskStats
        total={stats.total}
        completed={stats.completed}
        overdue={stats.overdue}
        dueToday={stats.dueToday}
      />

      {/* Search */}
      <SearchBar onSearch={handleSearch} />

      {/* Filters */}
      <FilterBar
        currentStatus={filters.status}
        currentCategory={filters.category}
        onStatusChange={handleStatusFilter}
        onCategoryChange={handleCategoryFilter}
      />

      {/* Sort */}
      <SortSelector currentSort={sortBy} onSortChange={handleSortChange} />

      {/* Task count */}
      <View style={styles.taskCountRow}>
        <Text style={[styles.taskCount, {color: colors.textSecondary}]}>
          {todos.length} task{todos.length !== 1 ? 's' : ''}
          {hasActiveFilters ? ' (filtered)' : ''}
        </Text>
      </View>
    </View>
  ), [colors, user, stats, handleSearch, filters, handleStatusFilter, handleCategoryFilter, sortBy, handleSortChange, todos.length, hasActiveFilters]);

  return (
    <AnimatedBackground>
      <View style={styles.container}>
        <FlatList
          data={todos}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          ListHeaderComponent={ListHeader}
          ListEmptyComponent={
            !loading ? <EmptyState hasFilters={hasActiveFilters} /> : null
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={fetch}
              tintColor={Colors.accent.cyan}
              colors={[Colors.accent.cyan]}
            />
          }
          // Performance optimizations
          removeClippedSubviews={Platform.OS === 'android'}
          maxToRenderPerBatch={10}
          windowSize={10}
        />
      </View>
    </AnimatedBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
  },
  listContent: {
    paddingBottom: 100, // Space for tab bar
  },
  greetingContainer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  greeting: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.medium,
  },
  userName: {
    fontSize: fontSize.xxl,
    fontWeight: fontWeight.heavy,
  },
  taskCountRow: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  taskCount: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
  },
});

export default HomeScreen;
