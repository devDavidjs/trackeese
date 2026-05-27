"use client";

import { useState, useTransition } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { getHabitWeeklyTrend, getHabitMonthlyTrend } from "@/lib/actions/stats";
import type { TrendBar } from "@/lib/actions/stats";

interface Habit {
  id: string;
  name: string;
  icon: string;
  color: string;
}

interface HabitTrendChartProps {
  habits: Habit[];
  initialHabitId: string;
  initialData: TrendBar[];
}

type Period = "weekly" | "monthly";

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number; payload: TrendBar }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-popover border rounded-lg shadow-lg px-3 py-2 text-xs">
      <p className="font-semibold mb-1">{d.label}</p>
      <p>
        {d.completed}/{d.total} completed
      </p>
      <p className="text-muted-foreground">{d.rate}% rate</p>
    </div>
  );
}

export function HabitTrendChart({
  habits,
  initialHabitId,
  initialData,
}: HabitTrendChartProps) {
  const [selectedId, setSelectedId] = useState(initialHabitId);
  const [period, setPeriod] = useState<Period>("weekly");
  const [data, setData] = useState<TrendBar[]>(initialData);
  const [isPending, startTransition] = useTransition();

  const selectedHabit = habits.find((h) => h.id === selectedId);
  const color = selectedHabit?.color ?? "#6366f1";

  function loadData(habitId: string, p: Period) {
    startTransition(async () => {
      const next =
        p === "weekly"
          ? await getHabitWeeklyTrend(habitId)
          : await getHabitMonthlyTrend(habitId);
      setData(next);
    });
  }

  function handleHabitChange(id: string) {
    setSelectedId(id);
    loadData(id, period);
  }

  function handlePeriodChange(p: Period) {
    setPeriod(p);
    loadData(selectedId, p);
  }

  if (habits.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-8 text-center">
        No habits yet.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Habit selector */}
        <select
          value={selectedId}
          onChange={(e) => handleHabitChange(e.target.value)}
          className="flex-1 min-w-0 text-sm border rounded-md px-2 py-1.5 bg-background"
        >
          {habits.map((h) => (
            <option key={h.id} value={h.id}>
              {h.icon} {h.name}
            </option>
          ))}
        </select>

        {/* Period toggle */}
        <div className="flex rounded-md border overflow-hidden text-xs shrink-0">
          {(["weekly", "monthly"] as Period[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => handlePeriodChange(p)}
              className={`px-3 py-1.5 capitalize transition-colors ${
                period === p
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-muted"
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div
        className={`transition-opacity ${isPending ? "opacity-40" : "opacity-100"}`}
        style={{ height: 200 }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barCategoryGap="30%">
            <XAxis
              dataKey="label"
              tick={{ fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              domain={[0, 100]}
              tickFormatter={(v) => `${v}%`}
              tick={{ fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              width={36}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: "transparent" }} />
            <Bar dataKey="rate" radius={[4, 4, 0, 0]}>
              {data.map((entry, i) => (
                <Cell
                  key={i}
                  fill={color}
                  fillOpacity={entry.total === 0 ? 0.15 : entry.rate === 0 ? 0.25 : 0.85}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
