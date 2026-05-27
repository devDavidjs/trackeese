"use client";

import { useState } from "react";
import { Flame, MoreHorizontal, Pencil, Archive, RotateCcw } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EditHabitDialog } from "./edit-habit-dialog";
import { HabitLogToggle } from "@/components/features/dashboard/habit-log-toggle";
import { archiveHabit, unarchiveHabit } from "@/lib/actions/habits";
import { useHabitsStore } from "@/stores/habits-store";
import { today } from "@/lib/utils/dates";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { Category, Habit, HabitLog, Streak } from "@/types";

type HabitWithExtras = Habit & {
  todayLog?: HabitLog | null;
  streak?: Streak | null;
  category?: Category | null;
};

interface HabitCardProps {
  habit: HabitWithExtras;
  categories: Category[];
  showLogToggle?: boolean;
}

const FREQ_LABELS: Record<string, string> = {
  daily: "Every day",
  weekly: "Weekly",
  custom: "Custom days",
};

export function HabitCard({ habit, categories, showLogToggle = true }: HabitCardProps) {
  const [editOpen, setEditOpen] = useState(false);
  const { removeHabit, updateHabit: storeUpdate } = useHabitsStore();
  const streak = habit.streak?.currentStreak ?? 0;
  const todayStr = today();

  async function handleArchive() {
    const { error } = await archiveHabit(habit.id);
    if (error) toast.error(error);
    else {
      removeHabit(habit.id);
      toast.success(`"${habit.name}" archived`);
    }
  }

  async function handleUnarchive() {
    const { data, error } = await unarchiveHabit(habit.id);
    if (error) toast.error(error);
    else if (data) {
      storeUpdate(data);
      toast.success(`"${habit.name}" unarchived`);
    }
  }

  return (
    <>
      <div
        className={cn(
          "group flex items-center gap-3 rounded-xl border bg-card p-4 transition-all",
          "hover:shadow-sm",
          habit.isArchived && "opacity-60"
        )}
      >
        {/* Icon */}
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
          style={{ backgroundColor: habit.color + "22" }}
        >
          {habit.icon}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-semibold text-sm truncate">{habit.name}</p>
            {streak > 0 && (
              <span className="flex items-center gap-0.5 text-xs text-orange-500 font-medium flex-shrink-0">
                <Flame className="h-3 w-3" />
                {streak}d
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            {habit.category && (
              <span
                className="text-[10px] font-medium px-1.5 py-0.5 rounded-md"
                style={{
                  backgroundColor: habit.category.color + "22",
                  color: habit.category.color,
                }}
              >
                {habit.category.icon} {habit.category.name}
              </span>
            )}
            <span className="text-[10px] text-muted-foreground">
              {FREQ_LABELS[habit.frequency] ?? habit.frequency}
            </span>
            {habit.targetCount > 1 && (
              <span className="text-[10px] text-muted-foreground">
                · {habit.targetCount} {habit.unit}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {showLogToggle && !habit.isArchived && (
            <HabitLogToggle
              habit={habit}
              log={habit.todayLog ?? null}
              date={todayStr}
            />
          )}

          <DropdownMenu>
            <DropdownMenuTrigger
              className="opacity-0 group-hover:opacity-100 transition-opacity
                h-8 w-8 flex items-center justify-center rounded-md hover:bg-muted"
            >
              <MoreHorizontal className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => setEditOpen(true)}
                className="flex items-center gap-2 cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </DropdownMenuItem>
              {habit.isArchived ? (
                <DropdownMenuItem
                  onClick={handleUnarchive}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Unarchive
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem
                  onClick={handleArchive}
                  className="flex items-center gap-2 cursor-pointer text-muted-foreground"
                >
                  <Archive className="h-3.5 w-3.5" />
                  Archive
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <EditHabitDialog
        habit={habit}
        open={editOpen}
        onOpenChange={setEditOpen}
        categories={categories}
      />
    </>
  );
}
