import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import {
  getHeatmapData,
  getHabitWeeklyTrend,
  getCategoryBreakdown,
  getStreakLeaderboard,
  getStatsOverview,
  getHabitsForSelector,
} from "@/lib/actions/stats";
import { Heatmap } from "@/components/features/stats/heatmap";
import { HabitTrendChart } from "@/components/features/stats/habit-trend-chart";
import { CategoryDonut } from "@/components/features/stats/category-donut";
import { StreakLeaderboard } from "@/components/features/stats/streak-leaderboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Flame, Target, Trophy, Zap } from "lucide-react";

// ── Overview cards ────────────────────────────────────────────────────────────

async function OverviewCards() {
  const [overview, t] = await Promise.all([getStatsOverview(), getTranslations("stats.overview")]);
  if (!overview) return null;

  const cards = [
    {
      label: t("allTimeRate"),
      value: `${overview.allTimeRate}%`,
      sub: `${overview.completedLogs} / ${overview.totalLogs}`,
      icon: Target,
      color: "text-emerald-500",
    },
    {
      label: t("currentStreak"),
      value: `${overview.bestCurrentStreak}d`,
      sub: `↑ ${overview.bestEverStreak}d`,
      icon: Flame,
      color: "text-orange-500",
    },
    {
      label: t("activeHabits"),
      value: overview.totalHabits,
      sub: "—",
      icon: Trophy,
      color: "text-violet-500",
    },
    {
      label: t("totalXp"),
      value: overview.xp.toLocaleString(),
      sub: `Lv. ${overview.level}`,
      icon: Zap,
      color: "text-yellow-500",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {cards.map((c) => (
        <Card key={c.label} className="p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-muted-foreground">{c.label}</p>
              <p className="text-2xl font-bold mt-0.5">{c.value}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{c.sub}</p>
            </div>
            <c.icon className={`h-5 w-5 ${c.color} shrink-0 mt-0.5`} />
          </div>
        </Card>
      ))}
    </div>
  );
}

// ── Heatmap section ───────────────────────────────────────────────────────────

async function HeatmapSection() {
  const [heatmapData, overview, t] = await Promise.all([
    getHeatmapData(),
    getStatsOverview(),
    getTranslations("stats.heatmap"),
  ]);
  const color = overview?.profileColor ?? "#6366f1";

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{t("title")}</CardTitle>
      </CardHeader>
      <CardContent>
        <Heatmap data={heatmapData} color={color} />
      </CardContent>
    </Card>
  );
}

// ── Trend chart section ───────────────────────────────────────────────────────

async function TrendSection() {
  const [habits, t] = await Promise.all([
    getHabitsForSelector(),
    getTranslations("stats.trend"),
  ]);

  if (habits.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">{t("title")}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground py-4 text-center">
            {t("noHabits")}
          </p>
        </CardContent>
      </Card>
    );
  }

  const firstId = habits[0].id;
  const initialData = await getHabitWeeklyTrend(firstId);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{t("title")}</CardTitle>
      </CardHeader>
      <CardContent>
        <HabitTrendChart
          habits={habits}
          initialHabitId={firstId}
          initialData={initialData}
        />
      </CardContent>
    </Card>
  );
}

// ── Category breakdown ────────────────────────────────────────────────────────

async function CategorySection() {
  const [breakdown, t] = await Promise.all([
    getCategoryBreakdown(),
    getTranslations("stats.category"),
  ]);
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{t("title")}</CardTitle>
      </CardHeader>
      <CardContent>
        <CategoryDonut data={breakdown} />
      </CardContent>
    </Card>
  );
}

// ── Streak leaderboard ────────────────────────────────────────────────────────

async function StreakSection() {
  const [rows, t] = await Promise.all([
    getStreakLeaderboard(),
    getTranslations("stats.streaks"),
  ]);
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{t("title")}</CardTitle>
      </CardHeader>
      <CardContent>
        <StreakLeaderboard rows={rows} />
      </CardContent>
    </Card>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────

const SKELETON_HEIGHT: Record<number, string> = {
  160: "h-40",
  200: "h-[200px]",
  240: "h-60",
  280: "h-[280px]",
};

function CardSkeleton({ h = 200 }: { h?: number }) {
  const heightClass = SKELETON_HEIGHT[h] ?? "h-[200px]";
  return (
    <Card>
      <CardContent className="pt-6">
        <div className={`animate-pulse bg-muted rounded-lg ${heightClass}`} />
      </CardContent>
    </Card>
  );
}

function OverviewSkeleton() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {[...Array(4)].map((_, i) => (
        <Card key={i} className="p-4">
          <div className="space-y-2 animate-pulse">
            <div className="h-3 w-20 bg-muted rounded" />
            <div className="h-8 w-14 bg-muted rounded" />
            <div className="h-2 w-16 bg-muted rounded" />
          </div>
        </Card>
      ))}
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default async function StatsPage() {
  const t = await getTranslations("stats");

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
      <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>

      <Suspense fallback={<OverviewSkeleton />}>
        <OverviewCards />
      </Suspense>

      <Suspense fallback={<CardSkeleton h={160} />}>
        <HeatmapSection />
      </Suspense>

      <Suspense fallback={<CardSkeleton h={280} />}>
        <TrendSection />
      </Suspense>

      <div className="grid md:grid-cols-2 gap-5">
        <Suspense fallback={<CardSkeleton h={240} />}>
          <CategorySection />
        </Suspense>

        <Suspense fallback={<CardSkeleton h={240} />}>
          <StreakSection />
        </Suspense>
      </div>
    </div>
  );
}
