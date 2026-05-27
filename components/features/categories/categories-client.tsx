"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CategoryCard } from "./category-card";
import { CreateCategoryDialog } from "./create-category-dialog";
import { useHabitsStore } from "@/stores/habits-store";
import type { Category } from "@/types";

interface CategoryWithStats extends Category {
  habitCount: number;
  completionRate: number;
  activeHabitCount: number;
}

interface CategoriesClientProps {
  initialCategories: CategoryWithStats[];
}

export function CategoriesClient({ initialCategories }: CategoriesClientProps) {
  const [createOpen, setCreateOpen] = useState(false);
  // Keep local stats state — Zustand stores basic Category, stats come from SSR
  const [statsMap, setStatsMap] = useState<Record<string, { habitCount: number; completionRate: number; activeHabitCount: number }>>(
    () => Object.fromEntries(
      initialCategories.map((c) => [c.id, {
        habitCount: c.habitCount,
        completionRate: c.completionRate,
        activeHabitCount: c.activeHabitCount,
      }])
    )
  );

  const { categories } = useHabitsStore();

  // Merge Zustand (for optimistic name/icon/color updates) with SSR stats
  const displayed = categories.map((cat) => ({
    ...cat,
    ...(statsMap[cat.id] ?? { habitCount: 0, completionRate: 0, activeHabitCount: 0 }),
  }));

  function handleCreated(id: string) {
    setStatsMap((prev) => ({ ...prev, [id]: { habitCount: 0, completionRate: 0, activeHabitCount: 0 } }));
  }

  return (
    <>
      {displayed.length === 0 ? (
        <div className="rounded-xl border bg-card p-10 text-center space-y-3">
          <div className="text-4xl">🏷️</div>
          <p className="font-medium">No categories yet</p>
          <p className="text-sm text-muted-foreground">
            Group your habits by category to see detailed stats.
          </p>
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4 mr-1" /> Create first category
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {displayed.map((cat) => (
            <CategoryCard
              key={cat.id}
              category={cat}
              habitCount={cat.habitCount}
              completionRate={cat.completionRate}
              activeHabitCount={cat.activeHabitCount}
            />
          ))}
        </div>
      )}

      {/* FAB */}
      <button
        type="button"
        onClick={() => setCreateOpen(true)}
        className="fixed bottom-20 right-5 md:bottom-6 md:right-6 z-30
          w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg
          flex items-center justify-center hover:bg-primary/90 active:scale-95
          transition-all"
        title="New category"
      >
        <Plus className="h-6 w-6" />
      </button>

      <CreateCategoryDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={handleCreated}
      />
    </>
  );
}
