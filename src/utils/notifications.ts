/**
 * Notification Utilities
 *
 * Handles scheduling and cancelling local notifications for task deadlines.
 * Uses @notifee/react-native for cross-platform local notifications.
 *
 * Features:
 * - Schedules a reminder 1 hour before the deadline
 * - Schedules a notification at the exact deadline time
 * - Cancels notifications when a task is completed or deleted
 * - Creates an Android notification channel on first use
 */

import notifee, {
  AndroidImportance,
  TimestampTrigger,
  TriggerType,
} from '@notifee/react-native';
import Config from '../constants/config';
import type {Todo} from '../types/todo';

/** Ensure the Android notification channel exists */
async function ensureChannel(): Promise<string> {
  return await notifee.createChannel({
    id: Config.NOTIFICATION_CHANNEL_ID,
    name: 'Task Reminders',
    description: 'Notifications for upcoming task deadlines',
    importance: AndroidImportance.HIGH,
    sound: 'default',
    vibration: true,
  });
}

/**
 * Schedule deadline reminder notifications for a todo.
 * Schedules two notifications:
 *   1. One hour before the deadline ("Task due in 1 hour")
 *   2. At the deadline time ("Task is now due!")
 *
 * @param todo - The todo item with a deadline
 */
export async function scheduleDeadlineReminders(todo: Todo): Promise<void> {
  if (!todo.deadline) {return;}

  const channelId = await ensureChannel();
  const deadline = new Date(todo.deadline);
  const now = new Date();

  // ── 1 hour before deadline ──
  const oneHourBefore = new Date(deadline.getTime() - 60 * 60 * 1000);
  if (oneHourBefore > now) {
    const trigger: TimestampTrigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: oneHourBefore.getTime(),
    };

    await notifee.createTriggerNotification(
      {
        id: `${todo._id}_reminder`,
        title: '⏰ Task Due Soon',
        body: `"${todo.title}" is due in 1 hour`,
        android: {
          channelId,
          pressAction: {id: 'default'},
          smallIcon: 'ic_notification',
        },
      },
      trigger,
    );
  }

  // ── At deadline ──
  if (deadline > now) {
    const trigger: TimestampTrigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: deadline.getTime(),
    };

    await notifee.createTriggerNotification(
      {
        id: `${todo._id}_deadline`,
        title: 'Task Due Now!',
        body: `"${todo.title}" deadline has arrived`,
        android: {
          channelId,
          pressAction: {id: 'default'},
          smallIcon: 'ic_notification',
          importance: AndroidImportance.HIGH,
        },
      },
      trigger,
    );
  }
}

/**
 * Cancel all scheduled notifications for a specific todo.
 * Called when a task is completed or deleted.
 *
 * @param todoId - The ID of the todo to cancel reminders for
 */
export async function cancelDeadlineReminders(todoId: string): Promise<void> {
  try {
    await notifee.cancelNotification(`${todoId}_reminder`);
    await notifee.cancelNotification(`${todoId}_deadline`);
  } catch {
    // Silently ignore if notifications don't exist
  }
}

/**
 * Request notification permissions (required on iOS).
 * Should be called once on first app launch.
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  const settings = await notifee.requestPermission();
  return (
    settings.authorizationStatus >= 1 // AUTHORIZED or PROVISIONAL
  );
}
