/**
 * Users Service — Database operations for user records
 */

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './user.schema';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  /**
   * Find or create a user by Firebase UID.
   * Called during authentication to ensure user exists in our DB.
   */
  async findOrCreate(
    firebaseUid: string,
    email: string,
    displayName?: string,
    photoURL?: string,
  ): Promise<UserDocument> {
    let user = await this.userModel.findOne({ firebaseUid }).exec();

    if (!user) {
      user = await this.userModel.create({
        firebaseUid,
        email,
        displayName: displayName || '',
        photoURL: photoURL || '',
      });
    } else {
      // Update profile info on each login
      if (displayName !== undefined) user.displayName = displayName;
      if (email) user.email = email;
      if (photoURL !== undefined) user.photoURL = photoURL;
      await user.save();
    }

    return user;
  }

  /**
   * Find user by their MongoDB _id (used by JWT strategy)
   */
  async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }

  /**
   * Find user by Firebase UID
   */
  async findByFirebaseUid(
    firebaseUid: string,
  ): Promise<UserDocument | null> {
    return this.userModel.findOne({ firebaseUid }).exec();
  }
}
