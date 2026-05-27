"use client";

import { format, parseISO } from "date-fns";
import type { StreakRow } from "@/lib/actions/stats";

interface StreakLeaderboardProps {
  rows: StreakRow[];
}

const MEDALS = ["🥇", "🥈", "🥉"];

export function StreakLeaderboard({ rows }: StreakLeaderboardProps) {
  if (rows.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-8 text-center">
        No streak data yet. Start completing habits!
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {rows.map((row, i) => (
        <div
          key={row.habitId}
          className="flex items-center gap-3 p-3 rounded-xl border bg-card hover:bg-muted/40 transition-colors"
        >
          {/* Rank */}
          <span className="text-lg w-7 text-center shrink-0">
            {i < 3 ? MEDALS[i] : <span className="text-sm text-muted-foreground font-mono">#{i + 1}</span>}
          </span>

          {/* Icon + Name */}
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <span
              className="w-8 h-8 rounded-lg flex items-center justify-center text-base shrink-0"
              style={{ backgroundColor: `${row.habitColor}22` }}
            >
              {row.habitIcon}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{row.habitName}</p>
              {row.lastCompleted && (
                <p className="text-[10px] text-muted-foreground">
                  Last: {format(parseISO(row.lastCompleted), "MMM d, yyyy")}
                </p>
              )}
            </div>
          </div>

          {/* Streaks */}
          <div className="flex items-center gap-4 shrink-0 text-right">
            <div>
              <p
                className="text-lg font-bold leading-none"
                style={{ color: row.habitColor }}
              >
                {row.currentStreak}
              </p>
              <p className="text-[10px] text-muted-foreground">current</p>
            </div>
            <div>
              <p className="text-base font-semibold leading-none text-muted-foreground">
                {row.longestStreak}
              </p>
              <p className="text-[10px] text-muted-foreground">best</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
