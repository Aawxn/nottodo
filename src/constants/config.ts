/**
 * App configuration constants
 *
 * Centralized config for API URLs, timeouts, storage keys,
 * and feature flags. Update BASE_URL to match your backend address.
 */

const Config = {
  /** Backend API base URL — change to your NestJS server address */
  API_BASE_URL: 'http://192.168.0.225:3000/api', // LAN IP for physical device

  /** Request timeout in milliseconds */
  API_TIMEOUT: 15000,

  /** MMKV storage keys */
  STORAGE_KEYS: {
    AUTH_TOKEN: '@nottodo/auth_token',
    USER_DATA: '@nottodo/user_data',
    THEME: '@nottodo/theme',
    OFFLINE_QUEUE: '@nottodo/offline_queue',
    LAST_FILTERS: '@nottodo/last_filters',
    LAST_SORT: '@nottodo/last_sort',
  },

  /** Smart sort algorithm weights — tuneable */
  SORT_WEIGHTS: {
    PRIORITY: 0.40,
    DEADLINE: 0.45,
    AGE: 0.15,
  },

  /** Notification channel ID (Android) */
  NOTIFICATION_CHANNEL_ID: 'task-reminders',

  /** Maximum tags per task */
  MAX_TAGS: 10,

  /** Maximum title length */
  MAX_TITLE_LENGTH: 100,

  /** Maximum description length */
  MAX_DESCRIPTION_LENGTH: 500,
};

export default Config;
