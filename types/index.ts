// ─────────────────────────────────────────────────────────────────────────────
// Shared TypeScript types for Trackeese
// ─────────────────────────────────────────────────────────────────────────────

export type Frequency = "daily" | "weekly" | "custom";
export type GoalStatus = "active" | "completed" | "failed";
export type Theme = "light" | "dark" | "system";
export type WeekStartDay = 0 | 1; // 0 = Sunday, 1 = Monday
export type DefaultView = "dashboard" | "habits" | "stats";
export type Locale = "en" | "fr";

// ── Profile ──────────────────────────────────────────────────────────────────

export interface ProfileSettings {
  weekStartDay: WeekStartDay;
  defaultView: DefaultView;
  theme: Theme;
  locale: Locale;
}

export interface Profile {
  id: string;
  name: string;
  avatar: string;
  color: string;
  createdAt: Date;
  settings: ProfileSettings;
  xp: number;
  level: number;
}

// ── Category ─────────────────────────────────────────────────────────────────

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  createdAt: Date;
  profileId: string;
}

// ── Habit ────────────────────────────────────────────────────────────────────

export interface Habit {
  id: string;
  name: string;
  description: string | null;
  frequency: Frequency;
  customDays: number[] | null; // [0-6] days of week
  targetCount: number;
  unit: string;
  color: string;
  icon: string;
  isArchived: boolean;
  createdAt: Date;
  categoryId: string | null;
  profileId: string;
  category?: Category | null;
  streak?: Streak | null;
}

// ── HabitLog ─────────────────────────────────────────────────────────────────

export interface HabitLog {
  id: string;
  habitId: string;
  date: string; // YYYY-MM-DD
  completed: boolean;
  value: number;
  note: string | null;
  createdAt: Date;
}

// ── Goal ─────────────────────────────────────────────────────────────────────

export interface Goal {
  id: string;
  habitId: string;
  profileId: string;
  targetDate: Date;
  targetValue: number;
  status: GoalStatus;
  createdAt: Date;
  completedAt: Date | null;
}

// ── Streak ───────────────────────────────────────────────────────────────────

export interface Streak {
  id: string;
  habitId: string;
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: string | null;
  updatedAt: Date;
}

// ── Composite / view types ───────────────────────────────────────────────────

export interface HabitWithDetails extends Habit {
  logs: HabitLog[];
  streak: Streak | null;
  goals: Goal[];
  todayLog: HabitLog | null;
}

export interface DashboardStats {
  totalHabits: number;
  completedToday: number;
  currentStreak: number;
  longestStreak: number;
  weekCompletionRate: number;
  monthCompletionRate: number;
  allTimeCompletionRate: number;
  xp: number;
  level: number;
}

// ── Server Action response shape ─────────────────────────────────────────────

export type ActionResult<T> =
  | { data: T; error: null }
  | { data: null; error: string };

// ── next-auth session augmentation ───────────────────────────────────────────

declare module "next-auth" {
  interface Session {
    profileId: string;
  }
  interface User {
    profileId: string;
  }
}

// JWT augmentation lives in auth.ts via next-auth callbacks
// (next-auth/jwt module not directly importable in next-auth v5 beta)
