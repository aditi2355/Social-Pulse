"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

type AuthUser = {
  id: string;
  email: string;
  username: string;
  onboardingComplete?: boolean;
  niches: string[];
} | null;

type AuthState = {
  user: AuthUser;
  setUser: (user: NonNullable<AuthUser>) => void;
  clearUser: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      clearUser: () => set({ user: null })
    }),
    {
      name: "socialpulse-auth"
    }
  )
);
