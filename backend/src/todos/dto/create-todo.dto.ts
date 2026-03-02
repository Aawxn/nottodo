/**
 * Create Todo DTO — validation for task creation
 */

import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsDateString,
  IsEnum,
  IsArray,
  MaxLength,
  IsNumber,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Priority, Category } from '../todo.schema';

export class CreateTodoDto {
  @ApiProperty({ description: 'Task title', example: 'Buy groceries' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  title: string;

  @ApiPropertyOptional({ description: 'Task description' })
  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;

  @ApiProperty({ description: 'Scheduled date/time (ISO 8601)' })
  @IsDateString()
  dateTime: string;

  @ApiPropertyOptional({ description: 'Deadline (ISO 8601)' })
  @IsDateString()
  @IsOptional()
  deadline?: string;

  @ApiPropertyOptional({ enum: [1, 2, 3, 4], description: 'Priority (1=Low, 4=Critical)' })
  @IsNumber()
  @IsOptional()
  @Min(1)
  @Max(4)
  priority?: number;

  @ApiPropertyOptional({ enum: Category, description: 'Task category' })
  @IsEnum(Category)
  @IsOptional()
  category?: Category;

  @ApiPropertyOptional({ description: 'Tags array', example: ['work', 'urgent'] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];
}
