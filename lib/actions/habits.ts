"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { habitDueOn, today, lastNDays, currentWeekDays } from "@/lib/utils/dates";
import type { ActionResult, Habit, HabitLog, DashboardStats } from "@/types";

// ── Helpers ───────────────────────────────────────────────────────────────────

async function getProfileId(): Promise<string | null> {
  const session = await auth();
  return session?.profileId ?? null;
}

function mapHabit(h: {
  id: string;
  name: string;
  description: string | null;
  frequency: string;
  customDays: string | null;
  targetCount: number;
  unit: string;
  color: string;
  icon: string;
  isArchived: boolean;
  createdAt: Date;
  categoryId: string | null;
  profileId: string;
}): Habit {
  return {
    ...h,
    frequency: h.frequency as Habit["frequency"],
    customDays: h.customDays ? JSON.parse(h.customDays) : null,
  };
}

// ── Read actions ──────────────────────────────────────────────────────────────

/** All non-archived habits for the current profile */
export async function listHabits(
  includeArchived = false
): Promise<ActionResult<Habit[]>> {
  const profileId = await getProfileId();
  if (!profileId) return { data: null, error: "Not authenticated" };

  try {
    const rows = await prisma.habit.findMany({
      where: { profileId, ...(includeArchived ? {} : { isArchived: false }) },
      orderBy: { createdAt: "asc" },
      include: { category: true, streak: true },
    });
    return { data: rows.map(mapHabit), error: null };
  } catch (err) {
    console.error(err);
    return { data: null, error: "Failed to load habits" };
  }
}

/** Habits due today (respects frequency/customDays) */
export async function getTodayHabits(): Promise<
  ActionResult<(Habit & { todayLog: HabitLog | null })[]>
> {
  const profileId = await getProfileId();
  if (!profileId) return { data: null, error: "Not authenticated" };

  const todayStr = today();

  try {
    const habits = await prisma.habit.findMany({
      where: { profileId, isArchived: false },
      orderBy: { createdAt: "asc" },
      include: {
        category: true,
        streak: true,
        logs: { where: { date: todayStr } },
      },
    });

    // Filter to habits due today
    const profile = await prisma.profile.findUnique({ where: { id: profileId } });
    const settings = profile?.settings
      ? JSON.parse(profile.settings)
      : { weekStartDay: 1 };
    const weekStartDay: 0 | 1 = settings.weekStartDay ?? 1;

    const dueToday = habits.filter((h) =>
      habitDueOn(h.frequency, h.customDays, todayStr, weekStartDay)
    );

    const result = dueToday.map((h) => ({
      ...mapHabit(h),
      todayLog: h.logs[0]
        ? {
            id: h.logs[0].id,
            habitId: h.logs[0].habitId,
            date: h.logs[0].date,
            completed: h.logs[0].completed,
            value: h.logs[0].value,
            note: h.logs[0].note,
            createdAt: h.logs[0].createdAt,
          }
        : null,
    }));

    return { data: result, error: null };
  } catch (err) {
    console.error(err);
    return { data: null, error: "Failed to load today's habits" };
  }
}

/** Dashboard aggregate stats */
export async function getDashboardStats(): Promise<ActionResult<DashboardStats>> {
  const profileId = await getProfileId();
  if (!profileId) return { data: null, error: "Not authenticated" };

  try {
    const profile = await prisma.profile.findUnique({ where: { id: profileId } });
    if (!profile) return { data: null, error: "Profile not found" };

    const settings = profile.settings ? JSON.parse(profile.settings) : {};
    const weekStartDay: 0 | 1 = settings.weekStartDay ?? 1;

    const habits = await prisma.habit.findMany({
      where: { profileId, isArchived: false },
      include: { streak: true },
    });

    const todayStr = today();
    const weekDays = currentWeekDays(weekStartDay);
    const last30 = lastNDays(30);

    // Today completion
    const dueToday = habits.filter((h) =>
      habitDueOn(h.frequency, h.customDays, todayStr, weekStartDay)
    );
    const todayLogs = await prisma.habitLog.findMany({
      where: { habitId: { in: dueToday.map((h) => h.id) }, date: todayStr, completed: true },
    });
    const completedToday = todayLogs.length;

    // Week completion rate
    const weekHabitDays = habits.flatMap((h) =>
      weekDays.filter((d) => habitDueOn(h.frequency, h.customDays, d, weekStartDay))
        .map((d) => ({ habitId: h.id, date: d }))
    );
    let weekCompleted = 0;
    if (weekHabitDays.length > 0) {
      weekCompleted = await prisma.habitLog.count({
        where: {
          OR: weekHabitDays.map(({ habitId, date }) => ({ habitId, date })),
          completed: true,
        },
      });
    }
    const weekRate = weekHabitDays.length > 0
      ? Math.round((weekCompleted / weekHabitDays.length) * 100)
      : 0;

    // Month completion rate
    const monthHabitDays = habits.flatMap((h) =>
      last30.filter((d) => habitDueOn(h.frequency, h.customDays, d, weekStartDay))
        .map((d) => ({ habitId: h.id, date: d }))
    );
    let monthCompleted = 0;
    if (monthHabitDays.length > 0) {
      monthCompleted = await prisma.habitLog.count({
        where: {
          OR: monthHabitDays.map(({ habitId, date }) => ({ habitId, date })),
          completed: true,
        },
      });
    }
    const monthRate = monthHabitDays.length > 0
      ? Math.round((monthCompleted / monthHabitDays.length) * 100)
      : 0;

    // Streak stats (across all habits)
    const streaks = habits.map((h) => h.streak).filter(Boolean);
    const currentStreak = streaks.length
      ? Math.max(...streaks.map((s) => s!.currentStreak))
      : 0;
    const longestStreak = streaks.length
      ? Math.max(...streaks.map((s) => s!.longestStreak))
      : 0;

    // All-time completion
    const allLogs = await prisma.habitLog.count({
      where: { habitId: { in: habits.map((h) => h.id) } },
    });
    const completedAll = await prisma.habitLog.count({
      where: { habitId: { in: habits.map((h) => h.id) }, completed: true },
    });
    const allTimeRate = allLogs > 0 ? Math.round((completedAll / allLogs) * 100) : 0;

    return {
      data: {
        totalHabits: dueToday.length,
        completedToday,
        currentStreak,
        longestStreak,
        weekCompletionRate: weekRate,
        monthCompletionRate: monthRate,
        allTimeCompletionRate: allTimeRate,
        xp: profile.xp,
        level: profile.level,
      },
      error: null,
    };
  } catch (err) {
    console.error(err);
    return { data: null, error: "Failed to load stats" };
  }
}

// ── Mutations ─────────────────────────────────────────────────────────────────

const CreateHabitSchema = z.object({
  name: z.string().min(1, "Name required").max(64),
  description: z.string().max(256).optional(),
  frequency: z.enum(["daily", "weekly", "custom"]).default("daily"),
  customDays: z.array(z.number().int().min(0).max(6)).optional(),
  targetCount: z.number().int().min(1).default(1),
  unit: z.string().max(32).default("times"),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#6366f1"),
  icon: z.string().default("✅"),
  categoryId: z.string().optional().nullable(),
});

export async function createHabit(
  input: z.infer<typeof CreateHabitSchema>
): Promise<ActionResult<Habit>> {
  const profileId = await getProfileId();
  if (!profileId) return { data: null, error: "Not authenticated" };

  const parsed = CreateHabitSchema.safeParse(input);
  if (!parsed.success) return { data: null, error: parsed.error.issues[0].message };

  const { customDays, ...rest } = parsed.data;

  try {
    const habit = await prisma.habit.create({
      data: {
        ...rest,
        customDays: customDays ? JSON.stringify(customDays) : null,
        profileId,
      },
    });
    // Create a streak record
    await prisma.streak.create({ data: { habitId: habit.id } });

    revalidatePath("/");
    return { data: mapHabit(habit), error: null };
  } catch (err) {
    console.error(err);
    return { data: null, error: "Failed to create habit" };
  }
}

export async function updateHabit(
  id: string,
  input: Partial<z.infer<typeof CreateHabitSchema>>
): Promise<ActionResult<Habit>> {
  const profileId = await getProfileId();
  if (!profileId) return { data: null, error: "Not authenticated" };

  try {
    const existing = await prisma.habit.findFirst({ where: { id, profileId } });
    if (!existing) return { data: null, error: "Habit not found" };

    const { customDays, ...rest } = input;
    const habit = await prisma.habit.update({
      where: { id },
      data: {
        ...rest,
        ...(customDays !== undefined
          ? { customDays: customDays ? JSON.stringify(customDays) : null }
          : {}),
      },
    });
    revalidatePath("/");
    return { data: mapHabit(habit), error: null };
  } catch (err) {
    console.error(err);
    return { data: null, error: "Failed to update habit" };
  }
}

export async function archiveHabit(id: string): Promise<ActionResult<{ id: string }>> {
  const profileId = await getProfileId();
  if (!profileId) return { data: null, error: "Not authenticated" };

  try {
    await prisma.habit.updateMany({
      where: { id, profileId },
      data: { isArchived: true },
    });
    revalidatePath("/");
    return { data: { id }, error: null };
  } catch (err) {
    console.error(err);
    return { data: null, error: "Failed to archive habit" };
  }
}

export async function unarchiveHabit(id: string): Promise<ActionResult<Habit>> {
  const profileId = await getProfileId();
  if (!profileId) return { data: null, error: "Not authenticated" };

  try {
    const existing = await prisma.habit.findFirst({ where: { id, profileId } });
    if (!existing) return { data: null, error: "Habit not found" };

    const habit = await prisma.habit.update({
      where: { id },
      data: { isArchived: false },
    });
    revalidatePath("/");
    return { data: mapHabit(habit), error: null };
  } catch (err) {
    console.error(err);
    return { data: null, error: "Failed to unarchive habit" };
  }
}
