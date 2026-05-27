"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProfileCard } from "@/components/features/profile-card";
import { CreateProfileDialog } from "@/components/features/create-profile-dialog";
import { EditProfileDialog } from "@/components/features/edit-profile-dialog";
import type { Profile } from "@/types";

interface ProfileSelectClientProps {
  profiles: Profile[];
}

export function ProfileSelectClient({ profiles: initial }: ProfileSelectClientProps) {
  const [profiles, setProfiles] = useState(initial);
  const [editingProfile, setEditingProfile] = useState<Profile | null>(null);

  function handleProfileUpdated(updated: Profile) {
    setProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  }

  function handleProfileDeleted(id: string) {
    setProfiles((prev) => prev.filter((p) => p.id !== id));
    setEditingProfile(null);
  }

  if (profiles.length === 0) {
    return (
      <div className="text-center space-y-4 py-12">
        <div className="text-4xl">👤</div>
        <p className="text-muted-foreground">No profiles yet. Create one to get started.</p>
        <CreateProfileDialog
          autoSignIn
          trigger={
            <Button size="lg">
              <Plus className="mr-2 h-4 w-4" />
              Create Your First Profile
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {profiles.map((profile) => (
          <ProfileCard
            key={profile.id}
            profile={profile}
            onEdit={() => setEditingProfile(profile)}
          />
        ))}

        {/* Add profile tile */}
        <CreateProfileDialog
          autoSignIn
          trigger={
            <button className="rounded-2xl border border-dashed bg-muted/30 hover:bg-muted/60
              transition-colors p-5 flex flex-col items-center justify-center gap-2
              text-muted-foreground hover:text-foreground min-h-[120px] cursor-pointer">
              <Plus className="h-6 w-6" />
              <span className="text-sm font-medium">New Profile</span>
            </button>
          }
        />
      </div>

      {editingProfile && (
        <EditProfileDialog
          profile={editingProfile}
          open={!!editingProfile}
          onOpenChange={(open) => !open && setEditingProfile(null)}
          isActive={false}
        />
      )}
    </div>
  );
}
