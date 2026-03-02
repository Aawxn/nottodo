/**
 * Todo Schema — MongoDB document model for tasks
 *
 * Supports: title, description, dateTime, deadline,
 * priority (1-4), category, tags[], completed status
 *
 * Compound indexes for efficient querying by user + status + deadline.
 */

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type TodoDocument = Todo & Document;

export enum Priority {
  LOW = 1,
  MEDIUM = 2,
  HIGH = 3,
  CRITICAL = 4,
}

export enum Category {
  Work = 'Work',
  Personal = 'Personal',
  Health = 'Health',
  Finance = 'Finance',
  Education = 'Education',
  Shopping = 'Shopping',
  Custom = 'Custom',
}

@Schema({ timestamps: true })
export class Todo {
  @ApiProperty({ description: 'Owner user ID' })
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @ApiProperty({ description: 'Task title', example: 'Complete project report' })
  @Prop({ required: true, trim: true, maxlength: 100 })
  title: string;

  @ApiProperty({ description: 'Task description', example: 'Write the final section' })
  @Prop({ default: '', trim: true, maxlength: 500 })
  description: string;

  @ApiProperty({ description: 'Scheduled date/time' })
  @Prop({ type: Date, required: true })
  dateTime: Date;

  @ApiProperty({ description: 'Deadline (optional)', required: false })
  @Prop({ type: Date, default: null })
  deadline: Date | null;

  @ApiProperty({ enum: Priority, description: 'Priority level (1-4)' })
  @Prop({ type: Number, enum: Priority, default: Priority.MEDIUM })
  priority: Priority;

  @ApiProperty({ enum: Category, description: 'Task category' })
  @Prop({ type: String, enum: Category, default: Category.Personal })
  category: Category;

  @ApiProperty({ description: 'Tags for filtering', example: ['urgent', 'meeting'] })
  @Prop({ type: [String], default: [] })
  tags: string[];

  @ApiProperty({ description: 'Completion status' })
  @Prop({ default: false })
  completed: boolean;

  @ApiProperty({ description: 'When the task was completed', required: false })
  @Prop({ type: Date, default: null })
  completedAt: Date | null;

  createdAt?: Date;
  updatedAt?: Date;
}

export const TodoSchema = SchemaFactory.createForClass(Todo);

// Compound indexes for efficient queries
TodoSchema.index({ userId: 1, completed: 1 });
TodoSchema.index({ userId: 1, deadline: 1 });
TodoSchema.index({ userId: 1, priority: -1 });
TodoSchema.index({ userId: 1, category: 1, completed: 1 });
