/**
 * UI Slice — Redux Toolkit
 *
 * Manages UI-level state: theme (dark/light), offline status,
 * and notification preferences.
 */

import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {storage} from '../../utils/storage';
import Config from '../../constants/config';

type ThemeMode = 'dark' | 'light';

interface UIState {
  theme: ThemeMode;
  isOffline: boolean;
  notificationsEnabled: boolean;
}

// Restore persisted theme preference, default to dark
const persistedTheme = storage.getString(Config.STORAGE_KEYS.THEME) as
  | ThemeMode
  | undefined;

const initialState: UIState = {
  theme: persistedTheme || 'dark',
  isOffline: false,
  notificationsEnabled: true,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    /** Toggle between dark and light theme */
    toggleTheme(state) {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      // Persist the choice to MMKV
      storage.set(Config.STORAGE_KEYS.THEME, state.theme);
    },
    /** Set theme explicitly */
    setTheme(state, action: PayloadAction<ThemeMode>) {
      state.theme = action.payload;
      storage.set(Config.STORAGE_KEYS.THEME, state.theme);
    },
    /** Update offline status (set by network listener) */
    setOffline(state, action: PayloadAction<boolean>) {
      state.isOffline = action.payload;
    },
    /** Toggle notification preferences */
    toggleNotifications(state) {
      state.notificationsEnabled = !state.notificationsEnabled;
    },
  },
});

export const {toggleTheme, setTheme, setOffline, toggleNotifications} =
  uiSlice.actions;
export default uiSlice.reducer;
