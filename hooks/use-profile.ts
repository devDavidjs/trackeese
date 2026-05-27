"use client";

import { useSession } from "next-auth/react";
import { useProfileStore } from "@/stores/profile-store";
import { useEffect } from "react";
import { listProfiles } from "@/lib/actions/profiles";

/** Hydrates the profile store from the DB on mount */
export function useProfileHydration() {
  const { data: session } = useSession();
  const { setProfiles, setActiveProfile, setLoading } = useProfileStore();

  useEffect(() => {
    setLoading(true);
    listProfiles().then(({ data }) => {
      if (data) {
        setProfiles(data);
        if (session?.profileId) {
          const active = data.find((p) => p.id === session.profileId) ?? null;
          setActiveProfile(active);
        }
      }
      setLoading(false);
    });
  }, [session?.profileId, setProfiles, setActiveProfile, setLoading]);
}

/** Returns the active profile from the Zustand store */
export function useActiveProfile() {
  return useProfileStore((s) => s.activeProfile);
}

/** Returns all profiles */
export function useProfiles() {
  return useProfileStore((s) => s.profiles);
}
