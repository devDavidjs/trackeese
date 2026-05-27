"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { habitDueOn, lastNDays, toISODate } from "@/lib/utils/dates";
import { subDays, format, eachWeekOfInterval, eachMonthOfInterval } from "date-fns";

async function getProfileId() {
  const session = await auth();
  return session?.profileId ?? null;
}

// ── Types ─────────────────────────────────────────────────────────────────────

export interface HeatmapDay {
  date: string;         // YYYY-MM-DD
  completed: number;
  total: number;        // habits due that day
  rate: number;         // 0-1
}

export interface TrendBar {
  label: string;        // "Mon 19" or "Jan"
  completed: number;
  total: number;
  rate: number;
}

export interface CategorySegment {
  name: string;
  icon: string;
  color: string;
  completionRate: number;
  habitCount: number;
  completedLogs: number;
  totalLogs: number;
}

export interface StreakRow {
  habitId: string;
  habitName: string;
  habitIcon: string;
  habitColor: string;
  currentStreak: number;
  longestStreak: number;
  lastCompleted: string | null;
}

export interface StatsOverview {
  totalHabits: number;
  totalLogs: number;
  completedLogs: number;
  allTimeRate: number;
  bestCurrentStreak: number;
  bestEverStreak: number;
  xp: number;
  level: number;
  profileName: string;
  profileAvatar: string;
  profileColor: string;
}

// ── Actions ───────────────────────────────────────────────────────────────────

/** 365-day heatmap data: completion ratio per day */
export async function getHeatmapData(): Promise<HeatmapDay[]> {
  const profileId = await getProfileId();
  if (!profileId) return [];

  const days = lastNDays(365);
  const profile = await prisma.profile.findUnique({ where: { id: profileId } });
  const settings = profile?.settings ? JSON.parse(profile.settings) : {};
  const weekStartDay: 0 | 1 = settings.weekStartDay ?? 1;

  const habits = await prisma.habit.findMany({
    where: { profileId, isArchived: false },
    select: { id: true, frequency: true, customDays: true },
  });

  const logs = await prisma.habitLog.findMany({
    where: {
      habitId: { in: habits.map((h) => h.id) },
      date: { in: days },
    },
    select: { habitId: true, date: true, completed: true },
  });

  // Index logs: date → habitId → completed
  const logIndex = new Map<string, Map<string, boolean>>();
  for (const log of logs) {
    if (!logIndex.has(log.date)) logIndex.set(log.date, new Map());
    logIndex.get(log.date)!.set(log.habitId, log.completed);
  }

  return days.map((date) => {
    const dueHabits = habits.filter((h) =>
      habitDueOn(h.frequency, h.customDays, date, weekStartDay)
    );
    const dayLogs = logIndex.get(date);
    const completed = dueHabits.filter(
      (h) => dayLogs?.get(h.id) === true
    ).length;
    const total = dueHabits.length;
    return {
      date,
      completed,
      total,
      rate: total > 0 ? completed / total : 0,
    };
  });
}

/** Weekly trend for a specific habit (last 12 weeks) */
export async function getHabitWeeklyTrend(habitId: string): Promise<TrendBar[]> {
  const profileId = await getProfileId();
  if (!profileId) return [];

  const habit = await prisma.habit.findFirst({
    where: { id: habitId, profileId },
    select: { id: true, frequency: true, customDays: true },
  });
  if (!habit) return [];

  const profile = await prisma.profile.findUnique({ where: { id: profileId } });
  const settings = profile?.settings ? JSON.parse(profile.settings) : {};
  const weekStartDay: 0 | 1 = settings.weekStartDay ?? 1;

  const end = new Date();
  const start = subDays(end, 12 * 7);
  const weeks = eachWeekOfInterval({ start, end }, { weekStartsOn: weekStartDay });

  const logs = await prisma.habitLog.findMany({
    where: { habitId, date: { gte: toISODate(start) } },
    select: { date: true, completed: true },
  });
  const logMap = new Map(logs.map((l) => [l.date, l.completed]));

  return weeks.map((weekStart) => {
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(weekStart);
      d.setDate(d.getDate() + i);
      return toISODate(d);
    }).filter((d) => d <= toISODate(new Date()));

    const due = days.filter((d) =>
      habitDueOn(habit.frequency, habit.customDays, d, weekStartDay)
    );
    const completed = due.filter((d) => logMap.get(d) === true).length;

    return {
      label: format(weekStart, "MMM d"),
      completed,
      total: due.length,
      rate: due.length > 0 ? Math.round((completed / due.length) * 100) : 0,
    };
  });
}

/** Monthly trend for a specific habit (last 12 months) */
export async function getHabitMonthlyTrend(habitId: string): Promise<TrendBar[]> {
  const profileId = await getProfileId();
  if (!profileId) return [];

  const habit = await prisma.habit.findFirst({
    where: { id: habitId, profileId },
    select: { id: true, frequency: true, customDays: true, createdAt: true },
  });
  if (!habit) return [];

  const profile = await prisma.profile.findUnique({ where: { id: profileId } });
  const settings = profile?.settings ? JSON.parse(profile.settings) : {};
  const weekStartDay: 0 | 1 = settings.weekStartDay ?? 1;

  const end = new Date();
  const start = subDays(end, 365);
  const months = eachMonthOfInterval({ start, end });

  const logs = await prisma.habitLog.findMany({
    where: { habitId, date: { gte: toISODate(start) } },
    select: { date: true, completed: true },
  });
  const logMap = new Map(logs.map((l) => [l.date, l.completed]));

  return months.map((monthStart) => {
    const monthEnd = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0);
    const allDays: string[] = [];
    const cur = new Date(monthStart);
    while (cur <= monthEnd && cur <= end) {
      allDays.push(toISODate(new Date(cur)));
      cur.setDate(cur.getDate() + 1);
    }

    const due = allDays.filter((d) =>
      habitDueOn(habit.frequency, habit.customDays, d, weekStartDay)
    );
    const completed = due.filter((d) => logMap.get(d) === true).length;

    return {
      label: format(monthStart, "MMM yy"),
      completed,
      total: due.length,
      rate: due.length > 0 ? Math.round((completed / due.length) * 100) : 0,
    };
  });
}

/** Category completion breakdown for donut chart */
export async function getCategoryBreakdown(): Promise<CategorySegment[]> {
  const profileId = await getProfileId();
  if (!profileId) return [];

  const categories = await prisma.category.findMany({
    where: { profileId },
    include: {
      habits: {
        where: { isArchived: false },
        include: {
          logs: {
            select: { completed: true },
          },
        },
      },
    },
  });

  // Include uncategorized habits
  const uncategorized = await prisma.habit.findMany({
    where: { profileId, isArchived: false, categoryId: null },
    include: { logs: { select: { completed: true } } },
  });

  const segments: CategorySegment[] = [];

  for (const cat of categories) {
    if (cat.habits.length === 0) continue;
    const totalLogs = cat.habits.reduce((s, h) => s + h.logs.length, 0);
    const completedLogs = cat.habits.reduce(
      (s, h) => s + h.logs.filter((l) => l.completed).length,
      0
    );
    segments.push({
      name: cat.name,
      icon: cat.icon,
      color: cat.color,
      completionRate: totalLogs > 0 ? Math.round((completedLogs / totalLogs) * 100) : 0,
      habitCount: cat.habits.length,
      completedLogs,
      totalLogs,
    });
  }

  if (uncategorized.length > 0) {
    const totalLogs = uncategorized.reduce((s, h) => s + h.logs.length, 0);
    const completedLogs = uncategorized.reduce(
      (s, h) => s + h.logs.filter((l) => l.completed).length,
      0
    );
    segments.push({
      name: "Uncategorized",
      icon: "📦",
      color: "#94a3b8",
      completionRate: totalLogs > 0 ? Math.round((completedLogs / totalLogs) * 100) : 0,
      habitCount: uncategorized.length,
      completedLogs,
      totalLogs,
    });
  }

  return segments.sort((a, b) => b.completionRate - a.completionRate);
}

/** Streak leaderboard across all habits */
export async function getStreakLeaderboard(): Promise<StreakRow[]> {
  const profileId = await getProfileId();
  if (!profileId) return [];

  const streaks = await prisma.streak.findMany({
    where: { habit: { profileId } },
    include: { habit: { select: { name: true, icon: true, color: true, isArchived: true } } },
    orderBy: { longestStreak: "desc" },
  });

  return streaks
    .filter((s) => !s.habit.isArchived)
    .map((s) => ({
      habitId: s.habitId,
      habitName: s.habit.name,
      habitIcon: s.habit.icon,
      habitColor: s.habit.color,
      currentStreak: s.currentStreak,
      longestStreak: s.longestStreak,
      lastCompleted: s.lastCompletedDate,
    }));
}

/** Top-level stats overview */
export async function getStatsOverview(): Promise<StatsOverview | null> {
  const profileId = await getProfileId();
  if (!profileId) return null;

  const profile = await prisma.profile.findUnique({ where: { id: profileId } });
  if (!profile) return null;

  const habits = await prisma.habit.findMany({
    where: { profileId, isArchived: false },
    select: { id: true },
  });

  const [totalLogs, completedLogs] = await Promise.all([
    prisma.habitLog.count({ where: { habitId: { in: habits.map((h) => h.id) } } }),
    prisma.habitLog.count({ where: { habitId: { in: habits.map((h) => h.id) }, completed: true } }),
  ]);

  const streaks = await prisma.streak.findMany({
    where: { habitId: { in: habits.map((h) => h.id) } },
    select: { currentStreak: true, longestStreak: true },
  });

  return {
    totalHabits: habits.length,
    totalLogs,
    completedLogs,
    allTimeRate: totalLogs > 0 ? Math.round((completedLogs / totalLogs) * 100) : 0,
    bestCurrentStreak: streaks.length ? Math.max(...streaks.map((s) => s.currentStreak)) : 0,
    bestEverStreak: streaks.length ? Math.max(...streaks.map((s) => s.longestStreak)) : 0,
    xp: profile.xp,
    level: profile.level,
    profileName: profile.name,
    profileAvatar: profile.avatar,
    profileColor: profile.color,
  };
}

/** Habits list for the trend chart selector */
export async function getHabitsForSelector() {
  const profileId = await getProfileId();
  if (!profileId) return [];

  return prisma.habit.findMany({
    where: { profileId, isArchived: false },
    select: { id: true, name: true, icon: true, color: true },
    orderBy: { createdAt: "asc" },
  });
}
