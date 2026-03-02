/**
 * Root Application Module
 *
 * Configures:
 * - Environment variables (.env)
 * - MongoDB connection via Mongoose
 * - Firebase Admin SDK initialization
 * - Auth, Users, and Todos feature modules
 */

import { Module, OnModuleInit } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import * as admin from 'firebase-admin';
import * as fs from 'fs';
import * as path from 'path';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { TodosModule } from './todos/todos.module';

@Module({
  imports: [
    // Load .env file
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Connect to MongoDB
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>(
          'MONGODB_URI',
          'mongodb://localhost:27017/todoglass',
        ),
      }),
    }),

    // Feature modules
    AuthModule,
    UsersModule,
    TodosModule,
  ],
})
export class AppModule implements OnModuleInit {
  constructor(private configService: ConfigService) {}

  onModuleInit() {
    // Initialize Firebase Admin if not already initialized
    if (admin.apps.length === 0) {
      const serviceAccountPath = this.configService.get<string>(
        'FIREBASE_SERVICE_ACCOUNT_PATH',
      );

      if (serviceAccountPath) {
        const fullPath = path.resolve(serviceAccountPath);
        if (fs.existsSync(fullPath)) {
          const serviceAccount = JSON.parse(
            fs.readFileSync(fullPath, 'utf-8'),
          );
          admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
          });
          console.log('🔥 Firebase Admin initialized with service account');
        } else {
          console.warn(
            `⚠️  Firebase service account file not found at ${fullPath}`,
          );
          console.warn(
            '   Firebase token verification will not work. Set FIREBASE_SERVICE_ACCOUNT_PATH in .env',
          );
        }
      } else {
        // Try Application Default Credentials
        try {
          admin.initializeApp({
            credential: admin.credential.applicationDefault(),
          });
          console.log(
            '🔥 Firebase Admin initialized with application default credentials',
          );
        } catch {
          console.warn(
            '⚠️  Firebase Admin not initialized — set FIREBASE_SERVICE_ACCOUNT_PATH in .env',
          );
        }
      }
    }
  }
}
