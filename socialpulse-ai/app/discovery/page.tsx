"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { DraftModal } from "@/components/discovery/DraftModal";
import { NewsCard } from "@/components/discovery/NewsCard";
import { TrendingVideoCard } from "@/components/discovery/TrendingVideoCard";
import { Badge } from "@/components/ui/Badge";
import { DemoModeBanner } from "@/components/ui/DemoModeBanner";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiClient } from "@/lib/client/apiClient";
import type { DiscoveryArticle, DiscoveryDraftResponse, DiscoveryVideo, ResponseMode } from "@/shared/types";

export default function DiscoveryPage() {
  const [draft, setDraft] = useState("");
  const [suggestedPlatforms, setSuggestedPlatforms] = useState<string[]>([]);
  const [suggestedHashtags, setSuggestedHashtags] = useState<string[]>([]);
  const [open, setOpen] = useState(false);

  const trendingQuery = useQuery({
    queryKey: ["trending"],
    queryFn: () => apiClient<{ mode: ResponseMode; dataMode: ResponseMode; videos: DiscoveryVideo[] }>("/api/discovery/trending")
  });

  const newsQuery = useQuery({
    queryKey: ["news"],
    queryFn: () => apiClient<{ mode: ResponseMode; dataMode: ResponseMode; articles: DiscoveryArticle[] }>("/api/discovery/news")
  });

  const draftMutation = useMutation({
    mutationFn: (payload: { sourceType: "video" | "article"; title: string; url: string; summary: string }) =>
      apiClient<DiscoveryDraftResponse>("/api/discovery/draft", {
        method: "POST",
        body: JSON.stringify(payload)
      }),
    onSuccess: (data) => {
      setDraft(data.draft);
      setSuggestedPlatforms(data.suggestedPlatforms);
      setSuggestedHashtags(data.suggestedHashtags);
      setOpen(true);
    }
  });

  return (
    <AppShell title="Discovery">
      {trendingQuery.data?.dataMode === "mock" || newsQuery.data?.dataMode === "mock" ? <DemoModeBanner storageKey="demo-banner-discovery" /> : null}
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold">Trending Videos</h2>
            {trendingQuery.data?.mode === "mock" ? <Badge className="bg-amber-100 text-amber-700">Demo Data</Badge> : null}
          </div>
          {trendingQuery.isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : trendingQuery.isError ? (
            <ErrorState message={trendingQuery.error.message} onRetry={() => trendingQuery.refetch()} />
          ) : !trendingQuery.data?.videos.length ? (
            <EmptyState
              title="No trending videos right now"
              description="Try refreshing again in a bit or explore the news feed for fresh ideas."
            />
          ) : (
            trendingQuery.data?.videos.map((video) => (
              <TrendingVideoCard
                key={video.url}
                item={video}
                onCreate={() =>
                  draftMutation.mutate({
                    sourceType: "video",
                    title: video.title,
                    url: video.url,
                    summary: `${video.channel} with ${video.views} views`
                  })
                }
              />
            ))
          )}
        </section>
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold">Latest News</h2>
            {newsQuery.data?.mode === "mock" ? <Badge className="bg-amber-100 text-amber-700">Demo Data</Badge> : null}
          </div>
          {newsQuery.isLoading ? (
            <Skeleton className="h-64 w-full" />
          ) : newsQuery.isError ? (
            <ErrorState message={newsQuery.error.message} onRetry={() => newsQuery.refetch()} />
          ) : !newsQuery.data?.articles.length ? (
            <EmptyState
              title="No news stories available"
              description="We couldn't find matching stories for your niche yet. Check back soon."
            />
          ) : (
            newsQuery.data?.articles.map((article) => (
              <NewsCard
                key={article.url}
                item={article}
                onCreate={() =>
                  draftMutation.mutate({
                    sourceType: "article",
                    title: article.title,
                    url: article.url,
                    summary: article.summary
                  })
                }
              />
            ))
          )}
        </section>
      </div>
      <DraftModal
        open={open}
        onClose={() => setOpen(false)}
        draft={draft}
        suggestedPlatforms={suggestedPlatforms}
        suggestedHashtags={suggestedHashtags}
      />
    </AppShell>
  );
}
