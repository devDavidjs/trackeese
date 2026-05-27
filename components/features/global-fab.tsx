"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { CreateHabitDialog } from "./habits/create-habit-dialog";
import { useHabitsStore } from "@/stores/habits-store";
import { usePathname } from "next/navigation";

export function GlobalFab() {
  const [open, setOpen] = useState(false);
  const { categories } = useHabitsStore();
  const pathname = usePathname();

  // Don't show on pages that have their own FAB
  if (pathname.startsWith("/habits") || pathname.startsWith("/categories")) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-20 right-5 md:bottom-6 md:right-6 z-30
          w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg
          flex items-center justify-center hover:bg-primary/90 active:scale-95
          transition-all"
        title="New habit"
      >
        <Plus className="h-6 w-6" />
      </button>

      <CreateHabitDialog
        open={open}
        onOpenChange={setOpen}
        categories={categories}
      />
    </>
  );
}
