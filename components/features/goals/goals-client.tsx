"use client";

import { useState } from "react";
import { Plus, Target } from "lucide-react";
import { useTranslations } from "next-intl";
import { GoalCard } from "./goal-card";
import { GoalForm } from "./goal-form";
import type { GoalWithProgress } from "@/lib/actions/goals";

interface Habit {
  id: string;
  name: string;
  icon: string;
  color: string;
}

interface GoalsClientProps {
  initialGoals: GoalWithProgress[];
  habits: Habit[];
}

type Tab = "active" | "completed" | "failed";

export function GoalsClient({ initialGoals, habits }: GoalsClientProps) {
  const t = useTranslations("goals");
  const [goals, setGoals] = useState<GoalWithProgress[]>(initialGoals);
  const [tab, setTab] = useState<Tab>("active");
  const [showForm, setShowForm] = useState(false);

  const TABS: { id: Tab; label: string }[] = [
    { id: "active", label: t("tabs.active") },
    { id: "completed", label: t("tabs.completed") },
    { id: "failed", label: t("tabs.failed") },
  ];

  const filtered = goals.filter((g) => g.status === tab);

  function handleCreated(goal: GoalWithProgress) {
    setGoals((prev) => [goal, ...prev]);
    setShowForm(false);
    setTab("active");
  }

  function handleDeleted(id: string) {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  }

  function handleUpdated(id: string, status: "completed" | "failed") {
    setGoals((prev) =>
      prev.map((g) => (g.id === id ? { ...g, status } : g))
    );
  }

  return (
    <div className="space-y-5">
      {/* Tab bar */}
      <div className="flex items-center gap-1 border-b">
        {TABS.map((t) => {
          const count = goals.filter((g) => g.status === t.id).length;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`relative px-4 py-2 text-sm font-medium transition-colors ${
                tab === t.id
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.label}
              {count > 0 && (
                <span className="ml-1.5 text-[10px] bg-muted rounded-full px-1.5 py-0.5">
                  {count}
                </span>
              )}
              {tab === t.id && (
                <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-t-full" />
              )}
            </button>
          );
        })}
      </div>

      {/* Create form — inline */}
      {showForm && (
        <div className="rounded-xl border bg-card p-5">
          <h3 className="font-semibold text-sm mb-4">{t("form.title")}</h3>
          <GoalForm
            habits={habits}
            onCreated={handleCreated}
            onCancel={() => setShowForm(false)}
          />
        </div>
      )}

      {/* Goal list */}
      {filtered.length === 0 ? (
        <EmptyState tab={tab} onAdd={() => setShowForm(true)} />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {filtered.map((goal) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              onDeleted={handleDeleted}
              onUpdated={handleUpdated}
            />
          ))}
        </div>
      )}

      {/* FAB — only when not showing form */}
      {!showForm && (
        <button
          type="button"
          onClick={() => setShowForm(true)}
          className="fixed bottom-20 right-5 md:bottom-6 md:right-6 z-30
            w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg
            flex items-center justify-center hover:bg-primary/90 active:scale-95
            transition-all"
          title={t("newGoal")}
        >
          <Plus className="h-6 w-6" />
        </button>
      )}
    </div>
  );
}

function EmptyState({ tab, onAdd }: { tab: Tab; onAdd: () => void }) {
  const t = useTranslations("goals");
  const icons: Record<Tab, string> = { active: "🎯", completed: "🏆", failed: "📅" };
  const textKeys: Record<Tab, "empty.active" | "empty.completed" | "empty.failed"> = {
    active: "empty.active",
    completed: "empty.completed",
    failed: "empty.failed",
  };

  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
      <Target className="h-10 w-10 text-muted-foreground/40" />
      <p className="text-2xl">{icons[tab]}</p>
      <p className="text-sm text-muted-foreground max-w-xs">{t(textKeys[tab])}</p>
      {tab === "active" && (
        <button
          type="button"
          onClick={onAdd}
          className="mt-2 text-sm text-primary hover:underline font-medium"
        >
          {t("empty.addGoal")}
        </button>
      )}
    </div>
  );
}
