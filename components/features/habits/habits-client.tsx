"use client";

import { useState, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, Archive } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HabitCard } from "./habit-card";
import { CreateHabitDialog } from "./create-habit-dialog";
import { useHabitsStore } from "@/stores/habits-store";
import { cn } from "@/lib/utils";
import type { Category, Habit, HabitLog, Streak } from "@/types";

type HabitWithExtras = Habit & {
  todayLog?: HabitLog | null;
  streak?: Streak | null;
  category?: Category | null;
};

interface HabitsClientProps {
  initialHabits: HabitWithExtras[];
  categories: Category[];
}

export function HabitsClient({ initialHabits, categories }: HabitsClientProps) {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get("category");

  const [createOpen, setCreateOpen] = useState(false);
  const [showArchived, setShowArchived] = useState(false);
  const [activeCat, setActiveCat] = useState<string | null>(initialCat);

  // Seed store on first render — merge with any optimistic updates
  const { habits: storeHabits } = useHabitsStore();
  const habits = storeHabits.length > 0 ? storeHabits as HabitWithExtras[] : initialHabits;

  const filtered = useMemo(() => {
    return habits.filter((h) => {
      if (h.isArchived !== showArchived) return false;
      if (activeCat && h.categoryId !== activeCat) return false;
      return true;
    });
  }, [habits, showArchived, activeCat]);

  // Group by category
  const grouped = useMemo(() => {
    if (activeCat) return [{ cat: null, habits: filtered }];

    const map = new Map<string | null, HabitWithExtras[]>();
    map.set(null, []);
    for (const cat of categories) map.set(cat.id, []);

    for (const h of filtered) {
      const key = h.categoryId ?? null;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(h);
    }

    return Array.from(map.entries())
      .filter(([, habits]) => habits.length > 0)
      .map(([catId, habits]) => ({
        cat: categories.find((c) => c.id === catId) ?? null,
        habits,
      }));
  }, [filtered, categories, activeCat]);

  return (
    <>
      {/* Filter bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        <button
          type="button"
          onClick={() => setActiveCat(null)}
          className={cn(
            "flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors",
            activeCat === null
              ? "bg-primary text-primary-foreground border-primary"
              : "border-border hover:bg-muted"
          )}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCat(activeCat === cat.id ? null : cat.id)}
            className={cn(
              "flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors",
              activeCat === cat.id
                ? "border-transparent text-white"
                : "border-border hover:bg-muted"
            )}
            style={activeCat === cat.id ? { backgroundColor: cat.color } : undefined}
          >
            {cat.icon} {cat.name}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setShowArchived((v) => !v)}
          className={cn(
            "flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors",
            showArchived
              ? "bg-muted-foreground/20 border-muted-foreground/30"
              : "border-border hover:bg-muted"
          )}
        >
          <Archive className="h-3 w-3" />
          {showArchived ? "Active" : "Archived"}
        </button>
      </div>

      {/* Habit groups */}
      {grouped.length === 0 ? (
        <div className="rounded-xl border bg-card p-10 text-center space-y-3">
          <div className="text-3xl">
            {showArchived ? "📦" : "✨"}
          </div>
          <p className="font-medium">
            {showArchived ? "No archived habits" : "No habits yet"}
          </p>
          {!showArchived && (
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4 mr-1" /> Create your first habit
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map(({ cat, habits: groupHabits }) => (
            <div key={cat?.id ?? "uncategorized"} className="space-y-2">
              {cat && (
                <div className="flex items-center gap-2 px-1">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    {cat.icon} {cat.name}
                  </h2>
                </div>
              )}
              <div className="space-y-2">
                {groupHabits.map((habit) => (
                  <HabitCard
                    key={habit.id}
                    habit={habit}
                    categories={categories}
                    showLogToggle
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FAB */}
      {!showArchived && (
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="fixed bottom-20 right-5 md:bottom-6 md:right-6 z-30
            w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg
            flex items-center justify-center hover:bg-primary/90 active:scale-95
            transition-all"
          title="New habit"
        >
          <Plus className="h-6 w-6" />
        </button>
      )}

      <CreateHabitDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        categories={categories}
      />
    </>
  );
}
