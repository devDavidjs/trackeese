"use client";

import { useState } from "react";
import { signIn, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ChevronsUpDown, Plus, LogOut } from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CreateProfileDialog } from "./create-profile-dialog";
import { useProfileStore } from "@/stores/profile-store";
import { useActiveProfile, useProfiles } from "@/hooks/use-profile";
import { cn } from "@/lib/utils";

interface ProfileSwitcherProps {
  collapsed?: boolean;
}

export function ProfileSwitcher({ collapsed = false }: ProfileSwitcherProps) {
  const profiles = useProfiles();
  const activeProfile = useActiveProfile();
  const { setActiveProfile } = useProfileStore();
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  async function switchTo(profileId: string) {
    if (profileId === activeProfile?.id) return;
    const result = await signIn("profile", { profileId, redirect: false });
    if (result?.error) {
      toast.error("Failed to switch profile");
    } else {
      const prof = profiles.find((p) => p.id === profileId);
      if (prof) setActiveProfile(prof);
      router.push("/");
      router.refresh();
    }
  }

  if (!activeProfile) return null;

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger
        className={cn(
          "flex items-center gap-2 rounded-lg px-2 py-2 w-full",
          "hover:bg-muted transition-colors text-left",
          collapsed && "justify-center px-2"
        )}
      >
        {/* Avatar */}
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-base flex-shrink-0"
          style={{
            backgroundColor: activeProfile.color + "22",
            border: `2px solid ${activeProfile.color}`,
          }}
        >
          {activeProfile.avatar}
        </div>

        {!collapsed && (
          <>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{activeProfile.name}</p>
              <p className="text-xs text-muted-foreground">
                Lvl {activeProfile.level} · {activeProfile.xp} XP
              </p>
            </div>
            <ChevronsUpDown className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          </>
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-56">
        <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
          Switch Profile
        </div>

        {profiles.map((profile) => (
          <DropdownMenuItem
            key={profile.id}
            onClick={() => switchTo(profile.id)}
            className="flex items-center gap-2 cursor-pointer"
          >
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-sm flex-shrink-0"
              style={{
                backgroundColor: profile.color + "22",
                border: `2px solid ${profile.color}`,
              }}
            >
              {profile.avatar}
            </div>
            <span className="flex-1 truncate">{profile.name}</span>
            {profile.id === activeProfile.id && (
              <span className="text-xs text-muted-foreground">Active</span>
            )}
          </DropdownMenuItem>
        ))}

        <DropdownMenuSeparator />

        <CreateProfileDialog
          autoSignIn
          trigger={
            <DropdownMenuItem
              onSelect={(e) => e.preventDefault()}
              className="flex items-center gap-2 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              New Profile
            </DropdownMenuItem>
          }
        />

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onClick={() => signOut({ callbackUrl: "/select-profile" })}
          className="flex items-center gap-2 cursor-pointer text-muted-foreground"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
