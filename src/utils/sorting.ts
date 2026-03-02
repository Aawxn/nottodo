/**
 * Smart Sorting Algorithm
 *
 * Implements a composite scoring system that weighs three factors:
 *   1. Priority (40%) — higher priority tasks score higher
 *   2. Deadline urgency (45%) — tasks with closer deadlines score higher
 *   3. Age (15%) — older tasks get a slight boost to prevent starvation
 *
 * Formula:
 *   score = 0.40 × P_norm + 0.45 × D_urgency + 0.15 × A_age
 *
 * Completed tasks are always sorted to the bottom.
 * Overdue tasks always bubble to the top regardless of other factors.
 */

import Config from '../constants/config';
import {Todo, Priority, SortOption} from '../types/todo';

/** Priority → normalized score (0–1) */
const PRIORITY_SCORES: Record<Priority, number> = {
  [Priority.LOW]: 0.25,
  [Priority.MEDIUM]: 0.5,
  [Priority.HIGH]: 0.75,
  [Priority.CRITICAL]: 1.0,
};

/**
 * Calculate the composite smart score for a single todo.
 *
 * @param todo - The todo item to score
 * @returns A number between 0 and 1 (higher = more urgent)
 */
export function calculateSmartScore(todo: Todo): number {
  const now = new Date();
  const weights = Config.SORT_WEIGHTS;

  // ── Factor 1: Priority (40%) ──
  const priorityScore = PRIORITY_SCORES[todo.priority] || 0.5;

  // ── Factor 2: Deadline Urgency (45%) ──
  let deadlineScore: number;
  if (!todo.deadline) {
    // No deadline → neutral urgency
    deadlineScore = 0.3;
  } else {
    const deadlineDate = new Date(todo.deadline);
    const hoursUntilDeadline =
      (deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (hoursUntilDeadline <= 0) {
      // Overdue → maximum urgency
      deadlineScore = 1.0;
    } else {
      // Approaches 1.0 as deadline nears, decays with distance
      // Using inverse formula: 1 / (1 + hours/24) gives nice curve
      deadlineScore = 1 / (1 + hoursUntilDeadline / 24);
    }
  }

  // ── Factor 3: Age / Starvation Prevention (15%) ──
  const createdDate = new Date(todo.createdAt);
  const daysSinceCreation =
    (now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24);
  // Approaches 1.0 for very old tasks, 0 for brand new ones
  const ageScore = 1 - 1 / (1 + daysSinceCreation);

  // ── Composite Score ──
  const score =
    weights.PRIORITY * priorityScore +
    weights.DEADLINE * deadlineScore +
    weights.AGE * ageScore;

  return score;
}

/**
 * Sort an array of todos using the selected sort option.
 * Completed tasks are always pushed to the bottom.
 *
 * @param todos - Array of todos to sort
 * @param sortBy - The sort strategy to apply
 * @returns New sorted array (does NOT mutate input)
 */
export function smartSort(todos: Todo[], sortBy: SortOption): Todo[] {
  const sorted = [...todos];

  sorted.sort((a, b) => {
    // Rule: completed tasks always go to the bottom
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }

    switch (sortBy) {
      case SortOption.SMART: {
        // Descending by composite score (highest urgency first)
        const scoreA = calculateSmartScore(a);
        const scoreB = calculateSmartScore(b);
        if (scoreB !== scoreA) {return scoreB - scoreA;}
        // Tie-breaker: older tasks first
        return (
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
      }

      case SortOption.DEADLINE: {
        // Tasks with deadlines first, sorted ascending (earliest deadline first)
        // Tasks without deadlines go after those with deadlines
        if (!a.deadline && !b.deadline) {return 0;}
        if (!a.deadline) {return 1;}
        if (!b.deadline) {return -1;}
        return (
          new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
        );
      }

      case SortOption.PRIORITY: {
        // Descending by priority (critical > high > medium > low)
        const scoreA = PRIORITY_SCORES[a.priority] || 0;
        const scoreB = PRIORITY_SCORES[b.priority] || 0;
        return scoreB - scoreA;
      }

      case SortOption.CREATED: {
        // Descending by creation date (newest first)
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      }

      case SortOption.ALPHABETICAL: {
        // Ascending alphabetical by title
        return a.title.localeCompare(b.title);
      }

      default:
        return 0;
    }
  });

  return sorted;
}
