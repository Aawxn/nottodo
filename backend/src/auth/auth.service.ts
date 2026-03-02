/**
 * Auth Service — Firebase token verification and JWT issuance
 *
 * Flow:
 * 1. Client authenticates with Firebase (email/password)
 * 2. Client sends Firebase ID token to POST /auth/login
 * 3. Backend verifies token with Firebase Admin SDK
 * 4. Backend creates/updates user in MongoDB
 * 5. Backend issues its own JWT for subsequent API requests
 */

import {
  Injectable,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as admin from 'firebase-admin';
import { UsersService } from '../users/users.service';

export interface AuthPayload {
  token: string;
  user: {
    _id: string;
    email: string;
    displayName: string;
    photoURL: string;
  };
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private jwtService: JwtService,
    private usersService: UsersService,
  ) {}

  /**
   * Verify Firebase ID token and issue a backend JWT
   */
  async loginWithFirebaseToken(idToken: string): Promise<AuthPayload> {
    let decodedToken: admin.auth.DecodedIdToken;

    try {
      decodedToken = await admin.auth().verifyIdToken(idToken);
    } catch (error) {
      this.logger.warn(`Firebase token verification failed: ${error}`);
      throw new UnauthorizedException('Invalid or expired Firebase token');
    }

    const { uid, email, name, picture } = decodedToken;

    if (!email) {
      throw new UnauthorizedException('Email is required');
    }

    // Find or create user in our database
    const user = await this.usersService.findOrCreate(
      uid,
      email,
      name || '',
      picture || '',
    );

    // Issue our own JWT
    const payload = {
      sub: user._id.toString(),
      email: user.email,
      firebaseUid: uid,
    };

    const token = this.jwtService.sign(payload);

    return {
      token,
      user: {
        _id: user._id.toString(),
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
      },
    };
  }

  /**
   * Validate an existing JWT and return user profile
   */
  async validateUser(userId: string) {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return {
      _id: user._id.toString(),
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
    };
  }
}
