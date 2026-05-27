import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { listHabits, getTodayHabits } from "@/lib/actions/habits";
import { listCategories } from "@/lib/actions/categories";
import { HabitsClient } from "@/components/features/habits/habits-client";
import { HabitsStoreSyncer } from "@/components/features/habits/habits-store-syncer";
import { TodayHabitsSkeleton } from "@/components/features/dashboard/today-habits";

export default async function HabitsPage() {
  const t = await getTranslations("habits");
  const [{ data: habits }, { data: todayHabits }, { data: categories }] =
    await Promise.all([
      listHabits(true), // include archived for the archived tab
      getTodayHabits(),
      listCategories(),
    ]);

  // Merge today log info into habits list
  const todayMap = new Map(
    (todayHabits ?? []).map((h) => [h.id, h.todayLog])
  );

  const enrichedHabits = (habits ?? []).map((h) => ({
    ...h,
    todayLog: todayMap.get(h.id) ?? null,
  }));

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
        <span className="text-sm text-muted-foreground">
          {t("activeCount", { count: enrichedHabits.filter((h) => !h.isArchived).length })}
        </span>
      </div>

      {/* Sync SSR data into Zustand store */}
      <HabitsStoreSyncer habits={enrichedHabits} categories={categories ?? []} />

      {/* Suspense needed for useSearchParams inside HabitsClient */}
      <Suspense fallback={<TodayHabitsSkeleton />}>
        <HabitsClient initialHabits={enrichedHabits} categories={categories ?? []} />
      </Suspense>
    </div>
  );
}
