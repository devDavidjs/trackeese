"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import type { Locale } from "@/types";

export async function setLocale(locale: Locale): Promise<void> {
  const cookieStore = await cookies();

  // Persist in cookie (read by i18n/request.ts on every server render)
  cookieStore.set("NEXT_LOCALE", locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365, // 1 year
    sameSite: "lax",
  });

  // Also persist in profile settings so it survives clearing cookies
  const session = await auth();
  if (session?.profileId) {
    const profile = await prisma.profile.findUnique({
      where: { id: session.profileId },
    });
    if (profile) {
      let settings: Record<string, unknown> = {};
      try {
        settings = JSON.parse(profile.settings) as Record<string, unknown>;
      } catch {
        // malformed JSON — start fresh
      }
      await prisma.profile.update({
        where: { id: session.profileId },
        data: { settings: JSON.stringify({ ...settings, locale }) },
      });
    }
  }

  revalidatePath("/", "layout");
}
