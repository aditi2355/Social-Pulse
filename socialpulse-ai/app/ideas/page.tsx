"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { IdeaCard } from "@/components/ideas/IdeaCard";
import { IdeaFilters } from "@/components/ideas/IdeaFilters";
import { Button } from "@/components/ui/Button";
import { DemoModeBanner } from "@/components/ui/DemoModeBanner";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiClient } from "@/lib/client/apiClient";
import type { IdeasResponse } from "@/shared/types";

export default function IdeasPage() {
  const [activeFilter, setActiveFilter] = useState("All");
  const queryClient = useQueryClient();
  const ideasQuery = useQuery({
    queryKey: ["ideas", activeFilter],
    queryFn: () =>
      apiClient<IdeasResponse>(
        activeFilter === "All" ? "/api/content/ideas" : `/api/content/ideas?format=${encodeURIComponent(activeFilter.slice(0, -1))}`
      )
  });

  const generateMutation = useMutation({
    mutationFn: () => apiClient<IdeasResponse>("/api/content/ideas/generate", { method: "POST" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["ideas"] })
  });

  const ideas = useMemo(() => ideasQuery.data?.ideas ?? [], [ideasQuery.data?.ideas]);

  return (
    <AppShell title="Ideas Generator">
      {ideasQuery.data?.dataMode === "mock" ? <DemoModeBanner storageKey="demo-banner-ideas" /> : null}
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <IdeaFilters activeFilter={activeFilter} onChange={setActiveFilter} />
        <Button onClick={() => generateMutation.mutate()} disabled={generateMutation.isPending}>
          {generateMutation.isPending ? "Generating..." : "Generate New Ideas"}
        </Button>
      </div>
      {ideasQuery.isLoading || generateMutation.isPending ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-72 w-full" />
          ))}
        </div>
      ) : ideasQuery.isError ? (
        <ErrorState message={ideasQuery.error.message} onRetry={() => ideasQuery.refetch()} />
      ) : !ideas.length ? (
        <EmptyState
          title="No ideas yet"
          description="Generate AI-powered content ideas tailored to your niches."
          actionLabel="Generate New Ideas"
          onAction={() => generateMutation.mutate()}
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {ideas.map((idea) => (
            <IdeaCard key={idea.id ?? idea.title} idea={idea} isMock={ideasQuery.data?.dataMode === "mock"} />
          ))}
        </div>
      )}
    </AppShell>
  );
}
