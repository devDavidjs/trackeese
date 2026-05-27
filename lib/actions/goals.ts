"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { toISODate } from "@/lib/utils/dates";
import type { ActionResult } from "@/types";

async function getProfileId() {
  const session = await auth();
  return session?.profileId ?? null;
}

// ── Types ─────────────────────────────────────────────────────────────────────

export interface GoalWithProgress {
  id: string;
  targetDate: string;       // ISO date YYYY-MM-DD
  targetValue: number;
  currentValue: number;     // completed logs since goal creation
  status: "active" | "completed" | "failed";
  createdAt: string;
  completedAt: string | null;
  habit: {
    id: string;
    name: string;
    icon: string;
    color: string;
  };
}

// ── Schemas ───────────────────────────────────────────────────────────────────

const createGoalSchema = z.object({
  habitId: z.string().min(1, "Habit is required"),
  targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date"),
  targetValue: z.number().int().min(1, "Target must be at least 1"),
});

const updateGoalSchema = z.object({
  targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  targetValue: z.number().int().min(1).optional(),
  status: z.enum(["active", "completed", "failed"]).optional(),
});

// ── Helpers ───────────────────────────────────────────────────────────────────

function isoDateFromDateTime(dt: Date): string {
  return dt.toISOString().slice(0, 10);
}

async function computeProgress(
  habitId: string,
  createdAt: Date,
  targetDate: Date
): Promise<number> {
  const from = isoDateFromDateTime(createdAt);
  const to = isoDateFromDateTime(targetDate);
  const count = await prisma.habitLog.count({
    where: {
      habitId,
      completed: true,
      date: { gte: from, lte: to },
    },
  });
  return count;
}

// ── Actions ───────────────────────────────────────────────────────────────────

export async function listGoals(
  status?: "active" | "completed" | "failed"
): Promise<ActionResult<GoalWithProgress[]>> {
  const profileId = await getProfileId();
  if (!profileId) return { data: null, error: "Unauthorized" };

  const goals = await prisma.goal.findMany({
    where: { profileId, ...(status ? { status } : {}) },
    include: { habit: { select: { id: true, name: true, icon: true, color: true } } },
    orderBy: [{ status: "asc" }, { targetDate: "asc" }],
  });

  // Auto-fail goals whose deadline has passed and are still active
  const today = toISODate(new Date());
  const toFail = goals.filter(
    (g) => g.status === "active" && isoDateFromDateTime(g.targetDate) < today
  );
  if (toFail.length > 0) {
    await Promise.all(
      toFail.map((g) =>
        prisma.goal.update({ where: { id: g.id }, data: { status: "failed" } })
      )
    );
    // Refresh after update
    const refreshed = await prisma.goal.findMany({
      where: { profileId, ...(status ? { status } : {}) },
      include: { habit: { select: { id: true, name: true, icon: true, color: true } } },
      orderBy: [{ status: "asc" }, { targetDate: "asc" }],
    });
    const result = await Promise.all(
      refreshed.map(async (g) => ({
        id: g.id,
        targetDate: isoDateFromDateTime(g.targetDate),
        targetValue: g.targetValue,
        currentValue: await computeProgress(g.habitId, g.createdAt, g.targetDate),
        status: g.status as "active" | "completed" | "failed",
        createdAt: isoDateFromDateTime(g.createdAt),
        completedAt: g.completedAt ? isoDateFromDateTime(g.completedAt) : null,
        habit: g.habit,
      }))
    );
    return { data: result, error: null };
  }

  const result = await Promise.all(
    goals.map(async (g) => ({
      id: g.id,
      targetDate: isoDateFromDateTime(g.targetDate),
      targetValue: g.targetValue,
      currentValue: await computeProgress(g.habitId, g.createdAt, g.targetDate),
      status: g.status as "active" | "completed" | "failed",
      createdAt: isoDateFromDateTime(g.createdAt),
      completedAt: g.completedAt ? isoDateFromDateTime(g.completedAt) : null,
      habit: g.habit,
    }))
  );

  return { data: result, error: null };
}

export async function createGoal(
  raw: unknown
): Promise<ActionResult<GoalWithProgress>> {
  const profileId = await getProfileId();
  if (!profileId) return { data: null, error: "Unauthorized" };

  const parsed = createGoalSchema.safeParse(raw);
  if (!parsed.success) return { data: null, error: parsed.error.issues[0].message };

  const { habitId, targetDate, targetValue } = parsed.data;

  // Verify habit belongs to this profile
  const habit = await prisma.habit.findFirst({
    where: { id: habitId, profileId },
    select: { id: true, name: true, icon: true, color: true },
  });
  if (!habit) return { data: null, error: "Habit not found" };

  const targetDateTime = new Date(`${targetDate}T23:59:59.000Z`);

  const goal = await prisma.goal.create({
    data: { habitId, profileId, targetDate: targetDateTime, targetValue, status: "active" },
    include: { habit: { select: { id: true, name: true, icon: true, color: true } } },
  });

  revalidatePath("/goals");

  const currentValue = await computeProgress(habitId, goal.createdAt, goal.targetDate);
  return {
    data: {
      id: goal.id,
      targetDate: isoDateFromDateTime(goal.targetDate),
      targetValue: goal.targetValue,
      currentValue,
      status: "active",
      createdAt: isoDateFromDateTime(goal.createdAt),
      completedAt: null,
      habit: goal.habit,
    },
    error: null,
  };
}

export async function updateGoal(
  id: string,
  raw: unknown
): Promise<ActionResult<{ id: string }>> {
  const profileId = await getProfileId();
  if (!profileId) return { data: null, error: "Unauthorized" };

  const parsed = updateGoalSchema.safeParse(raw);
  if (!parsed.success) return { data: null, error: parsed.error.issues[0].message };

  const existing = await prisma.goal.findFirst({ where: { id, profileId } });
  if (!existing) return { data: null, error: "Goal not found" };

  const { targetDate, targetValue, status } = parsed.data;

  await prisma.goal.update({
    where: { id },
    data: {
      ...(targetDate ? { targetDate: new Date(`${targetDate}T23:59:59.000Z`) } : {}),
      ...(targetValue !== undefined ? { targetValue } : {}),
      ...(status ? { status, completedAt: status === "completed" ? new Date() : null } : {}),
    },
  });

  revalidatePath("/goals");
  return { data: { id }, error: null };
}

export async function deleteGoal(id: string): Promise<ActionResult<{ id: string }>> {
  const profileId = await getProfileId();
  if (!profileId) return { data: null, error: "Unauthorized" };

  const existing = await prisma.goal.findFirst({ where: { id, profileId } });
  if (!existing) return { data: null, error: "Goal not found" };

  await prisma.goal.delete({ where: { id } });
  revalidatePath("/goals");
  return { data: { id }, error: null };
}

/** Call this after toggling a habit log to auto-complete goals */
export async function checkGoalCompletion(habitId: string): Promise<void> {
  const activeGoals = await prisma.goal.findMany({
    where: { habitId, status: "active" },
  });

  for (const goal of activeGoals) {
    const count = await computeProgress(habitId, goal.createdAt, goal.targetDate);
    if (count >= goal.targetValue) {
      await prisma.goal.update({
        where: { id: goal.id },
        data: { status: "completed", completedAt: new Date() },
      });
    }
  }
}
