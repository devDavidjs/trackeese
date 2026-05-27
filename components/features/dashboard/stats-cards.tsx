import { Flame, Trophy, CalendarCheck, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DashboardStats } from "@/types";

interface StatsCardsProps {
  stats: DashboardStats;
}

interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ElementType;
  color: string;
  bg: string;
}

function StatCard({ label, value, sub, icon: Icon, color, bg }: StatCardProps) {
  return (
    <div className="rounded-xl border bg-card p-4 flex items-start gap-3">
      <div className={cn("rounded-lg p-2 flex-shrink-0", bg)}>
        <Icon className={cn("h-4 w-4", color)} />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground font-medium">{label}</p>
        <p className="text-2xl font-bold leading-tight">{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

export function StatsCards({ stats }: StatsCardsProps) {
  const completionPct =
    stats.totalHabits > 0
      ? Math.round((stats.completedToday / stats.totalHabits) * 100)
      : 0;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <StatCard
        label="Today"
        value={`${stats.completedToday}/${stats.totalHabits}`}
        sub={`${completionPct}% complete`}
        icon={CalendarCheck}
        color="text-emerald-600 dark:text-emerald-400"
        bg="bg-emerald-100 dark:bg-emerald-950"
      />
      <StatCard
        label="Best Streak"
        value={`${stats.currentStreak}d`}
        sub={`Best: ${stats.longestStreak}d`}
        icon={Flame}
        color="text-orange-600 dark:text-orange-400"
        bg="bg-orange-100 dark:bg-orange-950"
      />
      <StatCard
        label="This Week"
        value={`${stats.weekCompletionRate}%`}
        sub="completion rate"
        icon={TrendingUp}
        color="text-blue-600 dark:text-blue-400"
        bg="bg-blue-100 dark:bg-blue-950"
      />
      <StatCard
        label="This Month"
        value={`${stats.monthCompletionRate}%`}
        sub="completion rate"
        icon={Trophy}
        color="text-violet-600 dark:text-violet-400"
        bg="bg-violet-100 dark:bg-violet-950"
      />
    </div>
  );
}

export function StatsCardsSkeleton() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="rounded-xl border bg-card p-4 flex items-start gap-3">
          <div className="rounded-lg p-2 bg-muted w-9 h-9 animate-pulse" />
          <div className="space-y-2 flex-1">
            <div className="h-3 bg-muted rounded animate-pulse w-16" />
            <div className="h-7 bg-muted rounded animate-pulse w-20" />
            <div className="h-3 bg-muted rounded animate-pulse w-14" />
          </div>
        </div>
      ))}
    </div>
  );
}
