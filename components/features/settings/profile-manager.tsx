"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Trash2, Plus } from "lucide-react";
import { toast } from "sonner";
import { deleteProfile, createProfile } from "@/lib/actions/profiles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Profile } from "@/types";

const QUICK_AVATARS = ["🙂","😎","🧘","🏃","💪","🎯","🦊","🐼","🦁","🌟"];
const QUICK_COLORS = ["#6366f1","#ec4899","#f97316","#22c55e","#06b6d4","#f43f5e"];

interface ProfileManagerProps {
  profiles: Profile[];
  activeProfileId: string;
}

export function ProfileManager({ profiles, activeProfileId }: ProfileManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newAvatar, setNewAvatar] = useState("🙂");
  const [newColor, setNewColor] = useState("#6366f1");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  function handleSwitch(profileId: string) {
    startTransition(async () => {
      await signIn("profile", { profileId, redirect: false });
      router.refresh();
      toast.success("Profile switched");
    });
  }

  function handleDelete(profileId: string) {
    startTransition(async () => {
      const res = await deleteProfile(profileId);
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Profile deleted");
        router.refresh();
      }
      setConfirmDelete(null);
    });
  }

  function handleCreate() {
    if (!newName.trim()) return;
    startTransition(async () => {
      const res = await createProfile({ name: newName.trim(), avatar: newAvatar, color: newColor });
      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Profile created!");
        setShowCreate(false);
        setNewName("");
        router.refresh();
      }
    });
  }

  return (
    <div className="space-y-3">
      {/* Profile list */}
      {profiles.map((p) => (
        <div
          key={p.id}
          className={`flex items-center gap-3 p-3 rounded-xl border transition-colors ${
            p.id === activeProfileId ? "border-primary bg-primary/5" : "bg-card"
          }`}
        >
          {/* Avatar */}
          <span
            className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
            style={{ backgroundColor: `${p.color}22` }}
          >
            {p.avatar}
          </span>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm truncate">{p.name}</p>
            <p className="text-[11px] text-muted-foreground">
              Level {p.level} · {p.xp.toLocaleString()} XP
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 shrink-0">
            {p.id !== activeProfileId && (
              <button
                type="button"
                onClick={() => handleSwitch(p.id)}
                disabled={isPending}
                className="text-xs text-primary font-medium px-2 py-1 rounded-lg hover:bg-primary/10 transition-colors"
              >
                Switch
              </button>
            )}
            {p.id === activeProfileId && (
              <span className="text-[10px] text-primary font-semibold px-2 py-1 bg-primary/10 rounded-full">
                Active
              </span>
            )}
            {p.id !== activeProfileId && (
              confirmDelete === p.id ? (
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => handleDelete(p.id)}
                    disabled={isPending}
                    className="text-[11px] text-red-500 font-medium px-2 py-1 rounded hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(null)}
                    className="text-[11px] text-muted-foreground px-2 py-1 rounded hover:bg-muted"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(p.id)}
                  disabled={isPending}
                  className="p-1.5 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )
            )}
          </div>
        </div>
      ))}

      {/* Create profile */}
      {showCreate ? (
        <div className="rounded-xl border bg-card p-4 space-y-3">
          <p className="text-sm font-medium">New profile</p>

          <div className="flex flex-wrap gap-1.5">
            {QUICK_AVATARS.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => setNewAvatar(e)}
                className={`w-8 h-8 rounded-lg text-base flex items-center justify-center transition-all ${
                  newAvatar === e ? "ring-2 ring-primary scale-110" : "hover:bg-muted"
                }`}
              >
                {e}
              </button>
            ))}
          </div>

          <Input
            placeholder="Profile name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") handleCreate(); }}
          />

          <div className="flex gap-1.5">
            {QUICK_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setNewColor(c)}
                className="w-6 h-6 rounded-full border-2 transition-transform hover:scale-110"
                style={{
                  backgroundColor: c,
                  borderColor: newColor === c ? "#fff" : c,
                  outline: newColor === c ? `2px solid ${c}` : "none",
                  outlineOffset: "2px",
                }}
              />
            ))}
          </div>

          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowCreate(false)} className="flex-1" size="sm">
              Cancel
            </Button>
            <Button onClick={handleCreate} disabled={isPending || !newName.trim()} className="flex-1" size="sm">
              Create
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="w-full flex items-center gap-2 p-3 rounded-xl border border-dashed text-sm text-muted-foreground hover:text-foreground hover:border-foreground/30 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Add profile
        </button>
      )}
    </div>
  );
}
