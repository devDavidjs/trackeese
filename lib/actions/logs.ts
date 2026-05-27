"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { today } from "@/lib/utils/dates";
import { addXp } from "@/lib/actions/profiles";
import { checkGoalCompletion } from "@/lib/actions/goals";
import type { ActionResult, HabitLog } from "@/types";

const STREAK_MILESTONES = [7, 30, 100, 365];

async function getProfileId(): Promise<string | null> {
  const session = await auth();
  return session?.profileId ?? null;
}

/**
 * Toggle a habit log for a given date.
 * Returns the upserted log and any streak milestone hit.
 */
export async function toggleHabitLog(
  habitId: string,
  date: string = today()
): Promise<
  ActionResult<{
    log: HabitLog;
    milestone: number | null;
    currentStreak: number;
  }>
> {
  const profileId = await getProfileId();
  if (!profileId) return { data: null, error: "Not authenticated" };

  try {
    // Verify ownership
    const habit = await prisma.habit.findFirst({
      where: { id: habitId, profileId },
    });
    if (!habit) return { data: null, error: "Habit not found" };

    // Check existing log
    const existing = await prisma.habitLog.findUnique({
      where: { habitId_date: { habitId, date } },
    });

    const newCompleted = !existing?.completed;
    const newValue = newCompleted ? habit.targetCount : 0;

    const log = await prisma.habitLog.upsert({
      where: { habitId_date: { habitId, date } },
      create: { habitId, date, completed: newCompleted, value: newValue },
      update: { completed: newCompleted, value: newValue },
    });

    // Recompute streak
    const { currentStreak, milestone } = await recomputeStreak(habitId, date);

    // Award XP on completion
    if (newCompleted) {
      await addXp(profileId, 10);
      // Auto-complete any goals that have now been reached
      await checkGoalCompletion(habitId);
    }

    // Award milestone XP
    if (milestone) {
      await addXp(profileId, 50);
    }

    revalidatePath("/");

    return {
      data: {
        log: {
          id: log.id,
          habitId: log.habitId,
          date: log.date,
          completed: log.completed,
          value: log.value,
          note: log.note,
          createdAt: log.createdAt,
        },
        milestone,
        currentStreak,
      },
      error: null,
    };
  } catch (err) {
    console.error(err);
    return { data: null, error: "Failed to toggle log" };
  }
}

/** Update just the value count for a habit log (for counter-style habits) */
export async function updateLogValue(
  habitId: string,
  date: string,
  value: number
): Promise<ActionResult<HabitLog>> {
  const profileId = await getProfileId();
  if (!profileId) return { data: null, error: "Not authenticated" };

  try {
    const habit = await prisma.habit.findFirst({
      where: { id: habitId, profileId },
    });
    if (!habit) return { data: null, error: "Habit not found" };

    const completed = value >= habit.targetCount;

    const log = await prisma.habitLog.upsert({
      where: { habitId_date: { habitId, date } },
      create: { habitId, date, completed, value },
      update: { completed, value },
    });

    if (completed) {
      await recomputeStreak(habitId, date);
      await addXp(profileId, 10);
    }

    revalidatePath("/");

    return {
      data: {
        id: log.id,
        habitId: log.habitId,
        date: log.date,
        completed: log.completed,
        value: log.value,
        note: log.note,
        createdAt: log.createdAt,
      },
      error: null,
    };
  } catch (err) {
    console.error(err);
    return { data: null, error: "Failed to update log" };
  }
}

// ── Streak engine ─────────────────────────────────────────────────────────────

async function recomputeStreak(
  habitId: string,
  _triggeredDate: string
): Promise<{ currentStreak: number; milestone: number | null }> {
  const logs = await prisma.habitLog.findMany({
    where: { habitId, completed: true },
    orderBy: { date: "asc" },
  });

  let currentStreak = 0;
  let longestStreak = 0;
  let streak = 0;
  let prevDate: Date | null = null;
  let lastDate: string | null = null;

  for (const log of logs) {
    const d = new Date(log.date + "T12:00:00");
    if (!prevDate) {
      streak = 1;
    } else {
      const diff = Math.round(
        (d.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      streak = diff === 1 ? streak + 1 : 1;
    }
    if (streak > longestStreak) longestStreak = streak;
    prevDate = d;
    lastDate = log.date;
  }

  // Is the streak still active?
  if (lastDate) {
    const todayDate = new Date();
    todayDate.setHours(12, 0, 0, 0);
    const lastCompleted = new Date(lastDate + "T12:00:00");
    const diffDays = Math.round(
      (todayDate.getTime() - lastCompleted.getTime()) / (1000 * 60 * 60 * 24)
    );
    currentStreak = diffDays <= 1 ? streak : 0;
  }

  const existingStreak = await prisma.streak.findUnique({ where: { habitId } });
  const prevCurrent = existingStreak?.currentStreak ?? 0;

  await prisma.streak.upsert({
    where: { habitId },
    create: { habitId, currentStreak, longestStreak, lastCompletedDate: lastDate },
    update: { currentStreak, longestStreak, lastCompletedDate: lastDate },
  });

  // Check for milestone (only trigger on increase)
  let milestone: number | null = null;
  if (currentStreak > prevCurrent) {
    for (const m of STREAK_MILESTONES) {
      if (currentStreak >= m && prevCurrent < m) {
        milestone = m;
      }
    }
  }

  return { currentStreak, milestone };
}
