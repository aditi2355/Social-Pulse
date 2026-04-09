"use client";

export const dynamic = "force-dynamic";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { nicheList } from "@/shared/schemas";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiClient } from "@/lib/client/apiClient";
import { useAuthStore } from "@/store/authStore";

export default function SettingsPage() {
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const [darkMode, setDarkMode] = useState(false);
  const [username, setUsername] = useState(user?.username ?? "");
  const [niches, setNiches] = useState<string[]>(user?.niches ?? []);
  const [showInstagramGate, setShowInstagramGate] = useState(false);
  const [dangerPlatform, setDangerPlatform] = useState<string | null>(null);
  const platformsQuery = useQuery({
    queryKey: ["platform-status"],
    queryFn: () =>
      apiClient<{
        platforms: Array<{
          platform: string;
          connected: boolean;
          status: string;
          tokenStatus: string;
          disconnectedAt?: string | null;
        }>;
      }>("/api/platforms/status"),
    enabled: Boolean(user)
  });
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedTheme = window.localStorage.getItem("theme");
      if (storedTheme === "dark") {
        setDarkMode(true);
        document.documentElement.classList.add("dark");
      }

      const params = new URLSearchParams(window.location.search);
      setShowInstagramGate(params.get("platformError") === "INSTAGRAM_PERSONAL_ACCOUNT");
    }
  }, []);
  const quotaQuery = useQuery({
    queryKey: ["quota-usage"],
    queryFn: () =>
      apiClient<{
        usages: Array<{
          id: string;
          platform: string;
          callCount: number;
          periodEnd: string;
        }>;
      }>("/api/quota"),
    enabled: Boolean(user)
  });

  const selectedNiches = useMemo(() => new Set(niches), [niches]);

  async function updateUser(payload: { username?: string; niches?: string[] }) {
    if (!user) {
      return;
    }

    const response = await apiClient<{
      user: {
        id: string;
        email: string;
        username: string;
        niches: string[];
        onboardingComplete?: boolean;
      };
    }>("/api/user", {
      method: "PATCH",
      body: JSON.stringify(payload)
    });

    setUser(response.user);
  }

  function toggleNiche(niche: string) {
    setNiches((current) =>
      current.includes(niche)
        ? current.filter((item) => item !== niche)
        : current.length < 3
          ? [...current, niche]
          : current
    );
  }

  return (
    <AppShell title="Settings">
      {showInstagramGate ? (
        <div className="mb-6 flex items-start justify-between rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <div>
            <p className="font-semibold">
              Instagram analytics require a Creator or Business account. Personal accounts are not supported by Instagram&apos;s API.
            </p>
            <a
              className="mt-1 inline-block font-semibold text-brand"
              href="https://help.instagram.com/502981923235522"
              target="_blank"
            >
              Learn How to Switch
            </a>
          </div>
          <button onClick={() => setShowInstagramGate(false)}>Dismiss</button>
        </div>
      ) : null}
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <h2 className="text-xl font-bold">Profile</h2>
          <div className="mt-4 space-y-3">
            <Input value={username} onChange={(event) => setUsername(event.target.value)} />
            <Input value={user?.email ?? ""} readOnly />
            <Button onClick={() => void updateUser({ username })}>Save</Button>
          </div>
        </Card>
        <Card>
          <h2 className="text-xl font-bold">Appearance</h2>
          <label className="mt-4 flex items-center justify-between">
            <span>Dark mode</span>
            <input
              type="checkbox"
              checked={darkMode}
              onChange={(event) => void (async () => {
                const enabled = event.target.checked;
                setDarkMode(enabled);
                document.documentElement.classList.toggle("dark", enabled);
                localStorage.setItem("theme", enabled ? "dark" : "light");
              })()}
            />
          </label>
        </Card>
        <Card>
          <h2 className="text-xl font-bold">Niche Preferences</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {nicheList.map((niche) => (
              <button
                type="button"
                key={niche}
                onClick={() => toggleNiche(niche)}
                className={`rounded-full px-4 py-2 text-sm font-semibold ${selectedNiches.has(niche) ? "bg-brand text-white" : "bg-slate-100 text-slate-700"}`}
              >
                {niche}
              </button>
            ))}
          </div>
          <Button className="mt-4" onClick={() => void updateUser({ niches })}>
            Save Preferences
          </Button>
        </Card>
        <Card>
          <h2 className="text-xl font-bold">Platform Connections</h2>
          <div className="mt-4 space-y-3">
            {platformsQuery.isLoading ? (
              <>
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </>
            ) : platformsQuery.isError ? (
              <ErrorState message={platformsQuery.error.message} onRetry={() => platformsQuery.refetch()} />
            ) : platformsQuery.data?.platforms.length ? (
              platformsQuery.data.platforms.map((platform) => (
                <div key={platform.platform} className="flex items-center justify-between rounded-lg border border-slate-100 p-4 dark:border-slate-700">
                  <div>
                    <p className="font-semibold capitalize">{platform.platform}</p>
                    <p className="text-sm text-slate-500">
                      {platform.status === "disconnected"
                        ? "Disconnected - your historical data is preserved. Reconnect to resume."
                        : platform.tokenStatus === "expired"
                          ? "Reconnect required"
                          : platform.connected
                            ? "Connected"
                            : "Not Connected"}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {platform.tokenStatus === "expired" ? (
                      <a href={`/api/platforms/connect/${platform.platform}`}>
                        <Button className="bg-amber-500 hover:bg-amber-600">Reconnect</Button>
                      </a>
                    ) : ["youtube", "instagram", "facebook", "twitter"].includes(platform.platform) ? (
                      <a href={`/api/platforms/connect/${platform.platform}`}>
                        <Button>{platform.connected ? "Reconnect" : "Connect"}</Button>
                      </a>
                    ) : (
                      <Button disabled>Coming Soon</Button>
                    )}
                    {platform.connected ? (
                      <Button
                        className="bg-slate-700 hover:bg-slate-800"
                        onClick={() =>
                          void apiClient(`/api/platforms/${platform.platform}`, {
                            method: "DELETE"
                          }).then(() => platformsQuery.refetch())
                        }
                      >
                        Disconnect
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))
            ) : (
              <EmptyState
                title="No platform statuses yet"
                description="Connect a platform to start syncing real analytics into SocialPulse AI."
                actionLabel="Go to onboarding"
                onAction={() => {
                  window.location.href = "/onboarding";
                }}
              />
            )}
          </div>
        </Card>
        <Card>
          <h2 className="text-xl font-bold">API Quota</h2>
          <div className="mt-4 space-y-4">
            {quotaQuery.isLoading ? (
              <>
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </>
            ) : quotaQuery.isError ? (
              <ErrorState message={quotaQuery.error.message} onRetry={() => quotaQuery.refetch()} />
            ) : quotaQuery.data?.usages.length ? (
              quotaQuery.data.usages.map((usage) => {
                const limit = usage.platform.includes("write") ? 1500 : 500000;
                const percentage = Math.min(100, Math.round((usage.callCount / limit) * 100));
                const barColor = percentage > 80 ? "bg-rose-500" : percentage >= 60 ? "bg-amber-500" : "bg-emerald-500";
                return (
                  <div key={usage.id}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span className="capitalize">{usage.platform.replace("_", " ")}</span>
                      <span>
                        {usage.callCount} / {limit} ({percentage}%)
                      </span>
                    </div>
                    <div className="h-3 rounded-full bg-slate-200">
                      <div className={`h-3 rounded-full ${barColor}`} style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                );
              })
            ) : (
              <EmptyState
                title="No quota usage recorded yet"
                description="Quota tracking will appear here after SocialPulse starts making live platform API calls."
              />
            )}
            {quotaQuery.data?.usages.some((usage) => {
              const limit = usage.platform.includes("write") ? 1500 : 500000;
              return usage.callCount / limit >= 0.8;
            }) ? (
              <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                You&apos;re approaching the X API limit for this month. Posting and analytics may stop working soon.
              </div>
            ) : null}
          </div>
        </Card>
        <Card className="xl:col-span-2">
          <h2 className="text-xl font-bold text-rose-700">Danger Zone</h2>
          <p className="mt-2 text-sm text-slate-500">Delete historical analytics for a single platform while preserving the rest of your account.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {["youtube", "instagram", "facebook", "twitter"].map((platform) => (
              <Button key={platform} className="bg-rose-600 hover:bg-rose-700" onClick={() => setDangerPlatform(platform)}>
                Delete {platform} data
              </Button>
            ))}
          </div>
        </Card>
      </div>
      <Modal open={Boolean(dangerPlatform)} onClose={() => setDangerPlatform(null)}>
        <h3 className="text-xl font-bold">Delete platform data?</h3>
        <p className="mt-2 text-sm text-slate-500">This permanently deletes all AnalyticsSnapshot records for {dangerPlatform}.</p>
        <div className="mt-4 flex justify-end gap-3">
          <Button className="bg-slate-700 hover:bg-slate-800" onClick={() => setDangerPlatform(null)}>
            Cancel
          </Button>
          <Button
            className="bg-rose-600 hover:bg-rose-700"
            onClick={() => {
              if (!dangerPlatform) return;
              void apiClient(`/api/platforms/${dangerPlatform}`, {
                method: "PATCH",
                body: JSON.stringify({ confirm: true })
              }).then(() => setDangerPlatform(null));
            }}
          >
            Confirm Delete
          </Button>
        </div>
      </Modal>
    </AppShell>
  );
}

