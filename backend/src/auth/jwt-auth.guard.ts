/**
 * JWT Auth Guard — Protects routes that require authentication
 *
 * Apply to controllers/routes with @UseGuards(JwtAuthGuard)
 */

import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
