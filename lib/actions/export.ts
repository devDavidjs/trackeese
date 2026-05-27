"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/types";

async function getProfileId() {
  const session = await auth();
  return session?.profileId ?? null;
}

// ── Export ────────────────────────────────────────────────────────────────────

export interface ExportPayload {
  version: 1;
  exportedAt: string;
  profile: {
    name: string;
    avatar: string;
    color: string;
    settings: string;
    xp: number;
    level: number;
  };
  categories: Array<{
    id: string;
    name: string;
    icon: string;
    color: string;
  }>;
  habits: Array<{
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
    categoryId: string | null;
  }>;
  logs: Array<{
    habitId: string;
    date: string;
    completed: boolean;
    value: number;
    note: string | null;
  }>;
  goals: Array<{
    habitId: string;
    targetDate: string;
    targetValue: number;
    status: string;
  }>;
}

export async function exportProfile(): Promise<ActionResult<ExportPayload>> {
  const profileId = await getProfileId();
  if (!profileId) return { data: null, error: "Unauthorized" };

  const profile = await prisma.profile.findUnique({ where: { id: profileId } });
  if (!profile) return { data: null, error: "Profile not found" };

  const [categories, habits, goals] = await Promise.all([
    prisma.category.findMany({ where: { profileId } }),
    prisma.habit.findMany({ where: { profileId } }),
    prisma.goal.findMany({ where: { profileId } }),
  ]);

  const habitIds = habits.map((h) => h.id);
  const logs = await prisma.habitLog.findMany({
    where: { habitId: { in: habitIds } },
    orderBy: { date: "asc" },
  });

  return {
    data: {
      version: 1,
      exportedAt: new Date().toISOString(),
      profile: {
        name: profile.name,
        avatar: profile.avatar,
        color: profile.color,
        settings: profile.settings,
        xp: profile.xp,
        level: profile.level,
      },
      categories: categories.map((c) => ({
        id: c.id,
        name: c.name,
        icon: c.icon,
        color: c.color,
      })),
      habits: habits.map((h) => ({
        id: h.id,
        name: h.name,
        description: h.description,
        frequency: h.frequency,
        customDays: h.customDays,
        targetCount: h.targetCount,
        unit: h.unit,
        color: h.color,
        icon: h.icon,
        isArchived: h.isArchived,
        categoryId: h.categoryId,
      })),
      logs: logs.map((l) => ({
        habitId: l.habitId,
        date: l.date,
        completed: l.completed,
        value: l.value,
        note: l.note,
      })),
      goals: goals.map((g) => ({
        habitId: g.habitId,
        targetDate: g.targetDate.toISOString().slice(0, 10),
        targetValue: g.targetValue,
        status: g.status,
      })),
    },
    error: null,
  };
}

// ── Import ────────────────────────────────────────────────────────────────────

const ImportSchema = z.object({
  version: z.literal(1),
  profile: z.object({
    name: z.string(),
    avatar: z.string(),
    color: z.string(),
    settings: z.string(),
    xp: z.number().default(0),
    level: z.number().default(1),
  }),
  categories: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      icon: z.string(),
      color: z.string(),
    })
  ),
  habits: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      description: z.string().nullable(),
      frequency: z.string(),
      customDays: z.string().nullable(),
      targetCount: z.number(),
      unit: z.string(),
      color: z.string(),
      icon: z.string(),
      isArchived: z.boolean(),
      categoryId: z.string().nullable(),
    })
  ),
  logs: z.array(
    z.object({
      habitId: z.string(),
      date: z.string(),
      completed: z.boolean(),
      value: z.number(),
      note: z.string().nullable(),
    })
  ),
  goals: z
    .array(
      z.object({
        habitId: z.string(),
        targetDate: z.string(),
        targetValue: z.number(),
        status: z.string(),
      })
    )
    .default([]),
});

export async function importProfile(
  raw: unknown
): Promise<ActionResult<{ imported: true }>> {
  const profileId = await getProfileId();
  if (!profileId) return { data: null, error: "Unauthorized" };

  const parsed = ImportSchema.safeParse(raw);
  if (!parsed.success) {
    return { data: null, error: `Invalid import file: ${parsed.error.issues[0].message}` };
  }

  const { profile, categories, habits, logs, goals } = parsed.data;

  // Category ID remapping (imported IDs → new IDs for this profile)
  const catIdMap = new Map<string, string>();
  // Habit ID remapping
  const habitIdMap = new Map<string, string>();

  await prisma.$transaction(async (tx) => {
    // 1. Update profile metadata
    await tx.profile.update({
      where: { id: profileId },
      data: {
        name: profile.name,
        avatar: profile.avatar,
        color: profile.color,
        settings: profile.settings,
        xp: profile.xp,
        level: profile.level,
      },
    });

    // 2. Wipe existing data (cascade will handle children)
    await tx.category.deleteMany({ where: { profileId } });
    await tx.habit.deleteMany({ where: { profileId } });

    // 3. Re-create categories
    for (const cat of categories) {
      const created = await tx.category.create({
        data: { profileId, name: cat.name, icon: cat.icon, color: cat.color },
      });
      catIdMap.set(cat.id, created.id);
    }

    // 4. Re-create habits
    for (const habit of habits) {
      const newCatId = habit.categoryId ? catIdMap.get(habit.categoryId) ?? null : null;
      const created = await tx.habit.create({
        data: {
          profileId,
          categoryId: newCatId,
          name: habit.name,
          description: habit.description,
          frequency: habit.frequency,
          customDays: habit.customDays,
          targetCount: habit.targetCount,
          unit: habit.unit,
          color: habit.color,
          icon: habit.icon,
          isArchived: habit.isArchived,
        },
      });
      habitIdMap.set(habit.id, created.id);
    }

    // 5. Re-create logs
    for (const log of logs) {
      const newHabitId = habitIdMap.get(log.habitId);
      if (!newHabitId) continue;
      await tx.habitLog.upsert({
        where: { habitId_date: { habitId: newHabitId, date: log.date } },
        create: {
          habitId: newHabitId,
          date: log.date,
          completed: log.completed,
          value: log.value,
          note: log.note,
        },
        update: {
          completed: log.completed,
          value: log.value,
          note: log.note,
        },
      });
    }

    // 6. Re-create goals
    for (const goal of goals) {
      const newHabitId = habitIdMap.get(goal.habitId);
      if (!newHabitId) continue;
      await tx.goal.create({
        data: {
          profileId,
          habitId: newHabitId,
          targetDate: new Date(`${goal.targetDate}T23:59:59.000Z`),
          targetValue: goal.targetValue,
          status: goal.status,
        },
      });
    }
  });

  revalidatePath("/");
  return { data: { imported: true }, error: null };
}
