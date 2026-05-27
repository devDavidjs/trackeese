import { getTranslations } from "next-intl/server";
import { listGoals } from "@/lib/actions/goals";
import { getHabitsForSelector } from "@/lib/actions/stats";
import { GoalsClient } from "@/components/features/goals/goals-client";

export default async function GoalsPage() {
  const [{ data: goals }, habits, t] = await Promise.all([
    listGoals(),
    getHabitsForSelector(),
    getTranslations("goals"),
  ]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
        <span className="text-sm text-muted-foreground">
          {t("activeCount", { count: goals?.filter((g) => g.status === "active").length ?? 0 })}
        </span>
      </div>

      <GoalsClient initialGoals={goals ?? []} habits={habits} />
    </div>
  );
}
