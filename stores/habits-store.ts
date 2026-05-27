import { create } from "zustand";
import type { Habit, Category } from "@/types";

interface HabitsState {
  habits: Habit[];
  categories: Category[];
  activeCategoryFilter: string | null; // null = all

  setHabits: (habits: Habit[]) => void;
  setCategories: (cats: Category[]) => void;
  addHabit: (habit: Habit) => void;
  updateHabit: (habit: Habit) => void;
  removeHabit: (id: string) => void;
  addCategory: (cat: Category) => void;
  updateCategory: (cat: Category) => void;
  removeCategory: (id: string) => void;
  setFilter: (categoryId: string | null) => void;
}

export const useHabitsStore = create<HabitsState>((set) => ({
  habits: [],
  categories: [],
  activeCategoryFilter: null,

  setHabits: (habits) => set({ habits }),
  setCategories: (categories) => set({ categories }),
  addHabit: (habit) => set((s) => ({ habits: [...s.habits, habit] })),
  updateHabit: (habit) =>
    set((s) => ({ habits: s.habits.map((h) => (h.id === habit.id ? habit : h)) })),
  removeHabit: (id) => set((s) => ({ habits: s.habits.filter((h) => h.id !== id) })),
  addCategory: (cat) => set((s) => ({ categories: [...s.categories, cat] })),
  updateCategory: (cat) =>
    set((s) => ({
      categories: s.categories.map((c) => (c.id === cat.id ? cat : c)),
    })),
  removeCategory: (id) =>
    set((s) => ({ categories: s.categories.filter((c) => c.id !== id) })),
  setFilter: (activeCategoryFilter) => set({ activeCategoryFilter }),
}));
