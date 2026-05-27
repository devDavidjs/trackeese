"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import type { ActionResult, Category } from "@/types";

async function getProfileId(): Promise<string | null> {
  const session = await auth();
  return session?.profileId ?? null;
}

const CategorySchema = z.object({
  name: z.string().min(1, "Name required").max(48),
  icon: z.string().min(1).default("📁"),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Invalid color")
    .default("#6366f1"),
});

// ── Read ──────────────────────────────────────────────────────────────────────

export async function listCategories(): Promise<ActionResult<Category[]>> {
  const profileId = await getProfileId();
  if (!profileId) return { data: null, error: "Not authenticated" };

  try {
    const rows = await prisma.category.findMany({
      where: { profileId },
      orderBy: { createdAt: "asc" },
    });
    return { data: rows as Category[], error: null };
  } catch (err) {
    console.error(err);
    return { data: null, error: "Failed to load categories" };
  }
}

export async function getCategoryStats(): Promise<
  ActionResult<(Category & { habitCount: number; completionRate: number })[]>
> {
  const profileId = await getProfileId();
  if (!profileId) return { data: null, error: "Not authenticated" };

  try {
    const categories = await prisma.category.findMany({
      where: { profileId },
      include: { habits: { where: { isArchived: false } } },
    });

    const result = await Promise.all(
      categories.map(async (cat) => {
        const habitIds = cat.habits.map((h) => h.id);
        const total = await prisma.habitLog.count({
          where: { habitId: { in: habitIds } },
        });
        const completed = await prisma.habitLog.count({
          where: { habitId: { in: habitIds }, completed: true },
        });
        return {
          ...(cat as Category),
          habitCount: cat.habits.length,
          completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
        };
      })
    );
    return { data: result, error: null };
  } catch (err) {
    console.error(err);
    return { data: null, error: "Failed to load category stats" };
  }
}

// ── Mutations ─────────────────────────────────────────────────────────────────

export async function createCategory(
  input: z.infer<typeof CategorySchema>
): Promise<ActionResult<Category>> {
  const profileId = await getProfileId();
  if (!profileId) return { data: null, error: "Not authenticated" };

  const parsed = CategorySchema.safeParse(input);
  if (!parsed.success) return { data: null, error: parsed.error.issues[0].message };

  try {
    const row = await prisma.category.create({
      data: { ...parsed.data, profileId },
    });
    revalidatePath("/");
    return { data: row as Category, error: null };
  } catch (err) {
    console.error(err);
    return { data: null, error: "Failed to create category" };
  }
}

export async function updateCategory(
  id: string,
  input: Partial<z.infer<typeof CategorySchema>>
): Promise<ActionResult<Category>> {
  const profileId = await getProfileId();
  if (!profileId) return { data: null, error: "Not authenticated" };

  const parsed = CategorySchema.partial().safeParse(input);
  if (!parsed.success) return { data: null, error: parsed.error.issues[0].message };

  try {
    const existing = await prisma.category.findFirst({ where: { id, profileId } });
    if (!existing) return { data: null, error: "Category not found" };

    const row = await prisma.category.update({ where: { id }, data: parsed.data });
    revalidatePath("/");
    return { data: row as Category, error: null };
  } catch (err) {
    console.error(err);
    return { data: null, error: "Failed to update category" };
  }
}

export async function deleteCategory(id: string): Promise<ActionResult<{ id: string }>> {
  const profileId = await getProfileId();
  if (!profileId) return { data: null, error: "Not authenticated" };

  try {
    const existing = await prisma.category.findFirst({ where: { id, profileId } });
    if (!existing) return { data: null, error: "Category not found" };

    // Null out categoryId on associated habits (schema: SetNull)
    await prisma.category.delete({ where: { id } });
    revalidatePath("/");
    return { data: { id }, error: null };
  } catch (err) {
    console.error(err);
    return { data: null, error: "Failed to delete category" };
  }
}
