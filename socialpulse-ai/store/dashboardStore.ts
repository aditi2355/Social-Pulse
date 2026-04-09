"use client";

import { create } from "zustand";
import type { PlatformName } from "@/shared/types";

type DashboardState = {
  visiblePlatforms: PlatformName[];
  togglePlatform: (platform: PlatformName) => void;
};

export const useDashboardStore = create<DashboardState>((set, get) => ({
  visiblePlatforms: ["youtube", "instagram", "facebook", "twitter"],
  togglePlatform: (platform) => {
    const current = get().visiblePlatforms;
    set({
      visiblePlatforms: current.includes(platform)
        ? current.filter((item) => item !== platform)
        : [...current, platform]
    });
  }
}));
