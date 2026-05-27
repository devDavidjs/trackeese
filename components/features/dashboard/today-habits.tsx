import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";
import { HabitLogToggle } from "./habit-log-toggle";
import { today } from "@/lib/utils/dates";
import type { Habit, HabitLog, Streak } from "@/types";

type HabitWithLog = Habit & { todayLog: HabitLog | null; streak?: Streak | null };

interface TodayHabitsProps {
  habits: HabitWithLog[];
}

export function TodayHabits({ habits }: TodayHabitsProps) {
  const todayStr = today();

  if (habits.length === 0) {
    return (
      <div className="rounded-xl border bg-card p-8 text-center space-y-2">
        <div className="text-3xl">🎉</div>
        <p className="font-medium">No habits scheduled for today</p>
        <p className="text-sm text-muted-foreground">
          Create some habits to start tracking your progress.
        </p>
      </div>
    );
  }

  const completed = habits.filter((h) => h.todayLog?.completed).length;
  const allDone = completed === habits.length;

  return (
    <div className="rounded-xl border bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b bg-muted/30">
        <h2 className="text-sm font-semibold">Today&apos;s Habits</h2>
        <span
          className={cn(
            "text-xs font-semibold px-2 py-0.5 rounded-full",
            allDone
              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
              : "bg-muted text-muted-foreground"
          )}
        >
          {completed}/{habits.length}
        </span>
      </div>

      {/* Habit rows */}
      <ul className="divide-y">
        {habits.map((habit) => {
          const isCompleted = habit.todayLog?.completed ?? false;
          const streak = habit.streak?.currentStreak ?? 0;

          return (
            <li
              key={habit.id}
              className={cn(
                "flex items-center gap-3 px-4 py-3 transition-colors",
                isCompleted ? "bg-muted/20" : "hover:bg-muted/10"
              )}
            >
              {/* Icon */}
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center text-lg flex-shrink-0"
                style={{ backgroundColor: habit.color + "22" }}
              >
                {habit.icon}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <p
                  className={cn(
                    "text-sm font-medium truncate",
                    isCompleted && "line-through text-muted-foreground"
                  )}
                >
                  {habit.name}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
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
                  {streak > 0 && (
                    <span className="flex items-center gap-0.5 text-[10px] text-orange-500 font-medium">
                      <Flame className="h-3 w-3" />
                      {streak}d
                    </span>
                  )}
                  <span className="text-[10px] text-muted-foreground">
                    {habit.targetCount > 1
                      ? `${habit.targetCount} ${habit.unit}`
                      : habit.unit}
                  </span>
                </div>
              </div>

              {/* Log toggle */}
              <HabitLogToggle habit={habit} log={habit.todayLog} date={todayStr} />
            </li>
          );
        })}
      </ul>

      {allDone && (
        <div className="px-4 py-3 bg-emerald-50 dark:bg-emerald-950/30 text-center">
          <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
            🎉 All done for today! Amazing work!
          </p>
        </div>
      )}
    </div>
  );
}

export function TodayHabitsSkeleton() {
  return (
    <div className="rounded-xl border bg-card overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b bg-muted/30">
        <div className="h-4 w-28 bg-muted rounded animate-pulse" />
        <div className="h-5 w-10 bg-muted rounded-full animate-pulse" />
      </div>
      <ul className="divide-y">
        {Array.from({ length: 4 }).map((_, i) => (
          <li key={i} className="flex items-center gap-3 px-4 py-3">
            <div className="w-9 h-9 rounded-lg bg-muted animate-pulse" />
            <div className="flex-1 space-y-1.5">
              <div className="h-3.5 bg-muted rounded animate-pulse w-40" />
              <div className="h-3 bg-muted rounded animate-pulse w-24" />
            </div>
            <div className="w-8 h-8 rounded-full bg-muted animate-pulse" />
          </li>
        ))}
      </ul>
    </div>
  );
}
