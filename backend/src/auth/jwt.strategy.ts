/**
 * JWT Strategy — Passport strategy for validating JWT tokens
 *
 * Extracts the JWT from Authorization header (Bearer scheme),
 * verifies it against our secret, and attaches user to request.
 */

import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';

interface JwtPayload {
  sub: string;
  email: string;
  firebaseUid: string;
  iat: number;
  exp: number;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    private usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET', 'todoglass-dev-secret'),
    });
  }

  /**
   * Called by Passport after JWT is verified.
   * The returned value is attached to request.user
   */
  async validate(payload: JwtPayload) {
    const user = await this.usersService.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }
    return {
      _id: user._id.toString(),
      email: user.email,
      displayName: user.displayName,
      firebaseUid: user.firebaseUid,
    };
  }
}
