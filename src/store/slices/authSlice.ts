/**
 * Auth Slice — Redux Toolkit
 *
 * Manages authentication state: user profile, JWT token, loading & errors.
 * Contains async thunks for Firebase register/login that call the NestJS backend.
 *
 * Auth Flow:
 * 1. User enters email/password on the client
 * 2. Firebase Auth creates account / signs in → returns a Firebase ID token
 * 3. ID token is sent to POST /auth/login on the NestJS backend
 * 4. Backend verifies the Firebase token, upserts the user in MongoDB, returns a JWT
 * 5. JWT + user are stored in Redux state AND persisted to MMKV storage
 */

import {createSlice, createAsyncThunk, PayloadAction} from '@reduxjs/toolkit';
import auth from '@react-native-firebase/auth';
import {authApi} from '../../api/authApi';
import {storage} from '../../utils/storage';
import Config from '../../constants/config';
import type {AuthState, User} from '../../types/user';

// ─── Initial State ───────────────────────────────────────
const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: false,
  error: null,
};

// ─── Async Thunks ────────────────────────────────────────

/**
 * Register a new user with Firebase, then authenticate with our backend.
 * Accepts email, password, and optional displayName.
 */
export const registerWithFirebase = createAsyncThunk(
  'auth/register',
  async (
    payload: {email: string; password: string; displayName: string},
    {rejectWithValue},
  ) => {
    try {
      // Step 1: Create Firebase account
      const firebaseResult = await auth().createUserWithEmailAndPassword(
        payload.email,
        payload.password,
      );

      // Step 2: Update display name in Firebase profile
      if (payload.displayName) {
        await firebaseResult.user.updateProfile({
          displayName: payload.displayName,
        });
      }

      // Step 3: Get Firebase ID token
      const idToken = await firebaseResult.user.getIdToken();

      // Step 4: Send to backend for JWT
      const response = await authApi.login(idToken);

      // Step 5: Persist token & user data to MMKV
      storage.set(Config.STORAGE_KEYS.AUTH_TOKEN, response.token);
      storage.set(Config.STORAGE_KEYS.USER_DATA, JSON.stringify(response.user));

      return response;
    } catch (error: any) {
      // Map Firebase error codes to user-friendly messages
      const message = mapFirebaseError(error.code) || error.message;
      return rejectWithValue(message);
    }
  },
);

/**
 * Log in an existing user with Firebase, then authenticate with our backend.
 */
export const loginWithFirebase = createAsyncThunk(
  'auth/login',
  async (
    payload: {email: string; password: string},
    {rejectWithValue},
  ) => {
    try {
      // Step 1: Sign in with Firebase
      const firebaseResult = await auth().signInWithEmailAndPassword(
        payload.email,
        payload.password,
      );

      // Step 2: Get Firebase ID token
      const idToken = await firebaseResult.user.getIdToken();

      // Step 3: Exchange for backend JWT
      const response = await authApi.login(idToken);

      // Step 4: Persist
      storage.set(Config.STORAGE_KEYS.AUTH_TOKEN, response.token);
      storage.set(Config.STORAGE_KEYS.USER_DATA, JSON.stringify(response.user));

      return response;
    } catch (error: any) {
      const message = mapFirebaseError(error.code) || error.message;
      return rejectWithValue(message);
    }
  },
);

/**
 * Restore session from persisted MMKV storage on app launch.
 * If token exists, the user is considered authenticated (token validity
 * is checked server-side on the first API call).
 */
export const restoreSession = createAsyncThunk(
  'auth/restoreSession',
  async (_, {rejectWithValue}) => {
    try {
      const token = storage.getString(Config.STORAGE_KEYS.AUTH_TOKEN);
      const userData = storage.getString(Config.STORAGE_KEYS.USER_DATA);

      if (token && userData) {
        const user: User = JSON.parse(userData);
        return {token, user};
      }

      return null;
    } catch {
      return rejectWithValue('Failed to restore session');
    }
  },
);

// ─── Slice ───────────────────────────────────────────────
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    /** Clear auth state and persisted data (logout) */
    logout(state) {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      storage.delete(Config.STORAGE_KEYS.AUTH_TOKEN);
      storage.delete(Config.STORAGE_KEYS.USER_DATA);
      // Sign out of Firebase as well
      auth().signOut().catch(() => {});
    },
    /** Clear any displayed error message */
    clearError(state) {
      state.error = null;
    },
    /** Directly set credentials (used for token refresh) */
    setCredentials(state, action: PayloadAction<{token: string; user: User}>) {
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.isAuthenticated = true;
    },
  },
  extraReducers: builder => {
    // ── Register ──
    builder.addCase(registerWithFirebase.pending, state => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(registerWithFirebase.fulfilled, (state, action) => {
      state.loading = false;
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
    });
    builder.addCase(registerWithFirebase.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // ── Login ──
    builder.addCase(loginWithFirebase.pending, state => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(loginWithFirebase.fulfilled, (state, action) => {
      state.loading = false;
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
    });
    builder.addCase(loginWithFirebase.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload as string;
    });

    // ── Restore Session ──
    builder.addCase(restoreSession.pending, state => {
      state.loading = true;
    });
    builder.addCase(restoreSession.fulfilled, (state, action) => {
      state.loading = false;
      if (action.payload) {
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      }
    });
    builder.addCase(restoreSession.rejected, state => {
      state.loading = false;
    });
  },
});

// ─── Helpers ─────────────────────────────────────────────

/** Map Firebase Auth error codes to user-friendly messages */
function mapFirebaseError(code?: string): string | null {
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/user-not-found':
      return 'No account found with this email.';
    case 'auth/wrong-password':
      return 'Incorrect password. Please try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait and try again.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your connection.';
    default:
      return null;
  }
}

export const {logout, clearError, setCredentials} = authSlice.actions;
export default authSlice.reducer;
