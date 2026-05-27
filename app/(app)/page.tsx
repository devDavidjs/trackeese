import { Suspense } from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { getTranslations, getLocale } from "next-intl/server";
import { getTodayHabits, getDashboardStats } from "@/lib/actions/habits";
import { getCurrentProfile } from "@/lib/actions/profiles";
import { StatsCards, StatsCardsSkeleton } from "@/components/features/dashboard/stats-cards";
import { TodayHabits, TodayHabitsSkeleton } from "@/components/features/dashboard/today-habits";
import { XpBar } from "@/components/features/dashboard/xp-bar";

async function DashboardStats() {
  const { data: stats } = await getDashboardStats();
  if (!stats) return <StatsCardsSkeleton />;
  return <StatsCards stats={stats} />;
}

async function DashboardHabits() {
  const { data: habits } = await getTodayHabits();
  if (!habits) return <TodayHabitsSkeleton />;
  return <TodayHabits habits={habits} />;
}

async function DashboardXp() {
  const { data: profile } = await getCurrentProfile();
  if (!profile) return null;
  return (
    <XpBar xp={profile.xp} level={profile.level} color={profile.color} />
  );
}

export default async function DashboardPage() {
  const [t, locale] = await Promise.all([getTranslations("dashboard"), getLocale()]);
  const dateLocale = locale === "fr" ? fr : undefined;
  const todayLabel = format(new Date(), "EEEE d MMMM", { locale: dateLocale });

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">
      {/* Heading */}
      <div>
        <p className="text-sm text-muted-foreground capitalize">{todayLabel}</p>
        <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
      </div>

      {/* Stats cards */}
      <Suspense fallback={<StatsCardsSkeleton />}>
        <DashboardStats />
      </Suspense>

      {/* XP bar */}
      <Suspense fallback={<div className="h-16 rounded-xl bg-muted animate-pulse" />}>
        <DashboardXp />
      </Suspense>

      {/* Today's habits */}
      <Suspense fallback={<TodayHabitsSkeleton />}>
        <DashboardHabits />
      </Suspense>
    </div>
  );
}
