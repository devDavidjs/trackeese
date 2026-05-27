"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import type { ActionResult, Profile, ProfileSettings } from "@/types";

// ── Zod schemas ───────────────────────────────────────────────────────────────

const ProfileSettingsSchema = z.object({
  weekStartDay: z.union([z.literal(0), z.literal(1)]).default(1),
  defaultView: z.enum(["dashboard", "habits", "stats"]).default("dashboard"),
  theme: z.enum(["light", "dark", "system"]).default("system"),
  locale: z.enum(["en", "fr"]).default("en"),
});

const CreateProfileSchema = z.object({
  name: z.string().min(1, "Name is required").max(32, "Max 32 characters"),
  avatar: z.string().min(1).default("🙂"),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Invalid hex color")
    .default("#6366f1"),
  settings: ProfileSettingsSchema.optional(),
});

const UpdateProfileSchema = CreateProfileSchema.partial().extend({
  id: z.string().min(1),
});

// ── Helpers ───────────────────────────────────────────────────────────────────

const DEFAULT_SETTINGS: ProfileSettings = {
  weekStartDay: 1,
  defaultView: "dashboard",
  theme: "system",
  locale: "en",
};

function parseSettings(raw: string): ProfileSettings {
  try {
    return ProfileSettingsSchema.parse(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function mapProfile(p: {
  id: string;
  name: string;
  avatar: string;
  color: string;
  createdAt: Date;
  settings: string;
  xp: number;
  level: number;
}): Profile {
  return {
    ...p,
    settings: parseSettings(p.settings),
  };
}

// ── Actions ───────────────────────────────────────────────────────────────────

/** List all profiles (for the profile picker — no auth required) */
export async function listProfiles(): Promise<ActionResult<Profile[]>> {
  try {
    const rows = await prisma.profile.findMany({
      orderBy: { createdAt: "asc" },
    });
    return { data: rows.map(mapProfile), error: null };
  } catch (err) {
    console.error(err);
    return { data: null, error: "Failed to load profiles" };
  }
}

/** Get the currently signed-in profile */
export async function getCurrentProfile(): Promise<ActionResult<Profile>> {
  try {
    const session = await auth();
    if (!session?.profileId) {
      return { data: null, error: "Not authenticated" };
    }
    const row = await prisma.profile.findUnique({
      where: { id: session.profileId },
    });
    if (!row) return { data: null, error: "Profile not found" };
    return { data: mapProfile(row), error: null };
  } catch (err) {
    console.error(err);
    return { data: null, error: "Failed to load profile" };
  }
}

/** Create a new profile */
export async function createProfile(
  input: z.infer<typeof CreateProfileSchema>
): Promise<ActionResult<Profile>> {
  const parsed = CreateProfileSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0].message };
  }

  const { name, avatar, color, settings } = parsed.data;

  try {
    const row = await prisma.profile.create({
      data: {
        name,
        avatar,
        color,
        settings: JSON.stringify(settings ?? DEFAULT_SETTINGS),
      },
    });
    revalidatePath("/select-profile");
    return { data: mapProfile(row), error: null };
  } catch (err) {
    console.error(err);
    return { data: null, error: "Failed to create profile" };
  }
}

/** Update an existing profile */
export async function updateProfile(
  input: z.infer<typeof UpdateProfileSchema>
): Promise<ActionResult<Profile>> {
  const parsed = UpdateProfileSchema.safeParse(input);
  if (!parsed.success) {
    return { data: null, error: parsed.error.issues[0].message };
  }

  const { id, name, avatar, color, settings } = parsed.data;

  // Ensure caller owns this profile
  const session = await auth();
  if (session?.profileId !== id) {
    return { data: null, error: "Unauthorized" };
  }

  try {
    // Merge settings with existing ones
    const existing = await prisma.profile.findUnique({ where: { id } });
    if (!existing) return { data: null, error: "Profile not found" };

    const existingSettings = parseSettings(existing.settings);
    const mergedSettings = settings
      ? { ...existingSettings, ...settings }
      : existingSettings;

    const row = await prisma.profile.update({
      where: { id },
      data: {
        ...(name !== undefined && { name }),
        ...(avatar !== undefined && { avatar }),
        ...(color !== undefined && { color }),
        settings: JSON.stringify(mergedSettings),
      },
    });
    revalidatePath("/");
    return { data: mapProfile(row), error: null };
  } catch (err) {
    console.error(err);
    return { data: null, error: "Failed to update profile" };
  }
}

/** Delete a profile (and all its cascading data) */
export async function deleteProfile(
  profileId: string
): Promise<ActionResult<{ id: string }>> {
  if (!profileId) return { data: null, error: "Profile ID required" };

  // Don't allow deleting the active profile
  const session = await auth();
  if (session?.profileId === profileId) {
    return { data: null, error: "Cannot delete the active profile" };
  }

  try {
    await prisma.profile.delete({ where: { id: profileId } });
    revalidatePath("/select-profile");
    return { data: { id: profileId }, error: null };
  } catch (err) {
    console.error(err);
    return { data: null, error: "Failed to delete profile" };
  }
}

/** Update profile XP and recalculate level */
export async function addXp(
  profileId: string,
  amount: number
): Promise<ActionResult<{ xp: number; level: number }>> {
  try {
    const profile = await prisma.profile.findUnique({ where: { id: profileId } });
    if (!profile) return { data: null, error: "Profile not found" };

    const newXp = profile.xp + amount;
    const newLevel = Math.floor(1 + Math.sqrt(newXp / 100));

    const updated = await prisma.profile.update({
      where: { id: profileId },
      data: { xp: newXp, level: newLevel },
    });

    revalidatePath("/");
    return { data: { xp: updated.xp, level: updated.level }, error: null };
  } catch (err) {
    console.error(err);
    return { data: null, error: "Failed to update XP" };
  }
}
