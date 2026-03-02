/**
 * MMKV Storage — Fast synchronous key-value storage
 *
 * Used for persisting auth tokens, user preferences, theme, and offline queue.
 * MMKV is ~30x faster than AsyncStorage and supports synchronous reads,
 * which is critical for attaching tokens in request interceptors.
 */

import {MMKV} from 'react-native-mmkv';

/**
 * Global MMKV storage instance.
 * Encrypted by default on iOS (Keychain), uses SharedPreferences on Android.
 */
export const storage = new MMKV({
  id: 'nottodo-storage',
});
