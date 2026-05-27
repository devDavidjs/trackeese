import { getTranslations } from "next-intl/server";
import { getCategoryStats } from "@/lib/actions/categories";
import { listHabits } from "@/lib/actions/habits";
import { CategoriesClient } from "@/components/features/categories/categories-client";
import { HabitsStoreSyncer } from "@/components/features/habits/habits-store-syncer";

export const metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const t = await getTranslations("categories");
  const [{ data: catStats }, { data: habits }] = await Promise.all([
    getCategoryStats(),
    listHabits(true), // include archived to get accurate counts
  ]);

  // Per-category active habit count
  const activeCountMap = new Map<string, number>();
  for (const h of habits ?? []) {
    if (!h.isArchived && h.categoryId) {
      activeCountMap.set(h.categoryId, (activeCountMap.get(h.categoryId) ?? 0) + 1);
    }
  }

  const enriched = (catStats ?? []).map((c) => ({
    ...c,
    activeHabitCount: activeCountMap.get(c.id) ?? 0,
  }));

  const categories = enriched.map(({ habitCount, completionRate, activeHabitCount, ...cat }) => cat);

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {enriched.length === 1
              ? t("stats.habits", { count: enriched.length })
              : t("stats.habitsPlural", { count: enriched.length })}
          </p>
        </div>
      </div>

      {/* Seed Zustand with categories for use in habit forms across the app */}
      <HabitsStoreSyncer habits={habits ?? []} categories={categories} />

      <CategoriesClient initialCategories={enriched} />
    </div>
  );
}
