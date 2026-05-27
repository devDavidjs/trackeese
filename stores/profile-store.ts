import { create } from "zustand";
import type { Profile } from "@/types";

interface ProfileState {
  profiles: Profile[];
  activeProfile: Profile | null;
  isLoading: boolean;

  setProfiles: (profiles: Profile[]) => void;
  setActiveProfile: (profile: Profile | null) => void;
  addProfile: (profile: Profile) => void;
  updateProfile: (profile: Profile) => void;
  removeProfile: (id: string) => void;
  setLoading: (loading: boolean) => void;
}

export const useProfileStore = create<ProfileState>((set) => ({
  profiles: [],
  activeProfile: null,
  isLoading: true,

  setProfiles: (profiles) => set({ profiles }),
  setActiveProfile: (activeProfile) => set({ activeProfile }),
  addProfile: (profile) =>
    set((s) => ({ profiles: [...s.profiles, profile] })),
  updateProfile: (profile) =>
    set((s) => ({
      profiles: s.profiles.map((p) => (p.id === profile.id ? profile : p)),
      activeProfile: s.activeProfile?.id === profile.id ? profile : s.activeProfile,
    })),
  removeProfile: (id) =>
    set((s) => ({
      profiles: s.profiles.filter((p) => p.id !== id),
    })),
  setLoading: (isLoading) => set({ isLoading }),
}));
