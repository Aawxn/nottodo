/**
 * Todo type definitions
 * Defines the shape of a Todo item and related enums used throughout the app.
 */

/** Priority levels for tasks — maps to urgency weighting in smart sort */
export enum Priority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

/** Predefined task categories */
export enum Category {
  WORK = 'Work',
  PERSONAL = 'Personal',
  SHOPPING = 'Shopping',
  HEALTH = 'Health',
  EDUCATION = 'Education',
  FINANCE = 'Finance',
  CUSTOM = 'Custom',
}

/** Sort options for the task list */
export enum SortOption {
  SMART = 'smart',
  DEADLINE = 'deadline',
  PRIORITY = 'priority',
  CREATED = 'created',
  ALPHABETICAL = 'alphabetical',
}

/** Filter options for task completion status */
export enum FilterStatus {
  ALL = 'all',
  ACTIVE = 'active',
  COMPLETED = 'completed',
  OVERDUE = 'overdue',
}

/** Core Todo interface — matches the backend MongoDB schema */
export interface Todo {
  _id: string;
  userId: string;
  title: string;
  description: string;
  priority: Priority;
  deadline: string | null; // ISO date string
  dateTime: string; // ISO date string — scheduled time
  completed: boolean;
  completedAt: string | null; // ISO date string
  category: Category;
  tags: string[];
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}

/** Payload for creating a new todo */
export interface CreateTodoPayload {
  title: string;
  description: string;
  priority: Priority;
  deadline: string | null;
  dateTime: string;
  category: Category;
  tags: string[];
}

/** Payload for updating an existing todo (all fields optional) */
export interface UpdateTodoPayload {
  title?: string;
  description?: string;
  priority?: Priority;
  deadline?: string | null;
  dateTime?: string;
  completed?: boolean;
  category?: Category;
  tags?: string[];
}

/** Filters applied to the task list view */
export interface TodoFilters {
  status: FilterStatus;
  category: Category | null;
  priority: Priority | null;
  searchQuery: string;
}

/** Query params sent to the backend GET /todos endpoint */
export interface TodoQueryParams {
  completed?: boolean;
  category?: string;
  priority?: string;
  sortBy?: SortOption;
  order?: 'asc' | 'desc';
  search?: string;
}
