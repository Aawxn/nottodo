/**
 * Todo API — Backend todo CRUD endpoints
 *
 * All todo-related HTTP calls are centralized here.
 * Each function maps to a NestJS controller endpoint.
 */

import axiosInstance from './axiosInstance';
import type {Todo, CreateTodoPayload, UpdateTodoPayload} from '../types/todo';

export const todoApi = {
  /**
   * Fetch all todos for the authenticated user.
   * GET /todos
   */
  getAll: async (): Promise<Todo[]> => {
    const response = await axiosInstance.get<Todo[]>('/todos');
    return response.data;
  },

  /**
   * Fetch a single todo by ID.
   * GET /todos/:id
   */
  getById: async (id: string): Promise<Todo> => {
    const response = await axiosInstance.get<Todo>(`/todos/${id}`);
    return response.data;
  },

  /**
   * Create a new todo.
   * POST /todos
   */
  create: async (payload: CreateTodoPayload): Promise<Todo> => {
    const response = await axiosInstance.post<Todo>('/todos', payload);
    return response.data;
  },

  /**
   * Update an existing todo (partial update).
   * PATCH /todos/:id
   */
  update: async (id: string, payload: UpdateTodoPayload): Promise<Todo> => {
    const response = await axiosInstance.patch<Todo>(`/todos/${id}`, payload);
    return response.data;
  },

  /**
   * Toggle the completed status of a todo.
   * PATCH /todos/:id/toggle
   */
  toggle: async (id: string): Promise<Todo> => {
    const response = await axiosInstance.patch<Todo>(`/todos/${id}/toggle`);
    return response.data;
  },

  /**
   * Delete a todo permanently.
   * DELETE /todos/:id
   */
  delete: async (id: string): Promise<void> => {
    await axiosInstance.delete(`/todos/${id}`);
  },
};
