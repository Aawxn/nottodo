/**
 * useTodos Hook
 *
 * Convenience hook that encapsulates todo CRUD operations,
 * filtering, sorting, and statistics. Components use this
 * instead of directly accessing the Redux todo slice.
 */

import {useCallback} from 'react';
import {useAppDispatch, useAppSelector} from '../store/hooks';
import {
  fetchTodos,
  addTodo,
  updateTodo,
  toggleTodo,
  deleteTodo,
  setFilters,
  resetFilters,
  setSortBy,
  clearTodoError,
  selectFilteredTodos,
  selectTaskStats,
} from '../store/slices/todoSlice';
import {
  scheduleDeadlineReminders,
  cancelDeadlineReminders,
} from '../utils/notifications';
import type {
  CreateTodoPayload,
  UpdateTodoPayload,
  TodoFilters,
  SortOption,
} from '../types/todo';

export function useTodos() {
  const dispatch = useAppDispatch();
  const {loading, refreshing, error, sortBy, filters} = useAppSelector(
    state => state.todos,
  );
  const filteredTodos = useAppSelector(selectFilteredTodos);
  const stats = useAppSelector(selectTaskStats);

  const handleFetch = useCallback(() => {
    dispatch(fetchTodos());
  }, [dispatch]);

  const handleAdd = useCallback(
    async (payload: CreateTodoPayload) => {
      const result = await dispatch(addTodo(payload)).unwrap();
      // Schedule notifications if task has a deadline
      if (result.deadline) {
        scheduleDeadlineReminders(result).catch(() => {});
      }
      return result;
    },
    [dispatch],
  );

  const handleUpdate = useCallback(
    async (id: string, payload: UpdateTodoPayload) => {
      const result = await dispatch(updateTodo({id, payload})).unwrap();
      // Re-schedule notifications if deadline changed
      await cancelDeadlineReminders(id);
      if (result.deadline && !result.completed) {
        scheduleDeadlineReminders(result).catch(() => {});
      }
      return result;
    },
    [dispatch],
  );

  const handleToggle = useCallback(
    async (id: string) => {
      const result = await dispatch(toggleTodo(id)).unwrap();
      // Cancel notifications if completed, re-schedule if uncompleted
      if (result.completed) {
        cancelDeadlineReminders(id).catch(() => {});
      } else if (result.deadline) {
        scheduleDeadlineReminders(result).catch(() => {});
      }
      return result;
    },
    [dispatch],
  );

  const handleDelete = useCallback(
    async (id: string) => {
      await dispatch(deleteTodo(id)).unwrap();
      cancelDeadlineReminders(id).catch(() => {});
    },
    [dispatch],
  );

  const handleSetFilters = useCallback(
    (newFilters: Partial<TodoFilters>) => {
      dispatch(setFilters(newFilters));
    },
    [dispatch],
  );

  const handleResetFilters = useCallback(() => {
    dispatch(resetFilters());
  }, [dispatch]);

  const handleSetSort = useCallback(
    (sort: SortOption) => {
      dispatch(setSortBy(sort));
    },
    [dispatch],
  );

  const handleClearError = useCallback(() => {
    dispatch(clearTodoError());
  }, [dispatch]);

  return {
    todos: filteredTodos,
    stats,
    loading,
    refreshing,
    error,
    sortBy,
    filters,
    fetch: handleFetch,
    add: handleAdd,
    update: handleUpdate,
    toggle: handleToggle,
    remove: handleDelete,
    setFilters: handleSetFilters,
    resetFilters: handleResetFilters,
    setSortBy: handleSetSort,
    clearError: handleClearError,
  };
}
