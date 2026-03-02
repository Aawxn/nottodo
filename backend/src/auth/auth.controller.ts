/**
 * Auth Controller — Authentication endpoints
 *
 * POST /auth/login  — Exchange Firebase token for backend JWT
 * GET  /auth/profile — Get current user profile (requires JWT)
 */

import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './jwt-auth.guard';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  @ApiOperation({
    summary: 'Login with Firebase token',
    description:
      'Verifies a Firebase ID token and returns a backend JWT for authenticated API access.',
  })
  @ApiResponse({
    status: 201,
    description: 'Login successful — returns JWT token and user profile',
  })
  @ApiResponse({ status: 401, description: 'Invalid or expired Firebase token' })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.loginWithFirebaseToken(loginDto.idToken);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Get current user profile',
    description: 'Returns the authenticated user\'s profile information.',
  })
  @ApiResponse({ status: 200, description: 'User profile' })
  @ApiResponse({ status: 401, description: 'Unauthorized — invalid or missing JWT' })
  async getProfile(@Request() req: any) {
    return this.authService.validateUser(req.user._id);
  }
}
