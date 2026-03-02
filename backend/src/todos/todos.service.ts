/**
 * Todos Service — Business logic for task management
 *
 * Handles CRUD operations, toggle completion,
 * and smart sorting on the server side.
 */

import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Todo, TodoDocument, Priority } from './todo.schema';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';

@Injectable()
export class TodosService {
  constructor(
    @InjectModel(Todo.name) private todoModel: Model<TodoDocument>,
  ) {}

  /**
   * Create a new task for the authenticated user
   */
  async create(userId: string, dto: CreateTodoDto): Promise<TodoDocument> {
    const todo = new this.todoModel({
      ...dto,
      userId: new Types.ObjectId(userId),
      dateTime: new Date(dto.dateTime),
      deadline: dto.deadline ? new Date(dto.deadline) : null,
    });
    return todo.save();
  }

  /**
   * Get all tasks for a user, sorted by smart algorithm
   */
  async findAll(userId: string): Promise<TodoDocument[]> {
    const todos = await this.todoModel
      .find({ userId: new Types.ObjectId(userId) })
      .sort({ completed: 1, createdAt: -1 })
      .exec();

    // Apply smart sort: active tasks first, then completed
    const active = todos.filter((t) => !t.completed);
    const completed = todos.filter((t) => t.completed);

    // Smart sort for active tasks
    const sortedActive = active.sort((a, b) => {
      const scoreA = this.calculateSmartScore(a);
      const scoreB = this.calculateSmartScore(b);
      return scoreB - scoreA; // Higher score = higher priority
    });

    return [...sortedActive, ...completed];
  }

  /**
   * Get a single task by ID (with ownership check)
   */
  async findOne(userId: string, todoId: string): Promise<TodoDocument> {
    const todo = await this.todoModel.findById(todoId).exec();
    if (!todo) {
      throw new NotFoundException('Task not found');
    }
    if (todo.userId.toString() !== userId) {
      throw new ForbiddenException('Not authorized to access this task');
    }
    return todo;
  }

  /**
   * Update a task (with ownership check)
   */
  async update(
    userId: string,
    todoId: string,
    dto: UpdateTodoDto,
  ): Promise<TodoDocument> {
    const todo = await this.findOne(userId, todoId);

    const updateData: any = { ...dto };
    if (dto.dateTime) updateData.dateTime = new Date(dto.dateTime);
    if (dto.deadline !== undefined) {
      updateData.deadline = dto.deadline ? new Date(dto.deadline) : null;
    }

    Object.assign(todo, updateData);
    return todo.save();
  }

  /**
   * Toggle task completion status
   */
  async toggle(userId: string, todoId: string): Promise<TodoDocument> {
    const todo = await this.findOne(userId, todoId);
    todo.completed = !todo.completed;
    todo.completedAt = todo.completed ? new Date() : null;
    return todo.save();
  }

  /**
   * Delete a task (with ownership check)
   */
  async remove(userId: string, todoId: string): Promise<void> {
    const todo = await this.findOne(userId, todoId);
    await this.todoModel.findByIdAndDelete(todo._id).exec();
  }

  /**
   * Smart sorting score calculation
   *
   * Composite: 0.40 × Priority + 0.45 × Deadline_urgency + 0.15 × Age
   * Higher score = should appear first
   */
  private calculateSmartScore(todo: TodoDocument): number {
    const PRIORITY_WEIGHT = 0.4;
    const DEADLINE_WEIGHT = 0.45;
    const AGE_WEIGHT = 0.15;

    // Priority score (0-1): Critical=1, High=0.75, Medium=0.5, Low=0.25
    const priorityScore = (todo.priority as number) / 4;

    // Deadline urgency score (0-1)
    let deadlineScore = 0;
    if (todo.deadline) {
      const now = new Date().getTime();
      const deadline = new Date(todo.deadline).getTime();
      const hoursUntil = (deadline - now) / (1000 * 60 * 60);

      if (hoursUntil <= 0) {
        deadlineScore = 1.0; // Overdue
      } else if (hoursUntil <= 2) {
        deadlineScore = 0.95;
      } else if (hoursUntil <= 6) {
        deadlineScore = 0.85;
      } else if (hoursUntil <= 24) {
        deadlineScore = 0.7;
      } else if (hoursUntil <= 72) {
        deadlineScore = 0.5;
      } else if (hoursUntil <= 168) {
        deadlineScore = 0.3;
      } else {
        deadlineScore = 0.1;
      }
    }

    // Age score (0-1): older tasks get higher score to prevent starvation
    const ageHours =
      (Date.now() - new Date(todo.createdAt!).getTime()) / (1000 * 60 * 60);
    const ageScore = Math.min(ageHours / 168, 1); // Caps at 1 week

    return (
      PRIORITY_WEIGHT * priorityScore +
      DEADLINE_WEIGHT * deadlineScore +
      AGE_WEIGHT * ageScore
    );
  }
}
