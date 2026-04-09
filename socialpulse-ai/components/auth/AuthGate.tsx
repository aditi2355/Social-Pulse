"use client";

import { ReactNode, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import { apiClient } from "@/lib/client/apiClient";
import { useAuthStore } from "@/store/authStore";
import { Skeleton } from "@/components/ui/Skeleton";

type MeResponse = {
  user: {
    id: string;
    email: string;
    username: string;
    niches: string[];
    onboardingComplete?: boolean;
  };
};

export function AuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { status } = useSession();
  const setUser = useAuthStore((state) => state.setUser);
  const clearUser = useAuthStore((state) => state.clearUser);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function verify() {
      if (status === "loading") {
        return;
      }

      if (status !== "authenticated") {
        clearUser();
        router.replace("/auth/login");
        return;
      }

      try {
        const response = await apiClient<MeResponse>("/api/user");

        setUser(response.user);

        const nicheCount = response.user.niches.length;
        if (pathname !== "/onboarding" && (!response.user.onboardingComplete || nicheCount === 0)) {
          router.replace("/onboarding");
          return;
        }

        if (pathname === "/onboarding" && response.user.onboardingComplete && nicheCount > 0) {
          router.replace("/dashboard");
          return;
        }

        setReady(true);
      } catch {
        clearUser();
        router.replace("/auth/login");
      }
    }

    void verify();
  }, [clearUser, pathname, router, setUser, status]);

  if (!ready) {
    return (
      <div className="space-y-4 p-8">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-56 w-full" />
        <Skeleton className="h-56 w-full" />
      </div>
    );
  }

  return <>{children}</>;
}
