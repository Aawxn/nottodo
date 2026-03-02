/**
 * Clean Modern Color Palette
 *
 * A minimal, clean color scheme with subtle accents.
 * Supports both light and dark themes.
 */

const Colors = {
  // ─── Theme Backgrounds ────────────────────────────────
  dark: {
    backgroundStart: '#111218',
    backgroundEnd: '#1A1B26',
    surface: '#1F2028',
    surfaceBorder: 'rgba(255, 255, 255, 0.08)',
    surfaceHighlight: 'rgba(255, 255, 255, 0.12)',
    text: '#F0F0F5',
    textSecondary: 'rgba(240, 240, 245, 0.65)',
    textTertiary: 'rgba(240, 240, 245, 0.38)',
    inputBackground: 'rgba(255, 255, 255, 0.06)',
    tabBar: '#16171F',
  },
  light: {
    backgroundStart: '#F5F6FA',
    backgroundEnd: '#FFFFFF',
    surface: '#FFFFFF',
    surfaceBorder: '#E8E9EE',
    surfaceHighlight: '#F0F1F5',
    text: '#1A1B26',
    textSecondary: '#6B6E7B',
    textTertiary: '#9CA0AB',
    inputBackground: '#F5F6FA',
    tabBar: '#FFFFFF',
  },

  // ─── Accent Colors ────────────────────────────────────
  accent: {
    cyan: '#4F8CFF',
    purple: '#8B5CF6',
    pink: '#EC4899',
    green: '#22C55E',
    amber: '#F59E0B',
    blue: '#3B82F6',
  },

  // ─── Priority Colors ──────────────────────────────────
  priority: {
    low: '#94A3B8',
    medium: '#3B82F6',
    high: '#F59E0B',
    critical: '#EF4444',
  },

  // ─── Category Colors ──────────────────────────────────
  category: {
    Work: '#3B82F6',
    Personal: '#8B5CF6',
    Shopping: '#EC4899',
    Health: '#22C55E',
    Education: '#F59E0B',
    Finance: '#06B6D4',
    Custom: '#94A3B8',
  } as Record<string, string>,

  // ─── Semantic Colors ──────────────────────────────────
  success: '#22C55E',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',

  // ─── Glass / Surface Effects ──────────────────────────
  glass: {
    borderGlow: 'rgba(79, 140, 255, 0.25)',
    shimmer: 'rgba(255, 255, 255, 0.05)',
    overlay: 'rgba(0, 0, 0, 0.2)',
  },
};

export default Colors;
