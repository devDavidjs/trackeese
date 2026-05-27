import { xpForLevel } from "@/lib/utils/xp";

interface XpBarProps {
  xp: number;
  level: number;
  color: string;
}

export function XpBar({ xp, level, color }: XpBarProps) {
  const currentLevelXp = xpForLevel(level);
  const nextLevelXp = xpForLevel(level + 1);
  const progress = Math.min(
    ((xp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100,
    100
  );

  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold">⭐ Level {level}</span>
        </div>
        <span className="text-xs text-muted-foreground">
          {xp} / {nextLevelXp} XP
        </span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${progress}%`, backgroundColor: color }}
        />
      </div>
      <p className="text-xs text-muted-foreground mt-1">
        {nextLevelXp - xp} XP to Level {level + 1}
      </p>
    </div>
  );
}
