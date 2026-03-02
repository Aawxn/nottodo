/**
 * Todos Controller — REST API endpoints for task management
 *
 * All routes require JWT authentication.
 * Tasks are automatically scoped to the authenticated user.
 *
 * Endpoints:
 *   POST   /api/todos        — Create a new task
 *   GET    /api/todos        — Get all tasks (smart sorted)
 *   GET    /api/todos/:id    — Get a specific task
 *   PUT    /api/todos/:id    — Update a task
 *   PATCH  /api/todos/:id/toggle — Toggle completion
 *   DELETE /api/todos/:id    — Delete a task
 */

import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { TodosService } from './todos.service';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('Todos')
@Controller('todos')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class TodosController {
  constructor(private todosService: TodosService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a new task',
    description: 'Creates a new task for the authenticated user with title, description, priority, category, deadline, and tags.',
  })
  @ApiResponse({ status: 201, description: 'Task created successfully' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async create(@Request() req: any, @Body() dto: CreateTodoDto) {
    return this.todosService.create(req.user._id, dto);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all tasks',
    description:
      'Returns all tasks for the authenticated user, sorted using the smart algorithm ' +
      '(composite score of priority, deadline urgency, and age).',
  })
  @ApiResponse({ status: 200, description: 'Array of tasks (smart sorted)' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async findAll(@Request() req: any) {
    return this.todosService.findAll(req.user._id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a task by ID' })
  @ApiParam({ name: 'id', description: 'MongoDB ObjectId of the task' })
  @ApiResponse({ status: 200, description: 'Task details' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async findOne(@Request() req: any, @Param('id') id: string) {
    return this.todosService.findOne(req.user._id, id);
  }

  @Put(':id')
  @ApiOperation({
    summary: 'Update a task',
    description: 'Partially or fully updates a task. Only the provided fields are changed.',
  })
  @ApiParam({ name: 'id', description: 'MongoDB ObjectId of the task' })
  @ApiResponse({ status: 200, description: 'Task updated successfully' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async update(
    @Request() req: any,
    @Param('id') id: string,
    @Body() dto: UpdateTodoDto,
  ) {
    return this.todosService.update(req.user._id, id, dto);
  }

  @Patch(':id/toggle')
  @ApiOperation({
    summary: 'Toggle task completion',
    description:
      'Toggles the completed status. Sets completedAt timestamp when marking as complete.',
  })
  @ApiParam({ name: 'id', description: 'MongoDB ObjectId of the task' })
  @ApiResponse({ status: 200, description: 'Task toggled' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async toggle(@Request() req: any, @Param('id') id: string) {
    return this.todosService.toggle(req.user._id, id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a task' })
  @ApiParam({ name: 'id', description: 'MongoDB ObjectId of the task' })
  @ApiResponse({ status: 200, description: 'Task deleted' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async remove(@Request() req: any, @Param('id') id: string) {
    await this.todosService.remove(req.user._id, id);
    return { message: 'Task deleted successfully' };
  }
}
