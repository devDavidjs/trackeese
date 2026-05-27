"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import type { CategorySegment } from "@/lib/actions/stats";

interface CategoryDonutProps {
  data: CategorySegment[];
}

interface LabelProps {
  cx: number;
  cy: number;
  midAngle: number;
  innerRadius: number;
  outerRadius: number;
  percent: number;
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ payload: CategorySegment }>;
}

function CustomTooltip({ active, payload }: TooltipProps) {
  if (!active || !payload?.length) return null;
  const seg = payload[0].payload;
  return (
    <div className="bg-popover border rounded-lg shadow-lg px-3 py-2 text-xs">
      <p className="font-semibold mb-1">
        {seg.icon} {seg.name}
      </p>
      <p>{seg.completionRate}% completion</p>
      <p className="text-muted-foreground">
        {seg.completedLogs}/{seg.totalLogs} logs · {seg.habitCount} habit
        {seg.habitCount !== 1 ? "s" : ""}
      </p>
    </div>
  );
}

export function CategoryDonut({ data }: CategoryDonutProps) {
  if (data.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-8 text-center">
        No categories yet.
      </p>
    );
  }

  // Use totalLogs as the "size" of each segment so larger categories get more arc
  const chartData = data.map((seg) => ({
    ...seg,
    value: seg.totalLogs || 1, // fallback so segment still shows
  }));

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      {/* Donut */}
      <div className="shrink-0" style={{ width: 180, height: 180 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={80}
              paddingAngle={2}
              dataKey="value"
              strokeWidth={0}
            >
              {chartData.map((seg, i) => (
                <Cell key={i} fill={seg.color} fillOpacity={0.85} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex-1 space-y-2 w-full">
        {data.map((seg) => (
          <div key={seg.name} className="flex items-center gap-2">
            <span className="text-base leading-none">{seg.icon}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between text-xs mb-0.5">
                <span className="truncate font-medium">{seg.name}</span>
                <span className="text-muted-foreground shrink-0 ml-2">
                  {seg.completionRate}%
                </span>
              </div>
              {/* Progress bar */}
              <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${seg.completionRate}%`,
                    backgroundColor: seg.color,
                  }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
