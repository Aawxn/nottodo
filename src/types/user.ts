/**
 * User type definitions
 * Defines user-related interfaces for authentication and profile data.
 */

/** User profile returned from the backend */
export interface User {
  _id: string;
  firebaseUid: string;
  email: string;
  displayName: string;
  createdAt: string;
}

/** Auth state stored in Redux */
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

/** Login request payload (Firebase ID token sent to backend) */
export interface LoginRequest {
  idToken: string;
}

/** Auth response from the backend POST /auth/login */
export interface AuthResponse {
  token: string;
  user: User;
}

/** Registration form values */
export interface RegisterFormValues {
  email: string;
  password: string;
  confirmPassword: string;
  displayName: string;
}

/** Login form values */
export interface LoginFormValues {
  email: string;
  password: string;
}
