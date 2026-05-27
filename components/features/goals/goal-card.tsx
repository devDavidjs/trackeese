"use client";

import { useState, useTransition } from "react";
import { differenceInCalendarDays, parseISO, format } from "date-fns";
import { Trash2, CheckCircle2, XCircle, Clock } from "lucide-react";
import { toast } from "sonner";
import { deleteGoal, updateGoal } from "@/lib/actions/goals";
import type { GoalWithProgress } from "@/lib/actions/goals";

interface GoalCardProps {
  goal: GoalWithProgress;
  onDeleted: (id: string) => void;
  onUpdated: (id: string, status: "completed" | "failed") => void;
}

const STATUS_CONFIG = {
  active: {
    label: "Active",
    icon: Clock,
    className: "text-blue-600 bg-blue-50 dark:bg-blue-950/40",
  },
  completed: {
    label: "Completed",
    icon: CheckCircle2,
    className: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40",
  },
  failed: {
    label: "Failed",
    icon: XCircle,
    className: "text-red-500 bg-red-50 dark:bg-red-950/40",
  },
} as const;

export function GoalCard({ goal, onDeleted, onUpdated }: GoalCardProps) {
  const [isPending, startTransition] = useTransition();
  const [showConfirm, setShowConfirm] = useState(false);

  const pct = Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100));
  const daysLeft = differenceInCalendarDays(parseISO(goal.targetDate), new Date());
  const cfg = STATUS_CONFIG[goal.status];
  const StatusIcon = cfg.icon;

  function handleDelete() {
    startTransition(async () => {
      const res = await deleteGoal(goal.id);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Goal deleted");
        onDeleted(goal.id);
      }
      setShowConfirm(false);
    });
  }

  function handleMarkComplete() {
    startTransition(async () => {
      const res = await updateGoal(goal.id, { status: "completed" });
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Goal marked as completed 🎉");
        onUpdated(goal.id, "completed");
      }
    });
  }

  return (
    <div className="rounded-xl border bg-card p-4 space-y-3 transition-opacity" style={{ opacity: isPending ? 0.6 : 1 }}>
      {/* Header */}
      <div className="flex items-start gap-3">
        {/* Habit icon */}
        <span
          className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
          style={{ backgroundColor: `${goal.habit.color}22` }}
        >
          {goal.habit.icon}
        </span>

        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm truncate">{goal.habit.name}</p>
          <p className="text-xs text-muted-foreground">
            {goal.currentValue} / {goal.targetValue} completions
          </p>
        </div>

        {/* Status badge */}
        <span
          className={`flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full shrink-0 ${cfg.className}`}
        >
          <StatusIcon className="h-3 w-3" />
          {cfg.label}
        </span>
      </div>

      {/* Progress bar */}
      <div className="space-y-1">
        <div className="h-2 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${pct}%`,
              backgroundColor: goal.status === "failed" ? "#ef4444" : goal.habit.color,
            }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span>{pct}% complete</span>
          {goal.status === "active" ? (
            <span>
              {daysLeft > 0
                ? `${daysLeft}d left`
                : daysLeft === 0
                  ? "Due today"
                  : "Overdue"}
            </span>
          ) : (
            <span>Due: {format(parseISO(goal.targetDate), "MMM d, yyyy")}</span>
          )}
        </div>
      </div>

      {/* Actions — only for active goals */}
      {goal.status === "active" && (
        <div className="flex items-center gap-2 pt-1 border-t">
          {/* Mark complete */}
          <button
            type="button"
            onClick={handleMarkComplete}
            disabled={isPending}
            className="flex-1 text-xs text-emerald-600 hover:text-emerald-700 font-medium py-1 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
          >
            ✓ Mark complete
          </button>

          {/* Delete */}
          {!showConfirm ? (
            <button
              type="button"
              onClick={() => setShowConfirm(true)}
              disabled={isPending}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          ) : (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleDelete}
                disabled={isPending}
                className="text-[11px] text-red-500 font-medium px-2 py-1 rounded hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="text-[11px] text-muted-foreground px-2 py-1 rounded hover:bg-muted transition-colors"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      )}

      {/* Delete for non-active */}
      {goal.status !== "active" && (
        <div className="flex justify-end pt-1 border-t">
          {!showConfirm ? (
            <button
              type="button"
              onClick={() => setShowConfirm(true)}
              disabled={isPending}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          ) : (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleDelete}
                disabled={isPending}
                className="text-[11px] text-red-500 font-medium px-2 py-1 rounded hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="text-[11px] text-muted-foreground px-2 py-1 rounded hover:bg-muted transition-colors"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
