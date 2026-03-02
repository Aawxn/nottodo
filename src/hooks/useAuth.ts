/**
 * useAuth Hook
 *
 * Convenience hook that encapsulates common auth operations
 * and selectors. Components use this instead of directly accessing
 * the Redux auth slice.
 */

import {useCallback} from 'react';
import {useAppDispatch, useAppSelector} from '../store/hooks';
import {
  loginWithFirebase,
  registerWithFirebase,
  restoreSession,
  logout,
  clearError,
} from '../store/slices/authSlice';

export function useAuth() {
  const dispatch = useAppDispatch();
  const auth = useAppSelector(state => state.auth);

  const handleLogin = useCallback(
    (email: string, password: string) => {
      dispatch(loginWithFirebase({email, password}));
    },
    [dispatch],
  );

  const handleRegister = useCallback(
    (email: string, password: string, displayName: string) => {
      dispatch(registerWithFirebase({email, password, displayName}));
    },
    [dispatch],
  );

  const handleLogout = useCallback(() => {
    dispatch(logout());
  }, [dispatch]);

  const handleRestoreSession = useCallback(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  const handleClearError = useCallback(() => {
    dispatch(clearError());
  }, [dispatch]);

  return {
    user: auth.user,
    token: auth.token,
    isAuthenticated: auth.isAuthenticated,
    loading: auth.loading,
    error: auth.error,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
    restoreSession: handleRestoreSession,
    clearError: handleClearError,
  };
}
