/**
 * Todo Slice — Redux Toolkit
 *
 * Manages the todo list state: items, filters, sort order, loading & errors.
 * Contains async thunks for all CRUD operations against the NestJS backend.
 * Also provides client-side filtering and the smart sorting algorithm.
 */

import {createSlice, createAsyncThunk, PayloadAction, createSelector} from '@reduxjs/toolkit';
import {todoApi} from '../../api/todoApi';
import {smartSort} from '../../utils/sorting';
import type {
  Todo,
  CreateTodoPayload,
  UpdateTodoPayload,
  TodoFilters,
  SortOption,
  FilterStatus,
} from '../../types/todo';

// ─── State Shape ─────────────────────────────────────────
interface TodoState {
  todos: Todo[];
  filters: TodoFilters;
  sortBy: SortOption;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
}

const initialFilters: TodoFilters = {
  status: 'all' as FilterStatus,
  category: null,
  priority: null,
  searchQuery: '',
};

const initialState: TodoState = {
  todos: [],
  filters: initialFilters,
  sortBy: 'smart' as SortOption,
  loading: false,
  refreshing: false,
  error: null,
};

// ─── Async Thunks ────────────────────────────────────────

/** Fetch all todos for the authenticated user */
export const fetchTodos = createAsyncThunk(
  'todos/fetchAll',
  async (_, {rejectWithValue}) => {
    try {
      const todos = await todoApi.getAll();
      return todos;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch tasks');
    }
  },
);

/** Create a new todo */
export const addTodo = createAsyncThunk(
  'todos/add',
  async (payload: CreateTodoPayload, {rejectWithValue}) => {
    try {
      const todo = await todoApi.create(payload);
      return todo;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create task');
    }
  },
);

/** Update an existing todo */
export const updateTodo = createAsyncThunk(
  'todos/update',
  async (
    {id, payload}: {id: string; payload: UpdateTodoPayload},
    {rejectWithValue},
  ) => {
    try {
      const todo = await todoApi.update(id, payload);
      return todo;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update task');
    }
  },
);

/** Toggle the completed status of a todo */
export const toggleTodo = createAsyncThunk(
  'todos/toggle',
  async (id: string, {rejectWithValue}) => {
    try {
      const todo = await todoApi.toggle(id);
      return todo;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to toggle task');
    }
  },
);

/** Delete a todo permanently */
export const deleteTodo = createAsyncThunk(
  'todos/delete',
  async (id: string, {rejectWithValue}) => {
    try {
      await todoApi.delete(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete task');
    }
  },
);

// ─── Slice ───────────────────────────────────────────────
const todoSlice = createSlice({
  name: 'todos',
  initialState,
  reducers: {
    /** Update the filter state for the task list view */
    setFilters(state, action: PayloadAction<Partial<TodoFilters>>) {
      state.filters = {...state.filters, ...action.payload};
    },
    /** Reset all filters to default */
    resetFilters(state) {
      state.filters = initialFilters;
    },
    /** Change the sort option */
    setSortBy(state, action: PayloadAction<SortOption>) {
      state.sortBy = action.payload;
    },
    /** Clear error message */
    clearTodoError(state) {
      state.error = null;
    },
  },
  extraReducers: builder => {
    // ── Fetch All ──
    builder.addCase(fetchTodos.pending, (state, action) => {
      // Differentiate between initial load and pull-to-refresh
      if (state.todos.length === 0) {
        state.loading = true;
      } else {
        state.refreshing = true;
      }
      state.error = null;
    });
    builder.addCase(fetchTodos.fulfilled, (state, action) => {
      state.loading = false;
      state.refreshing = false;
      state.todos = action.payload;
    });
    builder.addCase(fetchTodos.rejected, (state, action) => {
      state.loading = false;
      state.refreshing = false;
      state.error = action.payload as string;
    });

    // ── Add ──
    builder.addCase(addTodo.pending, state => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(addTodo.fulfilled, (state, action) => {
      state.loading = false;
      state.todos.unshift(action.payload); // Add to beginning
    });
    builder.addCase(addTodo.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // ── Update ──
    builder.addCase(updateTodo.fulfilled, (state, action) => {
      const index = state.todos.findIndex(t => t._id === action.payload._id);
      if (index !== -1) {
        state.todos[index] = action.payload;
      }
    });

    // ── Toggle ──
    builder.addCase(toggleTodo.fulfilled, (state, action) => {
      const index = state.todos.findIndex(t => t._id === action.payload._id);
      if (index !== -1) {
        state.todos[index] = action.payload;
      }
    });

    // ── Delete ──
    builder.addCase(deleteTodo.fulfilled, (state, action) => {
      state.todos = state.todos.filter(t => t._id !== action.payload);
    });
  },
});

// ─── Selectors ───────────────────────────────────────────

/**
 * Selector: Returns filtered & sorted todos based on current filters and sort option (memoized).
 */
export const selectFilteredTodos = createSelector(
  [
    (state: {todos: TodoState}) => state.todos.todos,
    (state: {todos: TodoState}) => state.todos.filters,
    (state: {todos: TodoState}) => state.todos.sortBy,
  ],
  (todos, filters, sortBy): Todo[] => {
    let result = [...todos];

    // Filter by completion status
    if (filters.status === 'active') {
      result = result.filter(t => !t.completed);
    } else if (filters.status === 'completed') {
      result = result.filter(t => t.completed);
    } else if (filters.status === 'overdue') {
      const now = new Date().toISOString();
      result = result.filter(t => !t.completed && t.deadline && t.deadline < now);
    }

    // Filter by category
    if (filters.category) {
      result = result.filter(t => t.category === filters.category);
    }

    // Filter by priority
    if (filters.priority) {
      result = result.filter(t => t.priority === filters.priority);
    }

    // Filter by search query (title or description)
    if (filters.searchQuery.trim()) {
      const q = filters.searchQuery.toLowerCase().trim();
      result = result.filter(
        t =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.tags.some(tag => tag.toLowerCase().includes(q)),
      );
    }

    // Apply sorting
    return smartSort(result, sortBy);
  },
);

/** Selector: Task statistics for the dashboard card (memoized) */
export const selectTaskStats = createSelector(
  [(state: {todos: TodoState}) => state.todos.todos],
  (todos) => {
    const now = new Date().toISOString();
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    const overdue = todos.filter(
      t => !t.completed && t.deadline && t.deadline < now,
    ).length;
    const dueToday = todos.filter(t => {
      if (t.completed || !t.deadline) {return false;}
      const deadline = new Date(t.deadline);
      const today = new Date();
      return (
        deadline.getDate() === today.getDate() &&
        deadline.getMonth() === today.getMonth() &&
        deadline.getFullYear() === today.getFullYear()
      );
    }).length;

    return {total, completed, overdue, dueToday, active: total - completed};
  },
);

export const {setFilters, resetFilters, setSortBy, clearTodoError} =
  todoSlice.actions;
export default todoSlice.reducer;
