/**
 * Date Helper Utilities
 *
 * Provides human-friendly date formatting functions used throughout the UI.
 * Uses date-fns for reliable, locale-aware formatting.
 */

import {
  format,
  formatDistanceToNow,
  isToday,
  isTomorrow,
  isYesterday,
  isPast,
  differenceInHours,
  differenceInDays,
} from 'date-fns';

/**
 * Format a date into a human-friendly relative string.
 * Examples: "Today, 3:30 PM", "Tomorrow, 9:00 AM", "Feb 24, 2026"
 */
export function formatRelativeDate(dateString: string | null): string {
  if (!dateString) {return 'No date set';}

  const date = new Date(dateString);

  if (isToday(date)) {
    return `Today, ${format(date, 'h:mm a')}`;
  }
  if (isTomorrow(date)) {
    return `Tomorrow, ${format(date, 'h:mm a')}`;
  }
  if (isYesterday(date)) {
    return `Yesterday, ${format(date, 'h:mm a')}`;
  }

  return format(date, 'MMM d, yyyy · h:mm a');
}

/**
 * Format a deadline into an urgency-aware string.
 * Examples: "in 2 hours", "Overdue by 3 days", "Due tomorrow"
 */
export function formatDeadline(deadlineString: string | null): string {
  if (!deadlineString) {return 'No deadline';}

  const deadline = new Date(deadlineString);
  const now = new Date();

  if (isPast(deadline)) {
    const hoursOverdue = differenceInHours(now, deadline);
    if (hoursOverdue < 1) {return 'Just overdue';}
    if (hoursOverdue < 24) {return `Overdue by ${hoursOverdue}h`;}
    const daysOverdue = differenceInDays(now, deadline);
    return `Overdue by ${daysOverdue}d`;
  }

  return `Due ${formatDistanceToNow(deadline, {addSuffix: true})}`;
}

/**
 * Get the urgency level of a deadline for color-coding.
 * Returns: 'overdue' | 'critical' | 'warning' | 'safe' | 'none'
 */
export function getDeadlineUrgency(
  deadlineString: string | null,
): 'overdue' | 'critical' | 'warning' | 'safe' | 'none' {
  if (!deadlineString) {return 'none';}

  const deadline = new Date(deadlineString);
  const now = new Date();

  if (isPast(deadline)) {return 'overdue';}

  const hoursLeft = differenceInHours(deadline, now);
  if (hoursLeft < 24) {return 'critical';}
  if (hoursLeft < 72) {return 'warning';}
  return 'safe';
}

/**
 * Format a date for display in the task detail view.
 */
export function formatFullDate(dateString: string | null): string {
  if (!dateString) {return 'Not set';}
  return format(new Date(dateString), 'EEEE, MMMM d, yyyy · h:mm a');
}

/**
 * Get a greeting based on the current time of day.
 */
export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) {return 'Good morning';}
  if (hour < 17) {return 'Good afternoon';}
  return 'Good evening';
}
