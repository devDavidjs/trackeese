"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Check, Plus, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { toggleHabitLog, updateLogValue } from "@/lib/actions/logs";
import type { Habit, HabitLog } from "@/types";

interface HabitLogToggleProps {
  habit: Habit;
  log: HabitLog | null;
  date: string;
}

export function HabitLogToggle({ habit, log: initialLog, date }: HabitLogToggleProps) {
  const [log, setLog] = useState(initialLog);
  const [isPending, startTransition] = useTransition();

  const isCompleted = log?.completed ?? false;
  const isCounter = habit.targetCount > 1;
  const currentValue = log?.value ?? 0;

  function handleToggle() {
    // Optimistic update
    setLog((prev) => ({
      id: prev?.id ?? "optimistic",
      habitId: habit.id,
      date,
      completed: !prev?.completed,
      value: !prev?.completed ? habit.targetCount : 0,
      note: prev?.note ?? null,
      createdAt: prev?.createdAt ?? new Date(),
    }));

    startTransition(async () => {
      const { data, error } = await toggleHabitLog(habit.id, date);
      if (error) {
        toast.error(error);
        setLog(initialLog); // revert
      } else if (data) {
        setLog(data.log);
        if (data.milestone) {
          toast.success(`🔥 ${data.milestone}-day streak milestone!`, {
            description: "+50 XP bonus!",
          });
        }
      }
    });
  }

  function handleIncrement() {
    const newValue = Math.min(currentValue + 1, habit.targetCount * 2);
    setLog((prev) => ({
      id: prev?.id ?? "optimistic",
      habitId: habit.id,
      date,
      completed: newValue >= habit.targetCount,
      value: newValue,
      note: prev?.note ?? null,
      createdAt: prev?.createdAt ?? new Date(),
    }));

    startTransition(async () => {
      const { error } = await updateLogValue(habit.id, date, newValue);
      if (error) toast.error(error);
    });
  }

  function handleDecrement() {
    const newValue = Math.max(0, currentValue - 1);
    setLog((prev) => ({
      id: prev?.id ?? "optimistic",
      habitId: habit.id,
      date,
      completed: newValue >= habit.targetCount,
      value: newValue,
      note: prev?.note ?? null,
      createdAt: prev?.createdAt ?? new Date(),
    }));

    startTransition(async () => {
      const { error } = await updateLogValue(habit.id, date, newValue);
      if (error) toast.error(error);
    });
  }

  if (isCounter) {
    return (
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          title="Decrease"
          aria-label="Decrease count"
          onClick={handleDecrement}
          disabled={isPending || currentValue === 0}
          className="w-7 h-7 rounded-full border flex items-center justify-center
            hover:bg-muted transition-colors disabled:opacity-40"
        >
          <Minus className="h-3 w-3" />
        </button>
        <span
          className={cn(
            "text-sm font-semibold w-14 text-center tabular-nums",
            isCompleted ? "text-primary" : "text-foreground"
          )}
        >
          {currentValue}/{habit.targetCount}
        </span>
        <button
          type="button"
          title="Increase"
          aria-label="Increase count"
          onClick={handleIncrement}
          disabled={isPending}
          className="w-7 h-7 rounded-full border flex items-center justify-center
            hover:bg-muted transition-colors disabled:opacity-40"
        >
          <Plus className="h-3 w-3" />
        </button>
      </div>
    );
  }

  // Dynamic habit.color cannot be expressed as a static Tailwind class.
  // We isolate the runtime color to a purely presentational child <span>
  // so the interactive <button> itself carries no inline style.
  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isPending}
      className={cn(
        "relative w-8 h-8 rounded-full border-2 flex items-center justify-center",
        "transition-all duration-150 disabled:opacity-60 overflow-hidden",
        isCompleted
          ? "border-transparent text-white scale-105"
          : "border-muted-foreground/30 hover:border-primary/50 hover:bg-muted/50"
      )}
      title={isCompleted ? "Mark incomplete" : "Mark complete"}
    >
      {/* Presentational fill — only span carries the runtime color */}
      {isCompleted && (
        <HabitColorFill color={habit.color} />
      )}
      {isCompleted && <Check className="relative h-4 w-4 z-10" />}
    </button>
  );
}

/**
 * Purely presentational SVG fill — uses an SVG `fill` attribute (XML attribute,
 * not a CSS inline style) so dynamic runtime colors don't trigger the no-inline-styles rule.
 */
function HabitColorFill({ color }: { color: string }) {
  return (
    <svg
      aria-hidden
      className="absolute inset-0 w-full h-full rounded-full"
      viewBox="0 0 32 32"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="16" cy="16" r="16" fill={color} />
    </svg>
  );
}
