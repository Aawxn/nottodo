/**
 * Form Validators
 *
 * Pure validation functions for form inputs.
 * Returns error message string or null if valid.
 */

/**
 * Validate an email address format.
 */
export function validateEmail(email: string): string | null {
  if (!email.trim()) {
    return 'Email is required';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return 'Please enter a valid email address';
  }
  return null;
}

/**
 * Validate a password (minimum 6 characters, at least one letter and one number).
 */
export function validatePassword(password: string): string | null {
  if (!password) {
    return 'Password is required';
  }
  if (password.length < 6) {
    return 'Password must be at least 6 characters';
  }
  if (!/[a-zA-Z]/.test(password)) {
    return 'Password must contain at least one letter';
  }
  if (!/\d/.test(password)) {
    return 'Password must contain at least one number';
  }
  return null;
}

/**
 * Validate password confirmation matches.
 */
export function validateConfirmPassword(
  password: string,
  confirmPassword: string,
): string | null {
  if (!confirmPassword) {
    return 'Please confirm your password';
  }
  if (password !== confirmPassword) {
    return 'Passwords do not match';
  }
  return null;
}

/**
 * Validate a task title.
 */
export function validateTitle(title: string): string | null {
  if (!title.trim()) {
    return 'Title is required';
  }
  if (title.trim().length < 2) {
    return 'Title must be at least 2 characters';
  }
  if (title.trim().length > 100) {
    return 'Title must be under 100 characters';
  }
  return null;
}

/**
 * Validate a task description.
 */
export function validateDescription(description: string): string | null {
  if (description.length > 500) {
    return 'Description must be under 500 characters';
  }
  return null;
}

/**
 * Calculate password strength (0–4 scale).
 * 0 = empty, 1 = weak, 2 = fair, 3 = good, 4 = strong
 */
export function getPasswordStrength(password: string): number {
  if (!password) {return 0;}
  let score = 0;
  if (password.length >= 6) {score++;}
  if (password.length >= 10) {score++;}
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) {score++;}
  if (/\d/.test(password) && /[^a-zA-Z0-9]/.test(password)) {score++;}
  return score;
}

/** Password strength labels */
export const PASSWORD_STRENGTH_LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong'];
export const PASSWORD_STRENGTH_COLORS = [
  'transparent',
  '#EF4444',
  '#F59E0B',
  '#22C55E',
  '#4F8CFF',
];
