"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Profile } from "@/types";
import { levelFromXp, xpForLevel } from "@/lib/utils/xp";
import { cn } from "@/lib/utils";

interface ProfileCardProps {
  profile: Profile;
  isActive?: boolean;
  onEdit?: () => void;
}

export function ProfileCard({ profile, isActive = false, onEdit }: ProfileCardProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const level = levelFromXp(profile.xp);
  const currentLevelXp = xpForLevel(level);
  const nextLevelXp = xpForLevel(level + 1);
  const progress = ((profile.xp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100;

  async function handleSelect() {
    if (isActive) {
      router.push("/");
      return;
    }
    setLoading(true);
    const result = await signIn("profile", {
      profileId: profile.id,
      redirect: false,
    });
    if (result?.error) {
      toast.error("Failed to switch profile");
      setLoading(false);
    } else {
      router.push("/");
      router.refresh();
    }
  }

  return (
    <div
      className={cn(
        "relative group rounded-2xl border bg-card p-5 cursor-pointer transition-all duration-200",
        "hover:shadow-lg hover:-translate-y-0.5",
        isActive && "ring-2 shadow-md",
        loading && "opacity-60 pointer-events-none"
      )}
      style={isActive ? { borderColor: profile.color, outlineColor: profile.color } : undefined}
      onClick={handleSelect}
    >
      {isActive && (
        <span
          className="absolute top-3 right-3 text-xs font-semibold px-2 py-0.5 rounded-full text-white"
          style={{ backgroundColor: profile.color }}
        >
          Active
        </span>
      )}

      <div className="flex items-center gap-3 mb-3">
        <div
          className="w-12 h-12 rounded-full flex items-center justify-center text-2xl flex-shrink-0"
          style={{ backgroundColor: profile.color + "22", border: `2px solid ${profile.color}` }}
        >
          {profile.avatar}
        </div>
        <div className="min-w-0">
          <p className="font-semibold truncate">{profile.name}</p>
          <p className="text-xs text-muted-foreground">Level {level} · {profile.xp} XP</p>
        </div>
      </div>

      {/* XP progress bar */}
      <div className="space-y-1">
        <div className="flex justify-between text-[10px] text-muted-foreground">
          <span>Lvl {level}</span>
          <span>Lvl {level + 1}</span>
        </div>
        <div className="h-1.5 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${Math.min(progress, 100)}%`, backgroundColor: profile.color }}
          />
        </div>
      </div>

      {onEdit && (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onEdit(); }}
          className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity
            text-xs text-muted-foreground hover:text-foreground px-2 py-1 rounded-md hover:bg-muted"
        >
          Edit
        </button>
      )}
    </div>
  );
}
