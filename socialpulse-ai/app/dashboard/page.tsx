"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { DemoModeBanner } from "@/components/ui/DemoModeBanner";
import { PlatformCard } from "@/components/dashboard/PlatformCard";
import { EngagementChart } from "@/components/dashboard/EngagementChart";
import { GrowthChart } from "@/components/dashboard/GrowthChart";
import { AITipsCard } from "@/components/dashboard/AITipsCard";
import { RecentContentFeed } from "@/components/dashboard/RecentContentFeed";
import { StaleDataBanner } from "@/components/dashboard/StaleDataBanner";
import { PlatformAlertCard } from "@/components/dashboard/PlatformAlertCard";
import { NoPlatformsState } from "@/components/dashboard/NoPlatformsState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiClient } from "@/lib/client/apiClient";
import type { AnalyticsSummary } from "@/shared/types";

export default function DashboardPage() {
  const [flashTick, setFlashTick] = useState(0);
  const [minutesAgo, setMinutesAgo] = useState(0);
  const [useDemoData, setUseDemoData] = useState(false);
  const summaryQuery = useQuery({
    queryKey: ["summary"],
    queryFn: () => apiClient<AnalyticsSummary>("/api/analytics/summary"),
    refetchInterval: 60000
  });

  const refreshMutation = useMutation({
    mutationFn: () => apiClient<AnalyticsSummary>("/api/analytics/refresh", { method: "POST" }),
    onSuccess: () => summaryQuery.refetch()
  });

  useEffect(() => {
    setUseDemoData(sessionStorage.getItem("useDemoData") === "true");
  }, []);

  useEffect(() => {
    if (summaryQuery.dataUpdatedAt) {
      setFlashTick((value) => value + 1);
      const updateCounter = () => {
        setMinutesAgo(Math.max(0, Math.floor((Date.now() - summaryQuery.dataUpdatedAt) / 60000)));
      };
      updateCounter();
      const interval = window.setInterval(updateCounter, 60000);
      return () => window.clearInterval(interval);
    }
  }, [summaryQuery.dataUpdatedAt]);

  const noConnectedPlatforms = useMemo(() => {
    if (!summaryQuery.data?.platformStatuses) {
      return false;
    }

    return Object.values(summaryQuery.data.platformStatuses).every((status) => status.status !== "active");
  }, [summaryQuery.data?.platformStatuses]);

  const stale = useMemo(() => {
    if (!summaryQuery.data?.lastSyncedAt) {
      return true;
    }
    return Date.now() - new Date(summaryQuery.data.lastSyncedAt).getTime() > 2 * 60 * 60 * 1000;
  }, [summaryQuery.data?.lastSyncedAt]);

  const reauthPlatforms = Object.entries(summaryQuery.data?.platformStatuses ?? {}).filter(([, status]) => status.reauthRequired);
  const showDemo = summaryQuery.data?.dataMode === "mock" || useDemoData;

  return (
    <AppShell title="Dashboard">
      {summaryQuery.isLoading ? (
        <div className="grid gap-6 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-44 w-full" />
          ))}
        </div>
      ) : summaryQuery.isError ? (
        <ErrorState message={summaryQuery.error.message} onRetry={() => summaryQuery.refetch()} />
      ) : summaryQuery.data ? (
        <div className="space-y-6">
          {showDemo ? <DemoModeBanner /> : null}
          {summaryQuery.data.lastSyncStatus === "failed" || stale ? (
            <StaleDataBanner
              failed={summaryQuery.data.lastSyncStatus === "failed"}
              refreshing={refreshMutation.isPending}
              onRefresh={() => refreshMutation.mutate()}
            />
          ) : null}
          {noConnectedPlatforms && !useDemoData ? (
            <NoPlatformsState />
          ) : (
            <>
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
                {Object.entries(summaryQuery.data.platforms).map(([platform, metric]) => (
                  <div
                    key={`${platform}-${flashTick}`}
                    className="rounded-xl transition duration-200 ease-out data-[flash=true]:bg-emerald-100/70"
                    data-flash={flashTick > 0}
                  >
                    <PlatformCard key={platform} name={platform} metric={metric} />
                  </div>
                ))}
              </div>
              <p className="text-sm text-slate-500">Last updated {minutesAgo} minute{minutesAgo === 1 ? "" : "s"} ago</p>
              {reauthPlatforms.length ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {reauthPlatforms.map(([platform]) => (
                    <PlatformAlertCard key={platform} platform={platform} />
                  ))}
                </div>
              ) : null}
              <EngagementChart summary={summaryQuery.data} />
              <div className="grid gap-6 xl:grid-cols-2">
                <GrowthChart summary={summaryQuery.data} />
                <AITipsCard tips={summaryQuery.data.aiTips} />
              </div>
              <RecentContentFeed items={summaryQuery.data.recentContent} />
            </>
          )}
        </div>
      ) : null}
    </AppShell>
  );
}
