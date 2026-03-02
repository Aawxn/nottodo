/**
 * Auth API — Backend authentication endpoints
 *
 * Handles the exchange of Firebase ID tokens for backend JWTs.
 * All auth-related HTTP calls are centralized here.
 */

import axiosInstance from './axiosInstance';
import type {AuthResponse} from '../types/user';

export const authApi = {
  /**
   * Exchange a Firebase ID token for a backend JWT.
   * POST /auth/login
   *
   * The backend verifies the Firebase token using firebase-admin,
   * creates/finds the user in MongoDB, and returns a signed JWT.
   */
  login: async (idToken: string): Promise<AuthResponse> => {
    const response = await axiosInstance.post<AuthResponse>('/auth/login', {
      idToken,
    });
    return response.data;
  },

  /**
   * Validate the current JWT token.
   * GET /auth/profile
   *
   * Used to check if the stored token is still valid on app launch.
   */
  validateToken: async (): Promise<AuthResponse> => {
    const response = await axiosInstance.get<AuthResponse>('/auth/profile');
    return response.data;
  },
};
