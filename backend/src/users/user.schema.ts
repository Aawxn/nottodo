/**
 * User Schema — MongoDB document model
 *
 * Stores user profile linked to Firebase UID.
 * The backend creates/updates user records when users
 * authenticate via Firebase on the client side.
 */

import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @ApiProperty({ description: 'Firebase UID', example: 'abc123xyz' })
  @Prop({ required: true, unique: true, index: true })
  firebaseUid: string;

  @ApiProperty({ description: 'User email', example: 'user@example.com' })
  @Prop({ required: true, unique: true })
  email: string;

  @ApiProperty({ description: 'Display name', example: 'John Doe' })
  @Prop({ default: '' })
  displayName: string;

  @ApiProperty({ description: 'Profile photo URL' })
  @Prop({ default: '' })
  photoURL: string;

  @ApiProperty({ description: 'Account creation timestamp' })
  createdAt?: Date;

  @ApiProperty({ description: 'Last update timestamp' })
  updatedAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);
