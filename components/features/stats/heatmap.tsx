"use client";

import { useMemo, useState } from "react";
import { format, parseISO, getDay, differenceInCalendarWeeks, startOfWeek } from "date-fns";
import type { HeatmapDay } from "@/lib/actions/stats";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

function rateToOpacity(rate: number, total: number): number {
  if (total === 0) return 0;
  if (rate === 0) return 0.08;
  if (rate < 0.33) return 0.3;
  if (rate < 0.67) return 0.6;
  if (rate < 1) return 0.85;
  return 1;
}

interface HeatmapProps {
  data: HeatmapDay[];
  color: string;
}

export function Heatmap({ data, color }: HeatmapProps) {
  const [tooltip, setTooltip] = useState<{
    day: HeatmapDay;
    x: number;
    y: number;
  } | null>(null);

  const { grid, monthLabels, weekCount } = useMemo(() => {
    if (data.length === 0) return { grid: [], monthLabels: [], weekCount: 0 };

    const sorted = [...data].sort((a, b) => a.date.localeCompare(b.date));
    const firstDate = parseISO(sorted[0].date);
    const lastDate = parseISO(sorted[sorted.length - 1].date);

    const weekStart = startOfWeek(firstDate, { weekStartsOn: 0 });
    const totalWeeks = differenceInCalendarWeeks(lastDate, weekStart, { weekStartsOn: 0 }) + 1;

    // Build week columns: grid[week][dayOfWeek] = HeatmapDay | null
    const dayMap = new Map(data.map((d) => [d.date, d]));
    const grid: (HeatmapDay | null)[][] = Array.from({ length: totalWeeks }, () =>
      Array(7).fill(null)
    );

    for (const day of sorted) {
      const date = parseISO(day.date);
      const weekIdx = differenceInCalendarWeeks(date, weekStart, { weekStartsOn: 0 });
      const dow = getDay(date);
      if (weekIdx >= 0 && weekIdx < totalWeeks) {
        grid[weekIdx][dow] = day;
      }
    }

    // Month labels: find the first week of each month
    const monthLabels: { week: number; label: string }[] = [];
    let lastMonth = -1;
    for (let w = 0; w < totalWeeks; w++) {
      for (let d = 0; d < 7; d++) {
        const cell = grid[w][d];
        if (cell) {
          const m = parseISO(cell.date).getMonth();
          if (m !== lastMonth) {
            monthLabels.push({ week: w, label: MONTHS[m] });
            lastMonth = m;
          }
          break;
        }
      }
    }

    return { grid, monthLabels, weekCount: totalWeeks };
  }, [data]);

  const CELL = 13; // px per cell
  const GAP = 2;
  const DAY_LABEL_W = 28;
  const MONTH_LABEL_H = 18;

  const svgWidth = DAY_LABEL_W + weekCount * (CELL + GAP);
  const svgHeight = MONTH_LABEL_H + 7 * (CELL + GAP);

  const totalCompleted = data.reduce((s, d) => s + d.completed, 0);
  const totalDue = data.reduce((s, d) => s + d.total, 0);
  const overallRate = totalDue > 0 ? Math.round((totalCompleted / totalDue) * 100) : 0;

  return (
    <div className="space-y-3">
      {/* Summary */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          {totalCompleted} completions in the last year
        </span>
        <span className="font-semibold" style={{ color }}>
          {overallRate}% overall
        </span>
      </div>

      {/* Grid */}
      <div className="overflow-x-auto -mx-1 px-1 pb-2">
        <svg
          width={svgWidth}
          height={svgHeight}
          style={{ minWidth: svgWidth }}
          className="block"
        >
          {/* Month labels */}
          {monthLabels.map(({ week, label }) => (
            <text
              key={`${week}-${label}`}
              x={DAY_LABEL_W + week * (CELL + GAP)}
              y={12}
              className="fill-muted-foreground text-[10px]"
              fontSize={10}
              fill="currentColor"
            >
              {label}
            </text>
          ))}

          {/* Day labels */}
          {[1, 3, 5].map((dow) => (
            <text
              key={dow}
              x={0}
              y={MONTH_LABEL_H + dow * (CELL + GAP) + CELL - 2}
              fontSize={9}
              fill="currentColor"
              className="fill-muted-foreground"
            >
              {DAYS[dow].slice(0, 3)}
            </text>
          ))}

          {/* Cells */}
          {grid.map((week, wi) =>
            week.map((day, di) => {
              if (!day) return null;
              const opacity = rateToOpacity(day.rate, day.total);
              const x = DAY_LABEL_W + wi * (CELL + GAP);
              const y = MONTH_LABEL_H + di * (CELL + GAP);
              return (
                <rect
                  key={day.date}
                  x={x}
                  y={y}
                  width={CELL}
                  height={CELL}
                  rx={2}
                  fill={day.total === 0 ? "#e2e8f0" : color}
                  fillOpacity={opacity}
                  className="cursor-pointer transition-opacity hover:opacity-90"
                  onMouseEnter={(e) => {
                    const rect = (e.target as SVGRectElement).getBoundingClientRect();
                    setTooltip({ day, x: rect.left, y: rect.top });
                  }}
                  onMouseLeave={() => setTooltip(null)}
                />
              );
            })
          )}
        </svg>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
        <span>Less</span>
        {[0.08, 0.3, 0.6, 0.85, 1].map((op) => (
          <div
            key={op}
            className="w-3 h-3 rounded-sm"
            style={{ backgroundColor: color, opacity: op }}
          />
        ))}
        <span>More</span>
      </div>

      {/* Tooltip (fixed position) */}
      {tooltip && (
        <div
          className="fixed z-50 pointer-events-none bg-popover border rounded-lg shadow-lg px-3 py-2 text-xs"
          style={{ left: tooltip.x + 16, top: tooltip.y - 8 }}
        >
          <p className="font-semibold">
            {format(parseISO(tooltip.day.date), "EEE, MMM d, yyyy")}
          </p>
          {tooltip.day.total === 0 ? (
            <p className="text-muted-foreground">No habits due</p>
          ) : (
            <>
              <p>
                {tooltip.day.completed}/{tooltip.day.total} habits completed
              </p>
              <p className="text-muted-foreground">
                {Math.round(tooltip.day.rate * 100)}% completion
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
