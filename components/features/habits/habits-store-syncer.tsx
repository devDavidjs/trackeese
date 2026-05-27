"use client";

import { useEffect } from "react";
import { useHabitsStore } from "@/stores/habits-store";
import type { Category, Habit } from "@/types";

interface HabitsStoreSyncerProps {
  habits: Habit[];
  categories: Category[];
}

/**
 * Syncs SSR-fetched data into the Zustand store on mount.
 * Renders nothing — pure side-effect component.
 */
export function HabitsStoreSyncer({ habits, categories }: HabitsStoreSyncerProps) {
  const { setHabits, setCategories } = useHabitsStore();

  useEffect(() => {
    setHabits(habits);
    setCategories(categories);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}
